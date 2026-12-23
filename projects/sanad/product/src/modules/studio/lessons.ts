import 'server-only';
import { and, desc, eq, inArray, or, sql, type SQL } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  courses,
  lessonContents,
  lessons,
  moderationCases,
  reports,
} from '@/db/schema';
import {
  normalizeAdminLessonOptions,
  type AdminLessonOptions,
} from './lessons-base';

export * from './lessons-base';
export * from './lessons-actions';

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
  /** The hold was set here, so it can be ended here. */
  heldByAdmin: boolean;
  reports: Array<{
    id: string;
    reason: string;
    details: string | null;
    status: string;
    createdAt: string;
  }>;
  contents: AdminLessonContent[];
};

/** The version readers see: the newest published one in each language. */
const PUBLISHED_NOW = sql`lc.status = 'published' and lc.version = (select max(newest.version) from lesson_contents newest where newest.lesson_id = lc.lesson_id and newest.locale = lc.locale and newest.status = 'published')`;

const HAS_OPEN_REPORT = sql`exists (select 1 from reports r where r.target_type = 'lesson' and r.target_id = ${lessons.id} and r.status in ('open', 'reviewing'))`;

const IS_OUTDATED = sql`exists (select 1 from lesson_contents lc where lc.lesson_id = ${lessons.id} and ${PUBLISHED_NOW} and coalesce(lc.outdated_after, (lc.created_at + interval '12 months')::date) <= current_date)`;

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
    .where(
      and(
        inArray(lessonContents.lessonId, [...lessonIds]),
        eq(lessonContents.status, 'published'),
      ),
    )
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
    /** Reported or outdated: what the waiting list shows. */
    waitingOnly?: boolean;
  } = {},
  optionsInput?: AdminLessonOptions | Db | null,
): Promise<{ items: AdminLessonRow[]; total: number; page: number; pageSize: number }> {
  const options = normalizeAdminLessonOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const pageSize = Math.max(1, Math.min(50, input.pageSize ?? 20));
  const page = Math.max(1, input.page ?? 1);
  const conditions: SQL[] = [];
  if (input.categorySlug) conditions.push(eq(courses.categorySlug, input.categorySlug));
  if (input.reportedOnly) {
    conditions.push(HAS_OPEN_REPORT);
  }
  if (input.outdatedOnly) {
    conditions.push(IS_OUTDATED);
  }
  if (input.waitingOnly) {
    conditions.push(or(HAS_OPEN_REPORT, IS_OUTDATED)!);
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
            id: reports.id,
            targetId: reports.targetId,
            reporterId: reports.reporterId,
            reason: reports.reason,
            details: reports.details,
            status: reports.status,
            createdAt: reports.createdAt,
          })
          .from(reports)
          .where(
            and(
              eq(reports.targetType, 'lesson'),
              inArray(reports.targetId, ids),
              inArray(reports.status, ['open', 'reviewing']),
            ),
          )
          .orderBy(desc(reports.createdAt))
      : Promise.resolve([]),
    ids.length > 0
      ? db
          .select({
            id: moderationCases.id,
            targetId: moderationCases.targetId,
            code: sql<string | null>`${moderationCases.reason} ->> 'code'`,
          })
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
  type TargetReports = {
    reporters: Set<string>;
    rows: Array<{
      id: string;
      reason: string;
      details: string | null;
      status: string;
      createdAt: string;
    }>;
  };
  const reportsByTarget = new Map<string, TargetReports>();
  for (const row of reportRows) {
    const entry: TargetReports = reportsByTarget.get(row.targetId) ?? {
      reporters: new Set<string>(),
      rows: [],
    };
    entry.reporters.add(row.reporterId);
    entry.rows.push({
      id: row.id,
      reason: row.reason,
      details: row.details,
      status: row.status,
      createdAt: row.createdAt.toISOString(),
    });
    reportsByTarget.set(row.targetId, entry);
  }
  const holdMap = new Map(holdRows.map((row) => [row.targetId, row]));
  return {
    items: rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title as Record<string, unknown>,
      categorySlug: row.categorySlug,
      level: row.level,
      updatedAt: row.updatedAt.toISOString(),
      reportCount: reportsByTarget.get(row.id)?.reporters.size ?? 0,
      holdCaseId: holdMap.get(row.id)?.id ?? null,
      heldByAdmin: holdMap.get(row.id)?.code === 'admin_hold',
      reports: reportsByTarget.get(row.id)?.rows ?? [],
      contents: contentsMap.get(row.id) ?? [],
    })),
    total: Number(totalRow?.total ?? 0),
    page,
    pageSize,
  };
}
