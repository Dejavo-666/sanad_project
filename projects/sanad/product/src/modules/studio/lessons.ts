import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  courses,
  lessonContents,
  lessons,
  moderationCases,
  moderationDecisions,
  reports,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { approveLesson } from '@/modules/academy/service';
import { audit } from '@/server/audit';
import { resolveStudioActor } from './review-actions';

export type AdminLessonOptions = { db?: Db; now?: Date };

export type AdminLessonContent = {
  id: string;
  locale: 'en' | 'ar';
  version: number;
  trust: string;
  status: string;
  outdatedAfter: string | null;
  effectiveOutdatedAfter: string;
  isOutdated: boolean;
};

export type AdminLessonRow = {
  id: string;
  slug: string;
  title: Record<string, unknown>;
  categorySlug: string;
  level: number;
  updatedAt: string;
  reportCount: number;
  holdCaseId: string | null;
  contents: AdminLessonContent[];
};

function iso(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

function normalizeOptions(
  value?: AdminLessonOptions | Db | null,
): AdminLessonOptions {
  if (
    value &&
    typeof value === 'object' &&
    'select' in value &&
    typeof (value as { select?: unknown }).select === 'function'
  ) {
    return { db: value as Db };
  }
  return value ?? {};
}

async function loadLessonContentRows(
  db: Db,
  lessonIds: readonly string[],
): Promise<Map<string, AdminLessonContent[]>> {
  const map = new Map<string, AdminLessonContent[]>();
  if (lessonIds.length === 0) return map;
  const rows = await db
    .select({
      id: lessonContents.id,
      lessonId: lessonContents.lessonId,
      locale: lessonContents.locale,
      version: lessonContents.version,
      trust: lessonContents.trust,
      status: lessonContents.status,
      outdatedAfter: lessonContents.outdatedAfter,
      effectiveOutdatedAfter: sql<string>`coalesce(${lessonContents.outdatedAfter}, (${lessonContents.createdAt} + interval '12 months')::date)::text`,
      isOutdated: sql<boolean>`coalesce(${lessonContents.outdatedAfter}, (${lessonContents.createdAt} + interval '12 months')::date) <= current_date`,
    })
    .from(lessonContents)
    .where(inArray(lessonContents.lessonId, [...lessonIds]))
    .orderBy(desc(lessonContents.version));
  for (const row of rows) {
    const list = map.get(row.lessonId) ?? [];
    if (!list.some((item) => item.locale === row.locale)) {
      list.push({
        id: row.id,
        locale: row.locale,
        version: row.version,
        trust: row.trust,
        status: row.status,
        outdatedAfter: row.outdatedAfter ? String(row.outdatedAfter) : null,
        effectiveOutdatedAfter: String(row.effectiveOutdatedAfter),
        isOutdated: Boolean(row.isOutdated),
      });
    }
    map.set(row.lessonId, list);
  }
  return map;
}

export async function listAdminLessons(
  input: {
    page?: number;
    pageSize?: number;
    categorySlug?: string;
    reportedOnly?: boolean;
    outdatedOnly?: boolean;
  } = {},
  optionsInput?: AdminLessonOptions | Db | null,
): Promise<{ items: AdminLessonRow[]; total: number; page: number; pageSize: number }> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const pageSize = Math.max(1, Math.min(50, input.pageSize ?? 20));
  const page = Math.max(1, input.page ?? 1);
  const conditions = [];
  if (input.categorySlug) conditions.push(eq(courses.categorySlug, input.categorySlug));
  if (input.reportedOnly) {
    conditions.push(
      sql`exists (select 1 from reports r where r.target_type = 'lesson' and r.target_id = ${lessons.id} and r.status in ('open', 'reviewing'))`,
    );
  }
  if (input.outdatedOnly) {
    conditions.push(
      sql`exists (select 1 from lesson_contents lc where lc.lesson_id = ${lessons.id} and coalesce(lc.outdated_after, (lc.created_at + interval '12 months')::date) <= current_date)`,
    );
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [totalRow] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(lessons)
    .innerJoin(courses, eq(lessons.courseId, courses.id))
    .where(where);
  const rows = await db
    .select({
      id: lessons.id,
      slug: lessons.slug,
      title: lessons.title,
      categorySlug: courses.categorySlug,
      level: courses.level,
      updatedAt: lessons.updatedAt,
    })
    .from(lessons)
    .innerJoin(courses, eq(lessons.courseId, courses.id))
    .where(where)
    .orderBy(desc(lessons.updatedAt), desc(lessons.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  const ids = rows.map((row) => row.id);
  const [contentsMap, reportRows, holdRows] = await Promise.all([
    loadLessonContentRows(db, ids),
    ids.length > 0
      ? db
          .select({
            targetId: reports.targetId,
            count: sql<number>`count(distinct ${reports.reporterId})::int`,
          })
          .from(reports)
          .where(
            and(
              eq(reports.targetType, 'lesson'),
              inArray(reports.targetId, ids),
              inArray(reports.status, ['open', 'reviewing']),
            ),
          )
          .groupBy(reports.targetId)
      : Promise.resolve([]),
    ids.length > 0
      ? db
          .select({ id: moderationCases.id, targetId: moderationCases.targetId })
          .from(moderationCases)
          .where(
            and(
              eq(moderationCases.targetType, 'lesson'),
              inArray(moderationCases.targetId, ids),
              eq(moderationCases.status, 'waiting'),
            ),
          )
      : Promise.resolve([]),
  ]);
  const reportMap = new Map(reportRows.map((row) => [row.targetId, Number(row.count)]));
  const holdMap = new Map(holdRows.map((row) => [row.targetId, row.id]));
  return {
    items: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title as Record<string, unknown>,
      categorySlug: row.categorySlug,
      level: row.level,
      updatedAt: row.updatedAt.toISOString(),
      reportCount: reportMap.get(row.id) ?? 0,
      holdCaseId: holdMap.get(row.id) ?? null,
      contents: contentsMap.get(row.id) ?? [],
    })),
    total: Number(totalRow?.total ?? 0),
    page,
    pageSize,
  };
}

