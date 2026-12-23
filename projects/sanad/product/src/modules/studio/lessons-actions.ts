import 'server-only';
import crypto from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  lessonContents,
  lessons,
  moderationCases,
  moderationDecisions,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { approveLesson } from '@/modules/academy/service';
import { audit } from '@/server/audit';
import { resolveStudioActor } from './review-actions';
import { nextReviewDate } from './status';
import {
  normalizeAdminLessonOptions,
  type AdminLessonOptions,
} from './lessons-base';

export async function approveLessonContent(
  actorId: string,
  contentId: string,
  optionsInput?: AdminLessonOptions | Db | null,
): Promise<{ id: string; lessonId: string; trust: string; previousTrust: string }> {
  const options = normalizeAdminLessonOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const actor = await resolveStudioActor(db, actorId);
  const [row] = await db
    .select({
      id: lessonContents.id,
      lessonId: lessonContents.lessonId,
      trust: lessonContents.trust,
      locale: lessonContents.locale,
    })
    .from(lessonContents)
    .where(eq(lessonContents.id, contentId))
    .limit(1);
  if (!row) throw new AppError('not_found', 404);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const updated = await approveLesson(actor.id, contentId, txDb);
    await audit(
      {
        actorId: actor.id,
        action: 'studio.lesson_approve',
        target: `lesson:${row.lessonId}`,
        data: {
          contentId,
          locale: row.locale,
          oldTrust: row.trust,
          newTrust: updated.trust,
        },
      },
      txDb,
    );
    return {
      id: updated.id,
      lessonId: row.lessonId,
      trust: updated.trust,
      previousTrust: row.trust,
    };
  });
}

export async function markLessonStillCorrect(
  actorId: string,
  lessonId: string,
  outdatedAfter?: string,
  optionsInput?: AdminLessonOptions | Db | null,
): Promise<{ lessonId: string; outdatedAfter: string }> {
  const options = normalizeAdminLessonOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const actor = await resolveStudioActor(db, actorId);
  const nextDate = nextReviewDate(outdatedAfter, now);
  const [lesson] = await db
    .select({ id: lessons.id })
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);
  if (!lesson) throw new AppError('not_found', 404);
  const previous = await db
    .select({ id: lessonContents.id, outdatedAfter: lessonContents.outdatedAfter })
    .from(lessonContents)
    .where(eq(lessonContents.lessonId, lessonId));
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await txDb
      .update(lessonContents)
      .set({ outdatedAfter: nextDate, updatedAt: now })
      .where(eq(lessonContents.lessonId, lessonId));
    await audit(
      {
        actorId: actor.id,
        action: 'studio.lesson_still_correct',
        target: `lesson:${lessonId}`,
        data: {
          oldDates: previous.map((row) => row.outdatedAfter),
          newDate: nextDate,
        },
      },
      txDb,
    );
    return { lessonId, outdatedAfter: nextDate };
  });
}

/**
 * A waiting case that readers' reports opened is decided on the moderation
 * page only; the buttons here work on holds an administrator set.
 */
async function assertNoReaderCase(tx: Db, lessonId: string): Promise<void> {
  const [openCase] = await tx
    .select({ id: moderationCases.id })
    .from(moderationCases)
    .where(
      and(
        eq(moderationCases.targetType, 'lesson'),
        eq(moderationCases.targetId, lessonId),
        eq(moderationCases.status, 'waiting'),
        sql`coalesce(${moderationCases.reason} ->> 'code', '') <> 'admin_hold'`,
      ),
    )
    .limit(1);
  if (openCase) throw new AppError('conflict', 409, { detail: 'open_case' });
}

export async function hideLessonByAdmin(
  actorId: string,
  lessonId: string,
  optionsInput?: AdminLessonOptions | Db | null,
): Promise<{ lessonId: string; caseId: string; held: true }> {
  const options = normalizeAdminLessonOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const actor = await resolveStudioActor(db, actorId);
  const [lesson] = await db
    .select({ id: lessons.id })
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);
  if (!lesson) throw new AppError('not_found', 404);
  const caseId = crypto.randomUUID();
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await assertNoReaderCase(txDb, lessonId);
    const [caseRow] = await txDb
      .insert(moderationCases)
      .values({
        id: caseId,
        targetType: 'lesson',
        targetId: lessonId,
        version: 1,
        authorId: null,
        status: 'waiting',
        trigger: 'reports',
        quick: { adminHold: true },
        ai: null,
        outcome: 'waiting',
        reason: { code: 'admin_hold' },
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [
          moderationCases.targetType,
          moderationCases.targetId,
          moderationCases.version,
          moderationCases.trigger,
        ],
        set: {
          status: 'waiting',
          outcome: 'waiting',
          reason: { code: 'admin_hold' },
          decidedBy: null,
          decidedAt: null,
          updatedAt: now,
        },
      })
      .returning({ id: moderationCases.id });
    if (!caseRow) throw new AppError('internal', 500);
    await txDb.insert(moderationDecisions).values({
      id: crypto.randomUUID(),
      target: `lesson:${lessonId}`,
      source: 'human',
      decision: 'hold',
      reasons: ['admin_hold'],
      reviewerId: actor.id,
      caseId: caseRow.id,
      targetType: 'lesson',
      targetId: lessonId,
      note: null,
      until: null,
      createdAt: now,
    });
    await audit(
      {
        actorId: actor.id,
        action: 'studio.lesson_hide',
        target: `lesson:${lessonId}`,
        data: { caseId: caseRow.id },
      },
      txDb,
    );
    return { lessonId, caseId: caseRow.id, held: true as const };
  });
}

export async function showLessonByAdmin(
  actorId: string,
  lessonId: string,
  optionsInput?: AdminLessonOptions | Db | null,
): Promise<{ lessonId: string; released: number }> {
  const options = normalizeAdminLessonOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const actor = await resolveStudioActor(db, actorId);
  const [lesson] = await db
    .select({ id: lessons.id })
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);
  if (!lesson) throw new AppError('not_found', 404);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await assertNoReaderCase(txDb, lessonId);
    const released = await txDb
      .update(moderationCases)
      .set({
        status: 'done',
        outcome: 'published',
        reason: { code: 'admin_release' },
        decidedBy: actor.id,
        decidedAt: now,
        updatedAt: now,
      })
      .where(
        and(
          eq(moderationCases.targetType, 'lesson'),
          eq(moderationCases.targetId, lessonId),
          eq(moderationCases.status, 'waiting'),
        ),
      )
      .returning({ id: moderationCases.id });
    for (const row of released) {
      await txDb.insert(moderationDecisions).values({
        id: crypto.randomUUID(),
        target: `lesson:${lessonId}`,
        source: 'human',
        decision: 'release',
        reasons: ['admin_release'],
        reviewerId: actor.id,
        caseId: row.id,
        targetType: 'lesson',
        targetId: lessonId,
        note: null,
        until: null,
        createdAt: now,
      });
    }
    await audit(
      {
        actorId: actor.id,
        action: 'studio.lesson_show',
        target: `lesson:${lessonId}`,
        data: { releasedCases: released.map((row) => row.id) },
      },
      txDb,
    );
    return { lessonId, released: released.length };
  });
}
