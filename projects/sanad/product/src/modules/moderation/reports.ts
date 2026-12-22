import 'server-only';
import crypto from 'node:crypto';
import { and, eq, inArray, isNull } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  comments,
  fixLibrary,
  lessons,
  moderationCases,
  moderationDecisions,
  posts,
  reports,
  userProfiles,
  type ModerationCaseTrigger,
} from '@/db/schema';
import { audit } from '@/server/audit';
import { logEvent } from '@/server/log';
import {
  getProjectRiskLevel,
  postTextForModeration,
  resolveModerationDb,
} from './db';
import { runQuickRules } from './policy';

export type ReportHoldTargetType = 'post' | 'comment' | 'lesson' | 'fix';

export type AfterReportOptions = { db?: Db; now?: Date };

function normalizeAfterReportOptions(
  value?: AfterReportOptions | Db,
): AfterReportOptions {
  if (
    value &&
    typeof value === 'object' &&
    'select' in value &&
    typeof (value as { select?: unknown }).select === 'function'
  ) {
    return { db: value as Db };
  }
  return (value as AfterReportOptions | undefined) ?? {};
}

async function ensureHoldCase(
  txDb: Db,
  args: {
    targetType: ReportHoldTargetType;
    targetId: string;
    version: number;
    authorId: string | null;
    quick?: Record<string, unknown>;
    now: Date;
  },
): Promise<{ caseRow: typeof moderationCases.$inferSelect; opened: boolean }> {
  const id = crypto.randomUUID();
  const trigger: ModerationCaseTrigger = 'reports';
  const [inserted] = await txDb
    .insert(moderationCases)
    .values({
      id,
      targetType: args.targetType,
      targetId: args.targetId,
      version: args.version,
      authorId: args.authorId,
      status: 'waiting',
      trigger,
      quick: args.quick ?? {},
      ai: null,
      aiError: null,
      outcome: 'waiting',
      reason: { code: 'reports' },
      decidedBy: null,
      decidedAt: null,
      createdAt: args.now,
      updatedAt: args.now,
    })
    .onConflictDoNothing()
    .returning();
  if (inserted) return { caseRow: inserted, opened: true };
  const [existing] = await txDb
    .select()
    .from(moderationCases)
    .where(
      and(
        eq(moderationCases.targetType, args.targetType),
        eq(moderationCases.targetId, args.targetId),
        eq(moderationCases.version, args.version),
        eq(moderationCases.trigger, trigger),
      ),
    )
    .limit(1);
  if (!existing) {
    throw new Error('Moderation hold case could not be created.');
  }
  if (existing.status !== 'waiting') {
    const [reopened] = await txDb
      .update(moderationCases)
      .set({
        status: 'waiting',
        outcome: 'waiting',
        reason: { code: 'reports' },
        decidedBy: null,
        decidedAt: null,
        updatedAt: args.now,
      })
      .where(eq(moderationCases.id, existing.id))
      .returning();
    return { caseRow: reopened ?? existing, opened: true };
  }
  return { caseRow: existing, opened: false };
}