export async function approveLessonContent(
  actorId: string,
  contentId: string,
  optionsInput?: AdminLessonOptions | Db | null,
): Promise<{ id: string; lessonId: string; trust: string; previousTrust: string }> {
  const options = normalizeOptions(optionsInput);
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
  const updated = await approveLesson(actor.id, contentId, db);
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
    db,
  );
  return {
    id: updated.id,
    lessonId: row.lessonId,
    trust: updated.trust,
    previousTrust: row.trust,
  };
}

export function nextOutdatedDate(now: Date): string {
  const date = new Date(
    Date.UTC(now.getUTCFullYear() + 1, now.getUTCMonth(), now.getUTCDate()),
  );
  return date.toISOString().slice(0, 10);
}

export async function markLessonStillCorrect(
  actorId: string,
  lessonId: string,
  outdatedAfter?: string,
  optionsInput?: AdminLessonOptions | Db | null,
): Promise<{ lessonId: string; outdatedAfter: string }> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const actor = await resolveStudioActor(db, actorId);
  let nextDate = nextOutdatedDate(now);
  if (outdatedAfter !== undefined) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(outdatedAfter)) {
      throw new AppError('bad_request', 400, { detail: 'invalid_date' });
    }
    const parsed = new Date(`${outdatedAfter}T00:00:00.000Z`);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== outdatedAfter) {
      throw new AppError('bad_request', 400, { detail: 'invalid_date' });
    }
    nextDate = outdatedAfter;
  }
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
  await db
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
    db,
  );
  return { lessonId, outdatedAfter: nextDate };
}

export async function hideLessonByAdmin(
  actorId: string,
  lessonId: string,
  optionsInput?: AdminLessonOptions | Db | null,
): Promise<{ lessonId: string; caseId: string; held: true }> {
  const options = normalizeOptions(optionsInput);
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
  const options = normalizeOptions(optionsInput);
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

export { iso };
