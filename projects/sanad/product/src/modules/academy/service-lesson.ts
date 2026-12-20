import 'server-only';
import { asc, eq, inArray } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  categories,
  courses,
  lessons,
  type LocaleCode,
} from '@/db/schema';
import {
  createQuizSeed,
  stripLessonQuizSecrets,
} from './quiz';
import {
  findPublishedLessonContent,
  getPublishedLessonIdSet,
  loadUserStatsForLessons,
} from './service-data';
import { parseObjectives, toAcademyLevel } from './service-helpers';
import type {
  AcademyLevelNumber,
  LessonNavItem,
  LessonProgressView,
  LessonViewData,
  PrerequisiteLessonItem,
} from './types';

export async function getLesson(
  slug: string,
  locale: LocaleCode,
  userId?: string,
  dbOverride?: Db,
): Promise<LessonViewData | null> {
  const db = dbOverride ?? (await getDb());

  const [lessonRow] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.slug, slug))
    .limit(1);

  if (!lessonRow) {
    return null;
  }

  const [courseRow] = await db
    .select()
    .from(courses)
    .where(eq(courses.id, lessonRow.courseId))
    .limit(1);

  if (!courseRow) {
    return null;
  }

  const [categoryRow, siblingLessons, contentMatch] = await Promise.all([
    db
      .select({
        slug: categories.slug,
        icon: categories.icon,
        name: categories.name,
      })
      .from(categories)
      .where(eq(categories.slug, courseRow.categorySlug))
      .limit(1)
      .then((rows) => rows[0] ?? null),
    db
      .select({
        id: lessons.id,
        slug: lessons.slug,
        title: lessons.title,
        sort: lessons.sort,
      })
      .from(lessons)
      .where(eq(lessons.courseId, courseRow.id))
      .orderBy(asc(lessons.sort), asc(lessons.slug)),
    findPublishedLessonContent(db, lessonRow.id, locale),
  ]);

  if (!categoryRow) {
    return null;
  }

  const requiredSlugs = Array.isArray(lessonRow.requires)
    ? lessonRow.requires
    : [];

  const requiredLessonRows =
    requiredSlugs.length > 0
      ? await db
          .select({
            id: lessons.id,
            slug: lessons.slug,
            title: lessons.title,
            courseId: lessons.courseId,
          })
          .from(lessons)
          .where(inArray(lessons.slug, requiredSlugs))
      : [];

  const requiredCourseIds = Array.from(
    new Set(requiredLessonRows.map((row) => row.courseId)),
  );
  const requiredCourseRows =
    requiredCourseIds.length > 0
      ? await db
          .select({ id: courses.id, level: courses.level })
          .from(courses)
          .where(inArray(courses.id, requiredCourseIds))
      : [];
  const levelByCourseId = new Map<string, AcademyLevelNumber>(
    requiredCourseRows.map((row) => [row.id, toAcademyLevel(row.level)]),
  );

  const allRelatedLessonIds = Array.from(
    new Set([
      lessonRow.id,
      ...siblingLessons.map((s) => s.id),
      ...requiredLessonRows.map((r) => r.id),
    ]),
  );

  const [publishedIds, userStats] = await Promise.all([
    getPublishedLessonIdSet(db, allRelatedLessonIds),
    loadUserStatsForLessons(db, userId, allRelatedLessonIds),
  ]);

  const currentIndex = siblingLessons.findIndex((s) => s.id === lessonRow.id);
  const prevSibling = currentIndex > 0 ? siblingLessons[currentIndex - 1] : null;
  const nextSibling =
    currentIndex >= 0 && currentIndex < siblingLessons.length - 1
      ? siblingLessons[currentIndex + 1]
      : null;

  const previousLesson: LessonNavItem | null = prevSibling
    ? {
        slug: prevSibling.slug,
        title: prevSibling.title,
        hasContent: publishedIds.has(prevSibling.id),
      }
    : null;

  const nextLesson: LessonNavItem | null = nextSibling
    ? {
        slug: nextSibling.slug,
        title: nextSibling.title,
        hasContent: publishedIds.has(nextSibling.id),
      }
    : null;

  const requiredBySlug = new Map(
    requiredLessonRows.map((row) => [row.slug, row]),
  );
  const requires: PrerequisiteLessonItem[] = [];
  for (const reqSlug of requiredSlugs) {
    const reqRow = requiredBySlug.get(reqSlug);
    if (!reqRow) {
      continue;
    }
    const reqProgress = userStats.progressByLessonId.get(reqRow.id);
    requires.push({
      slug: reqRow.slug,
      title: reqRow.title,
      level: levelByCourseId.get(reqRow.courseId) ?? 1,
      hasContent: publishedIds.has(reqRow.id),
      finished: reqProgress?.status === 'completed',
    });
  }

  const lessonProg = userStats.progressByLessonId.get(lessonRow.id);
  const quizStats = userStats.quizStatsByLessonId.get(lessonRow.id);
  const attemptsCount = quizStats?.attemptsCount ?? 0;
  const seed = createQuizSeed(
    userId ?? 'anonymous',
    lessonRow.id,
    attemptsCount + 1,
  );

  const publicContent = contentMatch
    ? stripLessonQuizSecrets(contentMatch.content, seed)
    : null;

  const progress: LessonProgressView = {
    lessonId: lessonRow.id,
    status: lessonProg?.status ?? 'not_started',
    finished: lessonProg?.status === 'completed',
    reachedBlocks: lessonProg?.reachedBlocks ?? [],
    completedAt: lessonProg?.completedAt
      ? lessonProg.completedAt.toISOString()
      : null,
  };

  return {
    id: lessonRow.id,
    slug: lessonRow.slug,
    sort: lessonRow.sort,
    title: lessonRow.title,
    objectives: parseObjectives(lessonRow.objectives),
    minutes: contentMatch?.content.minutes ?? lessonRow.minutes ?? null,
    course: {
      id: courseRow.id,
      slug: courseRow.slug,
      level: toAcademyLevel(courseRow.level),
      title: courseRow.title,
      summary: courseRow.summary,
      categorySlug: courseRow.categorySlug,
    },
    category: categoryRow,
    hasContent: contentMatch !== null,
    content: publicContent,
    contentLocale: contentMatch?.contentLocale ?? null,
    fallbackFromLocale: contentMatch?.fallbackFromLocale ?? null,
    trust: contentMatch?.trust ?? null,
    version: contentMatch?.version ?? null,
    requires,
    previousLesson,
    nextLesson,
    progress,
    quizState: {
      hasQuiz: (publicContent?.quiz.length ?? 0) > 0,
      seed,
      attemptsCount,
      bestScore: quizStats?.bestScore ?? null,
      passed: quizStats?.passed ?? false,
    },
  };
}
