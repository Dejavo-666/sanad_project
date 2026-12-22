import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq, inArray } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  moderationCases,
  moderationDecisions,
  moderationNotices,
  posts,
  reports,
  type ModerationDecisionKind,
  type PostStatus,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import {
  getProjectRiskLevel,
  postTextForModeration,
  resolveModerationDb,
} from './db';
import { runQuickRules } from './policy';
import { CLEARED_VERIFICATION } from './verify-hash';
import {
  decideModerationCase,
  getReviewerDefaultLocaleReason,
  resolveDecisionActor,
  type DecisionActor,
} from './decision';
import type { ModerationDecisionAction, ModerationOutcome } from './types';

export type ModeratePostOptions = { db?: Db; now?: Date; reason?: string };

function actionForStatus(
  status: 'published' | 'rejected' | 'removed',
): ModerationDecisionAction {
  if (status === 'rejected') return 'reject';
  if (status === 'removed') return 'remove';
  return 'publish';
}

function kindForAction(action: ModerationDecisionAction): ModerationDecisionKind {
  if (action === 'publish') return 'approve';
  if (action === 'limit') return 'limit';
  if (action === 'reject') return 'reject';
  if (action === 'remove') return 'remove';
  if (action === 'warn') return 'warn';
  if (action === 'suspend') return 'suspend';
  if (action === 'dismiss') return 'dismiss';
  return 'release';
}

export async function moderatePostDirect(
  rawActor: DecisionActor,
  postId: string,
  status: 'published' | 'rejected' | 'removed',
  opts: ModeratePostOptions = {},
): Promise<typeof posts.$inferSelect> {
  const db = await resolveModerationDb(opts.db);
  const now = opts.now ?? new Date();
  const actor = await resolveDecisionActor(db, rawActor);
  if (actor.role !== 'reviewer' && actor.role !== 'admin') {
    throw new AppError('forbidden', 403, { detail: 'reviewer_required' });
  }
  if (status !== 'published' && status !== 'rejected' && status !== 'removed') {
    throw new AppError('bad_request', 400, { detail: 'status_invalid' });
  }
  const [row] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!row) throw new AppError('not_found', 404);
  if (row.userId === actor.id) {
    throw new AppError('forbidden', 403, { detail: 'own_content' });
  }
  const action = actionForStatus(status);
  if (action === 'publish') {
    const projectRisk = await getProjectRiskLevel(db, row.projectId);
    const safety = runQuickRules({
      title: row.title,
      text: postTextForModeration(row),
      locale: row.locale,
      projectRisk,
    });
    if (safety.safetyLevel === 'professional_only') {
      throw new AppError('forbidden', 403, {
        detail: 'professional_only_actions',
      });
    }
  }
  const providedReason =
    typeof opts.reason === 'string' ? opts.reason.trim() : '';
  const defaultReason =
    providedReason.length >= 5
      ? providedReason
      : await getReviewerDefaultLocaleReason(db, row.userId);

  const [latestCase] = await db
    .select()
    .from(moderationCases)
    .where(
      and(
        eq(moderationCases.targetType, 'post'),
        eq(moderationCases.targetId, postId),
        eq(moderationCases.version, row.version),
      ),
    )
    .orderBy(desc(moderationCases.createdAt), desc(moderationCases.id))
    .limit(1);

  if (latestCase && latestCase.status === 'waiting') {
    await decideModerationCase(
      actor,
      latestCase.id,
      { action, reason: defaultReason },
      { db, now },
    );
    const [updated] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);
    if (!updated) throw new AppError('not_found', 404);
    return updated;
  }
  if (latestCase && latestCase.status === 'checking') {
    const [claimed] = await db
      .update(moderationCases)
      .set({ status: 'waiting', updatedAt: now })
      .where(
        and(
          eq(moderationCases.id, latestCase.id),
          eq(moderationCases.status, 'checking'),
        ),
      )
      .returning({ id: moderationCases.id });
    if (claimed) {
      await decideModerationCase(
        actor,
        claimed.id,
        { action, reason: defaultReason },
        { db, now },
      );
      const [updated] = await db
        .select()
        .from(posts)
        .where(eq(posts.id, postId))
        .limit(1);
      if (!updated) throw new AppError('not_found', 404);
      return updated;
    }
  }

  const reasonRecord = { code: 'reviewer', why: defaultReason };
  const nextStatus: PostStatus = status;
  // One transaction: the status never changes without its record and notice.
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const [updated] = await txDb
      .update(posts)
      .set({
        status: nextStatus,
        moderationReason:
          nextStatus === 'published' ? null : reasonRecord,
        heldAt: null,
        ...(nextStatus === 'published'
          ? { publishedAt: row.publishedAt ?? now }
          : CLEARED_VERIFICATION),
        updatedAt: now,
      })
      .where(
        and(
          eq(posts.id, postId),
          eq(posts.version, row.version),
          eq(posts.status, row.status),
        ),
      )
      .returning();
    if (!updated) {
      throw new AppError('conflict', 409, { detail: 'already_decided' });
    }
    const outcome: ModerationOutcome =
      nextStatus === 'published'
        ? 'published'
        : nextStatus === 'rejected'
          ? 'rejected'
          : 'removed';
    await txDb.insert(moderationDecisions).values({
      id: crypto.randomUUID(),
      target: `post:${postId}`,
      source: 'human',
      decision: kindForAction(action),
      reasons: [action],
      reviewerId: actor.id,
      caseId: null,
      targetType: 'post',
      targetId: postId,
      note: defaultReason,
      until: null,
      createdAt: now,
    });
    await audit(
      {
        actorId: actor.id,
        action: 'moderation.decision',
        target: `post:${postId}`,
        data: { action, decision: kindForAction(action), outcome },
      },
      txDb,
    );
    await txDb
      .update(reports)
      .set({ status: 'resolved', updatedAt: now })
      .where(
        and(
          eq(reports.targetType, 'post'),
          eq(reports.targetId, postId),
          inArray(reports.status, ['open', 'reviewing']),
        ),
      );
    await txDb.insert(moderationNotices).values({
      id: crypto.randomUUID(),
      userId: row.userId,
      kind: 'decision',
      reason: defaultReason,
      until: null,
      target: row.title,
      createdAt: now,
      seenAt: null,
    });
    return updated;
  });
}
