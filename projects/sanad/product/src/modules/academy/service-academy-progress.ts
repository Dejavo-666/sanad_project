import 'server-only';
import { asc, desc, eq, inArray } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  courseTests,
  courses,
  lessonContents,
  lessonProgress,
  lessons,
  quizAttempts,
} from '@/db/schema';
import { moduleTestAvailability } from './module-test';
import { loadPublishedQuizCounts } from './service-data';
import {
  extractSeedFromAnswers,
  parseReachedBlocks,
  toAcademyLevel,
} from './service-helpers';
import type {
  AcademyProgressSummary,
  CourseProgressModule,
  CourseProgressResult,
} from './types';

export async function getAcademyProgress(
  userId: string,
  dbOverride?: Db,
): Promise<AcademyProgressSummary> {
  const db = dbOverride ?? (await getDb());

  const [
    progressRows,
    attemptRows,
    publishedRows,
    courseRows,
    allLessonRows,
    testRows,
  ] = await Promise.all([
    db
      .select({
        lessonId: lessonProgress.lessonId,
        status: lessonProgress.status,
        reachedBlocks: lessonProgress.reachedBlocks,
        completedAt: lessonProgress.completedAt,
      })
      .from(lessonProgress)
      .where(eq(lessonProgress.userId, userId)),
    db
      .select({
        id: quizAttempts.id,
        lessonId: quizAttempts.lessonId,
        score: quizAttempts.score,
        passed: quizAttempts.passed,
        answers: quizAttempts.answers,
        createdAt: quizAttempts.createdAt,
      })
      .from(quizAttempts)
      .where(eq(quizAttempts.userId, userId))
      .orderBy(desc(quizAttempts.createdAt)),
    db
      .select({ lessonId: lessonContents.lessonId })
      .from(lessonContents)
      .where(eq(lessonContents.status, 'published')),
    db
      .select({
        id: courses.id,
        slug: courses.slug,
        categorySlug: courses.categorySlug,
        level: courses.level,
        sort: courses.sort,
        title: courses.title,
      })
      .from(courses)
      .orderBy(
        asc(courses.categorySlug),
        asc(courses.level),
        asc(courses.sort),
        asc(courses.slug),
      ),
    db
      .select({
        id: lessons.id,
        courseId: lessons.courseId,
      })
      .from(lessons),
    db
      .select({
        id: courseTests.id,
        courseId: courseTests.courseId,
        score: courseTests.score,
        passed: courseTests.passed,
        submittedAt: courseTests.submittedAt,
        createdAt: courseTests.createdAt,
      })
      .from(courseTests)
      .where(eq(courseTests.userId, userId))
      .orderBy(desc(courseTests.createdAt)),
  ]);

  const publishedLessonIds = new Set(publishedRows.map((r) => r.lessonId));
  const totalWrittenLessons = publishedLessonIds.size;
  const quizCounts = await loadPublishedQuizCounts(
    db,
    allLessonRows.map((row) => row.id),
  );
  const courseById = new Map(courseRows.map((row) => [row.id, row]));
  const lessonsByCourseId = new Map<string, typeof allLessonRows>();
  for (const lesson of allLessonRows) {
    const list = lessonsByCourseId.get(lesson.courseId) ?? [];
    list.push(lesson);
    lessonsByCourseId.set(lesson.courseId, list);
  }
  const progressStatusByLessonId = new Map(
    progressRows.map((row) => [row.lessonId, row.status]),
  );
  const submittedTestsByCourseId = new Map<
    string,
    { passed: boolean; bestScore: number | null; attempts: number }
  >();
  for (const test of testRows) {
    if (test.submittedAt === null) continue;
    const existing = submittedTestsByCourseId.get(test.courseId) ?? {
      passed: false,
      bestScore: null,
      attempts: 0,
    };
    existing.attempts += 1;
    existing.passed = existing.passed || test.passed === true;
    if (test.score !== null) {
      existing.bestScore =
        existing.bestScore === null
          ? test.score
          : Math.max(existing.bestScore, test.score);
    }
    submittedTestsByCourseId.set(test.courseId, existing);
  }
  const moduleProgress: CourseProgressModule[] = courseRows.map((course) => {
    const moduleLessons = lessonsByCourseId.get(course.id) ?? [];
    const totalLessons = moduleLessons.length;
    const writtenLessons = moduleLessons.filter((lesson) =>
      publishedLessonIds.has(lesson.id),
    ).length;
    const finishedLessons = moduleLessons.filter(
      (lesson) => progressStatusByLessonId.get(lesson.id) === 'completed',
    ).length;
    const counts = moduleLessons.map((lesson) => quizCounts.get(lesson.id) ?? 0);
    const availability = moduleTestAvailability(counts);
    const stats = submittedTestsByCourseId.get(course.id) ?? {
      passed: false,
      bestScore: null,
      attempts: 0,
    };
    const allLessonsFinished =
      totalLessons > 0 && finishedLessons === totalLessons;
    const finished = allLessonsFinished && stats.passed;
    const testedOut = stats.passed && !allLessonsFinished;
    return {
      courseId: course.id,
      id: course.id,
      courseSlug: course.slug,
      slug: course.slug,
      categorySlug: course.categorySlug,
      level: toAcademyLevel(course.level),
      title: course.title,
      totalLessons,
      writtenLessons,
      finishedLessons,
      allLessonsFinished,
      finished,
      testedOut,
      testPassed: stats.passed,
      bestTestScore: stats.bestScore,
      testAttempts: stats.attempts,
      testQuestionCount: availability.totalQuestions,
      testAvailable: availability.available,
    };
  });
  const finishedModules = moduleProgress
    .filter((module) => module.finished)
    .map((module) => module.courseSlug);
  const testedOutModules = moduleProgress
    .filter((module) => module.testedOut)
    .map((module) => module.courseSlug);

  const referencedLessonIds = Array.from(
    new Set([
      ...progressRows.map((row) => row.lessonId),
      ...attemptRows.map((row) => row.lessonId),
    ]),
  );

  const lessonMetaById = new Map<
    string,
    { slug: string; courseSlug: string; categorySlug: string }
  >();

  if (referencedLessonIds.length > 0) {
    const joinedRows = await db
      .select({
        lessonId: lessons.id,
        lessonSlug: lessons.slug,
        courseSlug: courses.slug,
        categorySlug: courses.categorySlug,
      })
      .from(lessons)
      .innerJoin(courses, eq(lessons.courseId, courses.id))
      .where(inArray(lessons.id, referencedLessonIds));

    for (const row of joinedRows) {
      lessonMetaById.set(row.lessonId, {
        slug: row.lessonSlug,
        courseSlug: row.courseSlug,
        categorySlug: row.categorySlug,
      });
    }
  }

  const attemptsByLessonId = new Map<
    string,
    { bestScore: number; count: number; passed: boolean }
  >();
  for (const attempt of attemptRows) {
    const existing = attemptsByLessonId.get(attempt.lessonId);
    if (!existing) {
      attemptsByLessonId.set(attempt.lessonId, {
        bestScore: attempt.score,
        count: 1,
        passed: attempt.passed,
      });
    } else {
      existing.count += 1;
      existing.bestScore = Math.max(existing.bestScore, attempt.score);
      existing.passed = existing.passed || attempt.passed;
    }
  }

  const lessonsSummary = progressRows.map((row) => {
    const meta = lessonMetaById.get(row.lessonId);
    const attemptStats = attemptsByLessonId.get(row.lessonId);
    return {
      lessonId: row.lessonId,
      lessonSlug: meta?.slug ?? row.lessonId,
      courseSlug: meta?.courseSlug ?? '',
      categorySlug: meta?.categorySlug ?? '',
      status: row.status,
      reachedBlocks: parseReachedBlocks(row.reachedBlocks),
      completedAt: row.completedAt ? row.completedAt.toISOString() : null,
      bestScore: attemptStats?.bestScore ?? null,
      attemptsCount: attemptStats?.count ?? 0,
      passed: attemptStats?.passed ?? false,
    };
  });

  const finishedCount = lessonsSummary.filter(
    (entry) => entry.status === 'completed',
  ).length;
  const inProgressCount = lessonsSummary.filter(
    (entry) => entry.status === 'in_progress',
  ).length;

  return {
    finishedCount,
    inProgressCount,
    totalWrittenLessons,
    lessons: lessonsSummary,
    quizAttempts: attemptRows.map((attempt) => {
      const meta = lessonMetaById.get(attempt.lessonId);
      return {
        id: attempt.id,
        lessonId: attempt.lessonId,
        lessonSlug: meta?.slug ?? attempt.lessonId,
        score: attempt.score,
        passed: attempt.passed,
        seed: extractSeedFromAnswers(attempt.answers),
        createdAt: attempt.createdAt.toISOString(),
      };
    }),
    modules: moduleProgress,
    finishedModules,
    testedOutModules,
    courseTests: testRows.map((test) => ({
      id: test.id,
      courseId: test.courseId,
      courseSlug: courseById.get(test.courseId)?.slug ?? test.courseId,
      score: test.score,
      passed: test.passed,
      submittedAt: test.submittedAt ? test.submittedAt.toISOString() : null,
      createdAt: test.createdAt.toISOString(),
    })),
  };
}

export async function getCourseProgress(
  userId: string,
  dbOverride?: Db,
): Promise<CourseProgressResult> {
  const progress = await getAcademyProgress(userId, dbOverride);
  const byCourseId: Record<string, CourseProgressModule> = {};
  const bySlug: Record<string, CourseProgressModule> = {};
  for (const moduleProgress of progress.modules) {
    byCourseId[moduleProgress.courseId] = moduleProgress;
    bySlug[moduleProgress.courseSlug] = moduleProgress;
  }
  return {
    modules: progress.modules,
    courses: progress.modules,
    byCourseId,
    bySlug,
    finishedModules: progress.finishedModules,
    testedOutModules: progress.testedOutModules,
  };
}
