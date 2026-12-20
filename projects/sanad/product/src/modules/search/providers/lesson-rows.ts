import 'server-only';
import { and, asc, eq, or, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  courses,
  lessonContents,
  lessons,
  lessonSearch,
} from '@/db/schema';

export const lessonSearchBaseSelect = {
  lessonId: lessonSearch.lessonId,
  locale: lessonSearch.locale,
  text: lessonSearch.text,
  lessonSlug: lessons.slug,
  lessonTitle: lessons.title,
  lessonObjectives: lessons.objectives,
  lessonContent: lessonContents.content,
  trust: lessonContents.trust,
  lessonCreatedAt: lessons.createdAt,
  lessonUpdatedAt: lessons.updatedAt,
  courseSlug: courses.slug,
  courseTitle: courses.title,
  courseSummary: courses.summary,
  courseCategorySlug: courses.categorySlug,
} as const;

export async function findExactCodeLessonRows(
  db: Db,
  codes: readonly string[],
  limit: number,
) {
  const codeConditions = codes.map((code) => {
    const pattern = `%${code.toLowerCase()}%`;
    return sql`regexp_replace(sanad_search_normalize(${lessonSearch.text}), '[^a-z0-9]', '', 'g') LIKE ${pattern}`;
  });
  return db
    .select(lessonSearchBaseSelect)
    .from(lessonSearch)
    .innerJoin(
      lessonContents,
      and(
        eq(lessonContents.lessonId, lessonSearch.lessonId),
        eq(lessonContents.locale, lessonSearch.locale),
        eq(lessonContents.version, lessonSearch.contentVersion),
        eq(lessonContents.status, 'published'),
      ),
    )
    .innerJoin(lessons, eq(lessons.id, lessonSearch.lessonId))
    .innerJoin(courses, eq(courses.id, lessons.courseId))
    .where(or(...codeConditions))
    .orderBy(asc(lessonSearch.lessonId), asc(lessonSearch.locale))
    .limit(limit);
}
