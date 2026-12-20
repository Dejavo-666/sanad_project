import 'server-only';
import { asc, eq, inArray } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  achievements,
  categories,
  courses,
  practicalReviews,
  practicalSubmissions,
  practicalTasks,
  type LocalizedText,
} from '@/db/schema';
import { formatPublicCode } from './rules';
import { fillTemplate, skillsCopy } from './skills-copy';
import {
  parseLocalizedText,
  resolveSkillsDb,
  type DbOrSkillsOptions,
} from './service-helpers';
import type { AchievementView } from './types';

type AchievementRow = typeof achievements.$inferSelect;

function parseSkillRef(refId: string): { field: string; level: number } {
  const splitAt = refId.lastIndexOf(':');
  if (splitAt <= 0) return { field: refId, level: 1 };
  const field = refId.slice(0, splitAt);
  const parsed = Number.parseInt(refId.slice(splitAt + 1), 10);
  return {
    field,
    level: Number.isFinite(parsed) && parsed > 0 ? parsed : 1,
  };
}

function skillTitle(categoryName: LocalizedText, level: number): LocalizedText {
  const enCopy = skillsCopy('en');
  const arCopy = skillsCopy('ar');
  const enLevel = fillTemplate(enCopy.category.taskLevel, { level });
  const arLevel = fillTemplate(arCopy.category.taskLevel, { level });
  return {
    en: `${categoryName.en} — ${enLevel}`,
    ar: `${categoryName.ar} — ${arLevel}`,
  };
}

export async function buildAchievementViews(
  db: Db,
  rows: AchievementRow[],
): Promise<AchievementView[]> {
  if (rows.length === 0) return [];

  const courseIds = rows
    .filter((row) => row.kind === 'course')
    .map((row) => row.refId);
  const skillRefs = rows
    .filter((row) => row.kind === 'skill')
    .map((row) => parseSkillRef(row.refId));
  const skillFields = Array.from(new Set(skillRefs.map((ref) => ref.field)));
  const practicalIds = rows
    .filter((row) => row.kind === 'practical')
    .map((row) => row.refId);

  const courseRows =
    courseIds.length > 0
      ? await db
          .select({ id: courses.id, title: courses.title })
          .from(courses)
          .where(inArray(courses.id, courseIds))
      : [];
  const courseTitleById = new Map(
    courseRows.map((row) => [row.id, parseLocalizedText(row.title)]),
  );

  const categoryRows =
    skillFields.length > 0
      ? await db
          .select({ slug: categories.slug, name: categories.name })
          .from(categories)
          .where(inArray(categories.slug, skillFields))
      : [];
  const categoryNameBySlug = new Map(
    categoryRows.map((row) => [row.slug, parseLocalizedText(row.name)]),
  );

  const practicalRows =
    practicalIds.length > 0
      ? await db
          .select({
            id: practicalSubmissions.id,
            taskId: practicalSubmissions.taskId,
            taskTitle: practicalTasks.title,
            categorySlug: courses.categorySlug,
            courseLevel: courses.level,
          })
          .from(practicalSubmissions)
          .leftJoin(
            practicalTasks,
            eq(practicalSubmissions.taskId, practicalTasks.id),
          )
          .leftJoin(courses, eq(practicalTasks.courseId, courses.id))
          .where(inArray(practicalSubmissions.id, practicalIds))
      : [];
  const practicalById = new Map(practicalRows.map((row) => [row.id, row]));

  const reviewRows =
    practicalIds.length > 0
      ? await db
          .select({
            submissionId: practicalReviews.submissionId,
            reviewerId: practicalReviews.reviewerId,
            decision: practicalReviews.decision,
          })
          .from(practicalReviews)
          .where(inArray(practicalReviews.submissionId, practicalIds))
      : [];
  const reviewersBySubmission = new Map<string, Set<string>>();
  for (const review of reviewRows) {
    if (review.decision !== 'approved') continue;
    const set =
      reviewersBySubmission.get(review.submissionId) ?? new Set<string>();
    if (review.reviewerId) set.add(review.reviewerId);
    reviewersBySubmission.set(review.submissionId, set);
  }

  return rows.map((row) => {
    let title: LocalizedText = { en: row.refId, ar: row.refId };
    let courseStatus: 'finished' | 'tested_out' | null = null;
    let level: number | null = null;
    let field: string | null = null;
    let taskId: string | null = null;
    let reviewerCount = 0;

    if (row.kind === 'course') {
      title = courseTitleById.get(row.refId) ?? title;
      courseStatus =
        row.data.status === 'tested_out' ? 'tested_out' : 'finished';
    } else if (row.kind === 'skill') {
      const parsed = parseSkillRef(row.refId);
      field = parsed.field;
      level = parsed.level;
      title = skillTitle(
        categoryNameBySlug.get(parsed.field) ?? {
          en: parsed.field,
          ar: parsed.field,
        },
        parsed.level,
      );
    } else if (row.kind === 'practical') {
      const practical = practicalById.get(row.refId);
      const dataField =
        typeof row.data.field === 'string' ? row.data.field : null;
      const dataLevel =
        typeof row.data.level === 'number' ? row.data.level : null;
      const dataTaskId =
        typeof row.data.taskId === 'string' ? row.data.taskId : null;
      field = dataField ?? practical?.categorySlug ?? null;
      level = dataLevel ?? practical?.courseLevel ?? null;
      taskId = dataTaskId ?? practical?.taskId ?? null;
      title = practical?.taskTitle
        ? parseLocalizedText(practical.taskTitle)
        : title;
      reviewerCount = reviewersBySubmission.get(row.refId)?.size ?? 0;
    }

    return {
      id: row.id,
      kind: row.kind,
      refId: row.refId,
      publicCode: row.publicCode,
      publicCodeFormatted: row.publicCode
        ? formatPublicCode(row.publicCode)
        : null,
      public: row.public,
      revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
      data: row.data,
      createdAt: row.createdAt.toISOString(),
      title,
      courseStatus,
      level,
      field,
      taskId,
      reviewerCount,
    };
  });
}

export async function getAchievementsForUser(
  userId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<AchievementView[]> {
  const db = await resolveSkillsDb(dbOrOptions);
  const rows = await db
    .select()
    .from(achievements)
    .where(eq(achievements.userId, userId))
    .orderBy(asc(achievements.createdAt), asc(achievements.id));
  return buildAchievementViews(db, rows);
}
