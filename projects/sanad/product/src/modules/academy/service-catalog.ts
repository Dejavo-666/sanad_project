import 'server-only';
import { and, asc, eq, inArray, isNull } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  categories,
  courses,
  lessons,
  type LessonProgressStatus,
} from '@/db/schema';
import { moduleTestAvailability } from './module-test';
import {
  getPublishedLessonIdSet,
  loadCourseTestStats,
  loadPublishedQuizCounts,
  loadUserStatsForLessons,
} from './service-data';
import { parseObjectives, toAcademyLevel } from './service-helpers';
import type {
  AcademyCategorySummary,
  CourseLessonListItem,
  CourseModuleCardData,
} from './types';

export async function listAcademyCategories(
  userId?: string,
  dbOverride?: Db,
): Promise<AcademyCategorySummary[]> {
  const db = dbOverride ?? (await getDb());

  const [categoryRows, courseRows, lessonRows] = await Promise.all([
    db
      .select({
        slug: categories.slug,
        icon: categories.icon,
        name: categories.name,
        description: categories.description,
        sort: categories.sort,
      })
      .from(categories)
      .where(and(isNull(categories.parentSlug), eq(categories.active, true)))
      .orderBy(asc(categories.sort), asc(categories.slug)),
    db
      .select({
        id: courses.id,
        categorySlug: courses.categorySlug,
        level: courses.level,
      })
      .from(courses),
    db
      .select({
        id: lessons.id,
        courseId: lessons.courseId,
      })
      .from(lessons),
  ]);

  const lessonIds = lessonRows.map((row) => row.id);
  const [publishedIds, userStats] = await Promise.all([
    getPublishedLessonIdSet(db, lessonIds),
    loadUserStatsForLessons(db, userId, lessonIds),
  ]);

  const courseToCategory = new Map<string, string>();
  const levelsByCategory = new Map<string, Set<number>>();
  const moduleCountByCategory = new Map<string, number>();

  for (const course of courseRows) {
    courseToCategory.set(course.id, course.categorySlug);
    const levelsSet = levelsByCategory.get(course.categorySlug) ?? new Set();
    levelsSet.add(course.level);
    levelsByCategory.set(course.categorySlug, levelsSet);
    moduleCountByCategory.set(
      course.categorySlug,
      (moduleCountByCategory.get(course.categorySlug) ?? 0) + 1,
    );
  }

  const lessonCountsByCategory = new Map<
    string,
    { total: number; written: number; finished: number }
  >();

  for (const lesson of lessonRows) {
    const categorySlug = courseToCategory.get(lesson.courseId);
    if (!categorySlug) {
      continue;
    }
    const bucket = lessonCountsByCategory.get(categorySlug) ?? {
      total: 0,
      written: 0,
      finished: 0,
    };
    bucket.total += 1;
    if (publishedIds.has(lesson.id)) {
      bucket.written += 1;
    }
    const progress = userStats.progressByLessonId.get(lesson.id);
    if (progress?.status === 'completed') {
      bucket.finished += 1;
    }
    lessonCountsByCategory.set(categorySlug, bucket);
  }

  const summaries: AcademyCategorySummary[] = [];
  for (const category of categoryRows) {
    const moduleCount = moduleCountByCategory.get(category.slug) ?? 0;
    if (moduleCount === 0) {
      continue;
    }
    const counts = lessonCountsByCategory.get(category.slug) ?? {
      total: 0,
      written: 0,
      finished: 0,
    };
    summaries.push({
      slug: category.slug,
      icon: category.icon,
      name: category.name,
      description: category.description,
      levelCount: levelsByCategory.get(category.slug)?.size ?? 0,
      moduleCount,
      totalLessons: counts.total,
      writtenLessons: counts.written,
      finishedLessons: counts.finished,
    });
  }

  return summaries;
}

export async function listCourses(
  categorySlug?: string,
  userId?: string,
  dbOverride?: Db,
): Promise<CourseModuleCardData[]> {
  const db = dbOverride ?? (await getDb());

  const courseRows = categorySlug
    ? await db
        .select()
        .from(courses)
        .where(eq(courses.categorySlug, categorySlug))
        .orderBy(asc(courses.level), asc(courses.sort), asc(courses.slug))
    : await db
        .select()
        .from(courses)
        .orderBy(
          asc(courses.categorySlug),
          asc(courses.level),
          asc(courses.sort),
          asc(courses.slug),
        );

  if (courseRows.length === 0) {
    return [];
  }

  const courseIds = courseRows.map((row) => row.id);
  const lessonRows = await db
    .select()
    .from(lessons)
    .where(inArray(lessons.courseId, courseIds))
    .orderBy(asc(lessons.sort), asc(lessons.slug));

  const lessonIds = lessonRows.map((row) => row.id);
  const [publishedIds, userStats, quizCounts, testStats] = await Promise.all([
    getPublishedLessonIdSet(db, lessonIds),
    loadUserStatsForLessons(db, userId, lessonIds),
    loadPublishedQuizCounts(db, lessonIds),
    loadCourseTestStats(
      db,
      userId,
      courseRows.map((row) => row.id),
    ),
  ]);

  const lessonsByCourseId = new Map<string, CourseLessonListItem[]>();
  for (const lesson of lessonRows) {
    const progress = userStats.progressByLessonId.get(lesson.id);
    const quizStats = userStats.quizStatsByLessonId.get(lesson.id);
    const status: LessonProgressStatus = progress?.status ?? 'not_started';
    const item: CourseLessonListItem = {
      id: lesson.id,
      slug: lesson.slug,
      sort: lesson.sort,
      title: lesson.title,
      objectives: parseObjectives(lesson.objectives),
      requires: Array.isArray(lesson.requires) ? lesson.requires : [],
      minutes: lesson.minutes ?? null,
      hasContent: publishedIds.has(lesson.id),
      status,
      finished: status === 'completed',
      bestScore: quizStats?.bestScore ?? null,
    };

    const list = lessonsByCourseId.get(lesson.courseId) ?? [];
    list.push(item);
    lessonsByCourseId.set(lesson.courseId, list);
  }

  return courseRows.map((course) => {
    const courseLessons = lessonsByCourseId.get(course.id) ?? [];
    const writtenLessons = courseLessons.filter((l) => l.hasContent).length;
    const finishedLessons = courseLessons.filter((l) => l.finished).length;
    const totalMinutes = courseLessons.reduce(
      (sum, lesson) => sum + (lesson.minutes ?? 0),
      0,
    );
    const counts = courseLessons.map((lesson) => quizCounts.get(lesson.id) ?? 0);
    const availability = moduleTestAvailability(counts);
    const stats = testStats.get(course.id) ?? {
      passed: false,
      bestScore: null,
      attempts: 0,
    };
    const allLessonsFinished =
      courseLessons.length > 0 && finishedLessons === courseLessons.length;
    const testPassed = stats.passed;
    const finished = allLessonsFinished && testPassed;
    const testedOut = testPassed && !allLessonsFinished;

    return {
      id: course.id,
      slug: course.slug,
      categorySlug: course.categorySlug,
      level: toAcademyLevel(course.level),
      sort: course.sort,
      title: course.title,
      summary: course.summary,
      totalLessons: courseLessons.length,
      writtenLessons,
      finishedLessons,
      totalMinutes,
      lessons: courseLessons,
      finished,
      testedOut,
      testPassed,
      bestTestScore: stats.bestScore,
      testAttempts: stats.attempts,
      testQuestionCount: availability.totalQuestions,
      testAvailable: availability.available,
    };
  });
}