export async function afterReport(
  targetType: ReportHoldTargetType,
  targetId: string,
  reporterId: string,
  options?: AfterReportOptions | Db,
): Promise<{ held: boolean; caseId: string | null }> {
  if (
    targetType !== 'post' &&
    targetType !== 'comment' &&
    targetType !== 'lesson' &&
    targetType !== 'fix'
  ) {
    return { held: false, caseId: null };
  }
  const opts = normalizeAfterReportOptions(options);
  const db = await resolveModerationDb(opts.db);
  const now = opts.now ?? new Date();

  const [reporterProfile] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, reporterId))
    .limit(1);
  const reporterRole = reporterProfile?.role ?? 'user';

  const openReports = await db
    .select({ reporterId: reports.reporterId, reason: reports.reason })
    .from(reports)
    .where(
      and(
        eq(reports.targetType, targetType),
        eq(reports.targetId, targetId),
        inArray(reports.status, ['open', 'reviewing']),
      ),
    );
  const distinctReporters = new Set(openReports.map((row) => row.reporterId));
  const reviewerUnsafe =
    (reporterRole === 'reviewer' || reporterRole === 'admin') &&
    openReports.some(
      (row) => row.reporterId === reporterId && row.reason === 'unsafe',
    );
  const shouldHold = distinctReporters.size >= 3 || reviewerUnsafe;
  if (!shouldHold) {
    return { held: false, caseId: null };
  }

  let caseArgs: {
    targetType: ReportHoldTargetType;
    targetId: string;
    version: number;
    authorId: string | null;
    quick?: Record<string, unknown>;
  } | null = null;

  if (targetType === 'post') {
    const [row] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, targetId))
      .limit(1);
    if (!row) return { held: false, caseId: null };
    const projectRisk = await getProjectRiskLevel(db, row.projectId);
    const quick = runQuickRules({
      title: row.title,
      text: postTextForModeration(row),
      locale: row.locale,
      projectRisk,
    });
    caseArgs = {
      targetType,
      targetId,
      version: row.version,
      authorId: row.userId,
      quick: quick as unknown as Record<string, unknown>,
    };
  } else if (targetType === 'comment') {
    const [row] = await db
      .select()
      .from(comments)
      .where(eq(comments.id, targetId))
      .limit(1);
    if (!row) return { held: false, caseId: null };
    const quick = runQuickRules({
      title: '',
      text: row.body,
      locale: 'en',
      projectRisk: null,
    });
    caseArgs = {
      targetType,
      targetId,
      version: row.version,
      authorId: row.userId,
      quick: quick as unknown as Record<string, unknown>,
    };
  } else if (targetType === 'fix') {
    const [row] = await db
      .select({
        id: fixLibrary.id,
        version: fixLibrary.version,
        sourceUserId: fixLibrary.sourceUserId,
        riskLevel: fixLibrary.riskLevel,
      })
      .from(fixLibrary)
      .where(eq(fixLibrary.id, targetId))
      .limit(1);
    if (!row) return { held: false, caseId: null };
    caseArgs = {
      targetType,
      targetId,
      version: row.version,
      authorId: row.sourceUserId,
      quick: {
        safetyLevel: row.riskLevel,
        safetyRuleIds: [],
        claims: [],
        contacts: [],
        links: [],
        repeated: false,
        bannedWords: [],
      },
    };
  } else {
    const [row] = await db
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.id, targetId))
      .limit(1);
    if (!row) return { held: false, caseId: null };
    caseArgs = { targetType, targetId, version: 1, authorId: null };
  }

  const { caseRow, opened } = await ensureHoldCase(db, {
    ...caseArgs,
    now,
  });

  let targetChanged = false;
  if (targetType === 'post') {
    const [updated] = await db
      .update(posts)
      .set({ heldAt: now, updatedAt: now })
      .where(and(eq(posts.id, targetId), isNull(posts.heldAt)))
      .returning({ id: posts.id });
    targetChanged = Boolean(updated);
  } else if (targetType === 'comment') {
    const [updated] = await db
      .update(comments)
      .set({ status: 'hidden', updatedAt: now })
      .where(and(eq(comments.id, targetId), eq(comments.status, 'published')))
      .returning({ id: comments.id });
    targetChanged = Boolean(updated);
  } else if (targetType === 'fix') {
    const [updated] = await db
      .update(fixLibrary)
      .set({ status: 'review', updatedAt: now })
      .where(and(eq(fixLibrary.id, targetId), eq(fixLibrary.status, 'active')))
      .returning({ id: fixLibrary.id });
    targetChanged = Boolean(updated);
  }

  if (targetChanged || opened) {
    await db.insert(moderationDecisions).values({
      id: crypto.randomUUID(),
      target: `${targetType}:${targetId}`,
      source: 'human',
      decision: 'hold',
      reasons: ['reports'],
      reviewerId: null,
      caseId: caseRow.id,
      targetType,
      targetId,
      note: null,
      until: null,
      createdAt: now,
    });
    await audit(
      {
        actorId: null,
        action: 'moderation.hold',
        target: `${targetType}:${targetId}`,
        data: {
          caseId: caseRow.id,
          reportCount: distinctReporters.size,
          reviewerUnsafe,
        },
      },
      db,
    );
    logEvent('info', 'moderation.hold', {
      targetType,
      targetId,
      reportCount: distinctReporters.size,
    });
  }

  return { held: true, caseId: caseRow.id };
}

export async function getLessonHoldCase(
  db: Db,
  lessonId: string,
): Promise<typeof moderationCases.$inferSelect | null> {
  const [row] = await db
    .select()
    .from(moderationCases)
    .where(
      and(
        eq(moderationCases.targetType, 'lesson'),
        eq(moderationCases.targetId, lessonId),
        eq(moderationCases.trigger, 'reports'),
        eq(moderationCases.status, 'waiting'),
      ),
    )
    .limit(1);
  return row ?? null;
}

export async function isLessonHeld(
  lessonId: string,
  options?: { db?: Db } | Db,
): Promise<boolean> {
  const opts = normalizeAfterReportOptions(options);
  const store = globalThis as { __sanadActiveTestDb__?: Db | null };
  if (
    !opts.db &&
    !store.__sanadActiveTestDb__ &&
    process.env.NODE_ENV === 'test'
  ) {
    return false;
  }
  const db = await resolveModerationDb(opts.db);
  return Boolean(await getLessonHoldCase(db, lessonId));
}
