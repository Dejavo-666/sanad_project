import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, inArray, isNull, or, sql } from 'drizzle-orm';
import practicalsJson from '../../../content/academy/practicals.json';
import { getDb, type Db } from '@/db/client';
import {
  categories,
  courseTests,
  courses,
  lessonContents,
  lessonProgress,
  lessons,
  projects,
  quizAttempts,
  reports,
  userProfiles,
  type LessonProgressStatus,
  type LocaleCode,
  type LocalizedText,
  type TrustLevel,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import {
  gradeModuleTest,
  moduleTestAvailability,
  selectModuleTestQuestions,
  type ModuleTestGradingQuestion,
  type ModuleTestQuestionRefs,
} from './module-test';
import {
  createQuizSeed,
  gradeQuiz,
  preparePublicQuiz,
  stripLessonQuizSecrets,
} from './quiz';
import {
  lessonContentSchema,
  localizedTextSchema,
  practicalsFileSchema,
  type AcademyCategorySummary,
  type AcademyLevelNumber,
  type AcademyProgressSummary,
  type CourseDetailData,
  type CourseLessonListItem,
  type CourseModuleCardData,
  type CourseProgressModule,
  type CourseProgressResult,
  type FieldMapData,
  type FieldMapLevel,
  type LessonContent,
  type LessonNavItem,
  type LessonProgressView,
  type LessonReportInput,
  type LessonViewData,
  type ModuleTestQuestionPublic,
  type ModuleTestResponse,
  type ModuleTestResult,
  type ModuleTestSubmitInput,
  type PracticalTask,
  type PrerequisiteLessonItem,
  type QuizQuestion,
  type QuizQuestionPublic,
  type QuizSubmissionResult,
  type RecommendedLessonItem,
  type SubmitQuizInput,
  type UpdateProgressInput,
} from './types';

function toAcademyLevel(level: number): AcademyLevelNumber {
  if (level <= 1) return 1;
  if (level === 2) return 2;
  if (level === 3) return 3;
  return 4;
}

function parseObjectives(raw: unknown[]): LocalizedText[] {
  const result: LocalizedText[] = [];
  for (const entry of raw) {
    const parsed = localizedTextSchema.safeParse(entry);
    if (parsed.success) {
      result.push(parsed.data);
    }
  }
  return result;
}

function parseReachedBlocks(raw: unknown): number[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const unique = new Set<number>();
  for (const item of raw) {
    if (typeof item === 'number' && Number.isInteger(item) && item >= 0) {
      unique.add(item);
    }
  }
  return Array.from(unique).sort((a, b) => a - b);
}

function extractSeedFromAnswers(raw: Record<string, unknown>): string | null {
  return typeof raw.seed === 'string' && raw.seed.length > 0 ? raw.seed : null;
}

type PublishedContentMatch = {
  content: LessonContent;
  contentLocale: LocaleCode;
  fallbackFromLocale: LocaleCode | null;
  trust: TrustLevel;
  version: number;
};

async function findPublishedLessonContent(
  db: Db,
  lessonId: string,
  requestedLocale: LocaleCode,
): Promise<PublishedContentMatch | null> {
  const rows = await db
    .select({
      locale: lessonContents.locale,
      version: lessonContents.version,
      content: lessonContents.content,
      trust: lessonContents.trust,
    })
    .from(lessonContents)
    .where(
      and(
        eq(lessonContents.lessonId, lessonId),
        eq(lessonContents.status, 'published'),
      ),
    )
    .orderBy(desc(lessonContents.version));

  if (rows.length === 0) {
    return null;
  }

  const exactMatch = rows.find((row) => row.locale === requestedLocale);
  const chosen = exactMatch ?? rows[0];
  if (!chosen) {
    return null;
  }

  const parsed = lessonContentSchema.parse(chosen.content);
  return {
    content: parsed,
    contentLocale: chosen.locale,
    fallbackFromLocale:
      chosen.locale !== requestedLocale ? requestedLocale : null,
    trust: chosen.trust,
    version: chosen.version,
  };
}

let cachedPracticals: PracticalTask[] | null = null;

function loadPracticals(): PracticalTask[] {
  if (!cachedPracticals) {
    cachedPracticals = practicalsFileSchema.parse(practicalsJson).practicals;
  }
  return cachedPracticals;
}

export async function listPracticals(
  courseId: string,
  dbOverride?: Db,
): Promise<PracticalTask[]> {
  const key = typeof courseId === 'string' ? courseId.trim() : '';
  if (!key) return [];
  const all = loadPracticals();
  if (all.some((item) => item.moduleSlug === key)) {
    return all.filter((item) => item.moduleSlug === key).map((item) => structuredClone(item));
  }
  const db = dbOverride ?? (await getDb());
  const [courseRow] = await db
    .select({ slug: courses.slug })
    .from(courses)
    .where(or(eq(courses.id, key), eq(courses.slug, key)))
    .limit(1);
  if (!courseRow) return [];
  return all
    .filter((item) => item.moduleSlug === courseRow.slug)
    .map((item) => structuredClone(item));
}

async function loadPublishedQuizCounts(
  db: Db,
  lessonIds: readonly string[],
): Promise<Map<string, number>> {
  const result = new Map<string, number>();
  if (lessonIds.length === 0) return result;
  const rows = await db
    .select({
      lessonId: lessonContents.lessonId,
      locale: lessonContents.locale,
      version: lessonContents.version,
      content: lessonContents.content,
    })
    .from(lessonContents)
    .where(
      and(
        eq(lessonContents.status, 'published'),
        inArray(lessonContents.lessonId, [...lessonIds]),
      ),
    )
    .orderBy(desc(lessonContents.version));
  const chosen = new Map<string, { locale: LocaleCode; content: Record<string, unknown> }>();
  for (const row of rows) {
    const existing = chosen.get(row.lessonId);
    if (!existing) {
      chosen.set(row.lessonId, { locale: row.locale, content: row.content });
    } else if (existing.locale !== 'en' && row.locale === 'en') {
      chosen.set(row.lessonId, { locale: row.locale, content: row.content });
    }
  }
  for (const [lessonId, entry] of chosen) {
    const quiz = entry.content.quiz;
    result.set(lessonId, Array.isArray(quiz) ? quiz.length : 0);
  }
  return result;
}

type CourseTestStats = {
  passed: boolean;
  bestScore: number | null;
  attempts: number;
};

async function loadCourseTestStats(
  db: Db,
  userId: string | undefined,
  courseIds: readonly string[],
): Promise<Map<string, CourseTestStats>> {
  const stats = new Map<string, CourseTestStats>();
  if (!userId || courseIds.length === 0) return stats;
  const rows = await db
    .select({
      courseId: courseTests.courseId,
      score: courseTests.score,
      passed: courseTests.passed,
      submittedAt: courseTests.submittedAt,
    })
    .from(courseTests)
    .where(
      and(
        eq(courseTests.userId, userId),
        inArray(courseTests.courseId, [...courseIds]),
      ),
    );
  for (const row of rows) {
    if (row.submittedAt === null) continue;
    const existing = stats.get(row.courseId) ?? {
      passed: false,
      bestScore: null,
      attempts: 0,
    };
    existing.attempts += 1;
    existing.passed = existing.passed || row.passed === true;
    if (row.score !== null) {
      existing.bestScore =
        existing.bestScore === null
          ? row.score
          : Math.max(existing.bestScore, row.score);
    }
    stats.set(row.courseId, existing);
  }
  return stats;
}

async function recordCourseFinishedOnce(
  tx: Db,
  userId: string,
  courseId: string,
  courseSlug: string,
  now: Date,
): Promise<void> {
  const target = `course:${courseId}`;
  const id = crypto.randomUUID();
  const data = JSON.stringify({ courseId, courseSlug });
  await tx.execute(sql`
    INSERT INTO audit_log (id, actor_id, action, target, data, created_at)
    SELECT ${id}, ${userId}, 'course_finished', ${target}, ${data}::jsonb, ${now}
    WHERE NOT EXISTS (
      SELECT 1 FROM audit_log
      WHERE actor_id = ${userId}
        AND action = 'course_finished'
        AND target = ${target}
    )
  `);
}

async function maybeRecordCourseFinished(
  tx: Db,
  userId: string,
  courseId: string,
  now: Date = new Date(),
): Promise<void> {
  const [courseRow] = await tx
    .select({ id: courses.id, slug: courses.slug })
    .from(courses)
    .where(eq(courses.id, courseId))
    .limit(1);
  if (!courseRow) return;
  const moduleLessons = await tx
    .select({ id: lessons.id })
    .from(lessons)
    .where(eq(lessons.courseId, courseId));
  if (moduleLessons.length === 0) return;
  const progressRows = await tx
    .select({
      lessonId: lessonProgress.lessonId,
      status: lessonProgress.status,
    })
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, userId));
  const completed = new Set(
    progressRows
      .filter((row) => row.status === 'completed')
      .map((row) => row.lessonId),
  );
  if (!moduleLessons.every((lesson) => completed.has(lesson.id))) return;
  const passedTests = await tx
    .select({ id: courseTests.id })
    .from(courseTests)
    .where(
      and(
        eq(courseTests.userId, userId),
        eq(courseTests.courseId, courseId),
        eq(courseTests.passed, true),
      ),
    )
    .limit(1);
  if (passedTests.length === 0) return;
  await recordCourseFinishedOnce(tx, userId, courseId, courseRow.slug, now);
}

function summarizePreviousLevelModules(
  previousModules: readonly CourseModuleCardData[],
): LocalizedText | null {
  if (previousModules.length === 0) {
    return null;
  }

  const enParts = previousModules.map((mod) =>
    mod.summary.en.trim().replace(/\.+$/, ''),
  );
  const arParts = previousModules.map((mod) =>
    mod.summary.ar.trim().replace(/[.،؛]+$/, ''),
  );

  return {
    en: enParts.join('; '),
    ar: arParts.join('؛ '),
  };
}

type UserLessonStats = {
  progressByLessonId: Map<
    string,
    {
      status: LessonProgressStatus;
      reachedBlocks: number[];
      completedAt: Date | null;
    }
  >;
  quizStatsByLessonId: Map<
    string,
    {
      attemptsCount: number;
      bestScore: number | null;
      passed: boolean;
    }
  >;
};

async function loadUserStatsForLessons(
  db: Db,
  userId: string | undefined,
  lessonIds: readonly string[],
): Promise<UserLessonStats> {
  const progressByLessonId: UserLessonStats['progressByLessonId'] = new Map();
  const quizStatsByLessonId: UserLessonStats['quizStatsByLessonId'] = new Map();

  if (!userId || lessonIds.length === 0) {
    return { progressByLessonId, quizStatsByLessonId };
  }

  const [progressRows, attemptRows] = await Promise.all([
    db
      .select({
        lessonId: lessonProgress.lessonId,
        status: lessonProgress.status,
        reachedBlocks: lessonProgress.reachedBlocks,
        completedAt: lessonProgress.completedAt,
      })
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, userId),
          inArray(lessonProgress.lessonId, [...lessonIds]),
        ),
      ),
    db
      .select({
        lessonId: quizAttempts.lessonId,
        score: quizAttempts.score,
        passed: quizAttempts.passed,
      })
      .from(quizAttempts)
      .where(
        and(
          eq(quizAttempts.userId, userId),
          inArray(quizAttempts.lessonId, [...lessonIds]),
        ),
      ),
  ]);

  for (const row of progressRows) {
    progressByLessonId.set(row.lessonId, {
      status: row.status,
      reachedBlocks: parseReachedBlocks(row.reachedBlocks),
      completedAt: row.completedAt,
    });
  }

  for (const attempt of attemptRows) {
    const existing = quizStatsByLessonId.get(attempt.lessonId);
    if (!existing) {
      quizStatsByLessonId.set(attempt.lessonId, {
        attemptsCount: 1,
        bestScore: attempt.score,
        passed: attempt.passed,
      });
    } else {
      existing.attemptsCount += 1;
      existing.bestScore =
        existing.bestScore === null
          ? attempt.score
          : Math.max(existing.bestScore, attempt.score);
      existing.passed = existing.passed || attempt.passed;
    }
  }

  return { progressByLessonId, quizStatsByLessonId };
}

async function getPublishedLessonIdSet(
  db: Db,
  lessonIds: readonly string[],
): Promise<Set<string>> {
  if (lessonIds.length === 0) {
    return new Set();
  }

  const rows = await db
    .select({ lessonId: lessonContents.lessonId })
    .from(lessonContents)
    .where(
      and(
        eq(lessonContents.status, 'published'),
        inArray(lessonContents.lessonId, [...lessonIds]),
      ),
    );

  return new Set(rows.map((row) => row.lessonId));
}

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

export async function getFieldMap(
  categorySlug: string,
  userId: string,
  dbOverride?: Db,
): Promise<FieldMapData | null> {
  const db = dbOverride ?? (await getDb());

  const [categoryRow] = await db
    .select({
      slug: categories.slug,
      icon: categories.icon,
      name: categories.name,
      description: categories.description,
    })
    .from(categories)
    .where(and(eq(categories.slug, categorySlug), eq(categories.active, true)))
    .limit(1);

  if (!categoryRow) {
    return null;
  }

  const modules = await listCourses(categorySlug, userId, db);
  if (modules.length === 0) {
    return null;
  }

  const modulesByLevel = new Map<AcademyLevelNumber, CourseModuleCardData[]>();
  for (const mod of modules) {
    const bucket = modulesByLevel.get(mod.level) ?? [];
    bucket.push(mod);
    modulesByLevel.set(mod.level, bucket);
  }

  const levelNumbers: AcademyLevelNumber[] = [1, 2, 3, 4];
  const levels: FieldMapLevel[] = [];

  for (const levelNum of levelNumbers) {
    const levelModules = modulesByLevel.get(levelNum) ?? [];
    if (levelModules.length === 0) {
      continue;
    }

    const previousModules =
      levelNum > 1
        ? (modulesByLevel.get(toAcademyLevel(levelNum - 1)) ?? [])
        : [];

    levels.push({
      level: levelNum,
      assumedSummary:
        levelNum > 1 ? summarizePreviousLevelModules(previousModules) : null,
      totalLessons: levelModules.reduce((sum, m) => sum + m.totalLessons, 0),
      writtenLessons: levelModules.reduce(
        (sum, m) => sum + m.writtenLessons,
        0,
      ),
      finishedLessons: levelModules.reduce(
        (sum, m) => sum + m.finishedLessons,
        0,
      ),
      modules: levelModules,
    });
  }

  const levelOneModules = modulesByLevel.get(1) ?? [];
  const levelOneWritten = levelOneModules.flatMap((m) =>
    m.lessons.filter((lesson) => lesson.hasContent),
  );
  const firstUnfinishedLevelOne = levelOneWritten.find(
    (lesson) => !lesson.finished,
  );
  const startHereSlug =
    firstUnfinishedLevelOne?.slug ?? levelOneWritten[0]?.slug ?? null;

  return {
    category: categoryRow,
    startHereSlug,
    totalLessons: levels.reduce((sum, lvl) => sum + lvl.totalLessons, 0),
    writtenLessons: levels.reduce((sum, lvl) => sum + lvl.writtenLessons, 0),
    finishedLessons: levels.reduce((sum, lvl) => sum + lvl.finishedLessons, 0),
    levels,
  };
}

export async function getCourseBySlug(
  slug: string,
  userId: string,
  dbOverride?: Db,
): Promise<CourseDetailData | null> {
  const db = dbOverride ?? (await getDb());

  const [courseRow] = await db
    .select()
    .from(courses)
    .where(eq(courses.slug, slug))
    .limit(1);

  if (!courseRow) {
    return null;
  }

  const [categoryRow] = await db
    .select({
      slug: categories.slug,
      icon: categories.icon,
      name: categories.name,
      description: categories.description,
    })
    .from(categories)
    .where(eq(categories.slug, courseRow.categorySlug))
    .limit(1);

  if (!categoryRow) {
    return null;
  }

  const categoryCourses = await listCourses(courseRow.categorySlug, userId, db);
  const found = categoryCourses.find((course) => course.slug === slug);
  if (!found) {
    return null;
  }
  const previousModules = categoryCourses.filter(
    (course) => course.level === found.level - 1,
  );
  const assumedSummary =
    found.level > 1 ? summarizePreviousLevelModules(previousModules) : null;
  const objectiveMap = new Map<string, LocalizedText>();
  for (const lesson of found.lessons) {
    for (const objective of lesson.objectives) {
      const key = `${objective.en}::${objective.ar}`;
      if (!objectiveMap.has(key)) objectiveMap.set(key, objective);
    }
  }

  return {
    course: found,
    category: categoryRow,
    assumedSummary,
    objectives: Array.from(objectiveMap.values()),
    practicals: await listPracticals(courseRow.slug, db),
  };
}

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

export type RecommendedUserInput = {
  id: string;
  profile: {
    interests: string[];
  };
};

export async function listRecommendedLessons(
  user: RecommendedUserInput,
  limit = 6,
  dbOverride?: Db,
): Promise<RecommendedLessonItem[]> {
  const db = dbOverride ?? (await getDb());

  const [categoryRows, courseRows, lessonRows, projectRows] = await Promise.all([
    db
      .select({
        slug: categories.slug,
        name: categories.name,
        sort: categories.sort,
      })
      .from(categories)
      .where(and(isNull(categories.parentSlug), eq(categories.active, true)))
      .orderBy(asc(categories.sort), asc(categories.slug)),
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
      .orderBy(asc(courses.level), asc(courses.sort), asc(courses.slug)),
    db
      .select({
        id: lessons.id,
        courseId: lessons.courseId,
        slug: lessons.slug,
        sort: lessons.sort,
        title: lessons.title,
        minutes: lessons.minutes,
        requires: lessons.requires,
      })
      .from(lessons)
      .orderBy(asc(lessons.sort), asc(lessons.slug)),
    db
      .select({
        id: projects.id,
        title: projects.title,
        goal: projects.goal,
        categorySlug: projects.categorySlug,
        status: projects.status,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .where(eq(projects.userId, user.id))
      .orderBy(desc(projects.updatedAt)),
  ]);

  const lessonIds = lessonRows.map((row) => row.id);
  const [publishedIds, userStats] = await Promise.all([
    getPublishedLessonIdSet(db, lessonIds),
    loadUserStatsForLessons(db, user.id, lessonIds),
  ]);

  const categoryBySlug = new Map(categoryRows.map((c) => [c.slug, c]));
  const lessonsByCourseId = new Map<string, typeof lessonRows>();
  const finishedLessonSlugs = new Set<string>();
  for (const lesson of lessonRows) {
    const progress = userStats.progressByLessonId.get(lesson.id);
    if (progress?.status === 'completed') {
      finishedLessonSlugs.add(lesson.slug);
    }
    if (!publishedIds.has(lesson.id)) {
      continue;
    }
    const list = lessonsByCourseId.get(lesson.courseId) ?? [];
    list.push(lesson);
    lessonsByCourseId.set(lesson.courseId, list);
  }

  const coursesByCategory = new Map<string, typeof courseRows>();
  for (const course of courseRows) {
    const list = coursesByCategory.get(course.categorySlug) ?? [];
    list.push(course);
    coursesByCategory.set(course.categorySlug, list);
  }

  type ProjectInfo = { id: string; title: string; categorySlug: string };
  const projectByCategory = new Map<string, ProjectInfo>();
  for (const project of projectRows) {
    if (!project.categorySlug) continue;
    if (project.status === 'completed' || project.status === 'abandoned') {
      continue;
    }
    if (projectByCategory.has(project.categorySlug)) continue;
    const title = project.title.trim() || (project.goal ?? '').trim();
    projectByCategory.set(project.categorySlug, {
      id: project.id,
      title: title || project.categorySlug,
      categorySlug: project.categorySlug,
    });
  }

  const userInterests = Array.isArray(user.profile.interests)
    ? user.profile.interests
    : [];
  const interestSet = new Set(userInterests);

  const orderedCategorySlugs: string[] = [];
  for (const project of projectByCategory.values()) {
    if (
      coursesByCategory.has(project.categorySlug) &&
      !orderedCategorySlugs.includes(project.categorySlug)
    ) {
      orderedCategorySlugs.push(project.categorySlug);
    }
  }
  for (const slug of userInterests) {
    if (coursesByCategory.has(slug) && !orderedCategorySlugs.includes(slug)) {
      orderedCategorySlugs.push(slug);
    }
  }
  for (const cat of categoryRows) {
    if (
      coursesByCategory.has(cat.slug) &&
      !orderedCategorySlugs.includes(cat.slug)
    ) {
      orderedCategorySlugs.push(cat.slug);
    }
  }

  const lessonIsEligible = (lesson: (typeof lessonRows)[number]): boolean => {
    const progress = userStats.progressByLessonId.get(lesson.id);
    if (progress?.status === 'completed') return false;
    const requires = Array.isArray(lesson.requires) ? lesson.requires : [];
    return requires.every((slug) => finishedLessonSlugs.has(slug));
  };

  const buildItem = (
    categorySlug: string,
    course: (typeof courseRows)[number],
    lesson: (typeof lessonRows)[number],
  ): RecommendedLessonItem => {
    const catInfo = categoryBySlug.get(categorySlug);
    const project = projectByCategory.get(categorySlug) ?? null;
    const reason: RecommendedLessonItem['recommendationReason'] = project
      ? 'project'
      : interestSet.has(categorySlug)
        ? 'interest'
        : 'next';
    return {
      slug: lesson.slug,
      title: lesson.title,
      minutes: lesson.minutes ?? null,
      level: toAcademyLevel(course.level),
      courseSlug: course.slug,
      courseTitle: course.title,
      categorySlug,
      categoryName: catInfo?.name ?? { en: categorySlug, ar: categorySlug },
      inUserInterests: interestSet.has(categorySlug),
      recommendationReason: reason,
      projectId: reason === 'project' ? project?.id ?? null : null,
      projectTitle: reason === 'project' ? project?.title ?? null : null,
      projectCategorySlug: reason === 'project' ? categorySlug : null,
    };
  };

  const recommendations: RecommendedLessonItem[] = [];
  const seenLessonSlugs = new Set<string>();

  // Pass 1: pick the next eligible unfinished lesson from each category.
  for (const categorySlug of orderedCategorySlugs) {
    if (recommendations.length >= limit) break;
    const catCourses = coursesByCategory.get(categorySlug) ?? [];
    let picked: RecommendedLessonItem | null = null;
    for (const course of catCourses) {
      const writtenLessons = lessonsByCourseId.get(course.id) ?? [];
      for (const lesson of writtenLessons) {
        if (seenLessonSlugs.has(lesson.slug) || !lessonIsEligible(lesson)) {
          continue;
        }
        picked = buildItem(categorySlug, course, lesson);
        break;
      }
      if (picked) break;
    }
    if (picked) {
      seenLessonSlugs.add(picked.slug);
      recommendations.push(picked);
    }
  }

  // Pass 2: fill remaining slots with further eligible lessons in priority order.
  if (recommendations.length < limit) {
    for (const categorySlug of orderedCategorySlugs) {
      if (recommendations.length >= limit) break;
      const catCourses = coursesByCategory.get(categorySlug) ?? [];
      for (const course of catCourses) {
        const writtenLessons = lessonsByCourseId.get(course.id) ?? [];
        for (const lesson of writtenLessons) {
          if (recommendations.length >= limit) break;
          if (seenLessonSlugs.has(lesson.slug) || !lessonIsEligible(lesson)) {
            continue;
          }
          seenLessonSlugs.add(lesson.slug);
          recommendations.push(buildItem(categorySlug, course, lesson));
        }
      }
    }
  }

  return recommendations;
}

export async function updateLessonProgress(
  userId: string,
  lessonId: string,
  input: UpdateProgressInput,
  dbOverride?: Db,
): Promise<LessonProgressView> {
  const db = dbOverride ?? (await getDb());

  const [lessonRow] = await db
    .select({ id: lessons.id, courseId: lessons.courseId })
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!lessonRow) {
    throw new AppError('not_found', 404);
  }

  const contentMatch = await findPublishedLessonContent(db, lessonId, 'en');
  if (!contentMatch) {
    throw new AppError('not_found', 404);
  }

  const maxBlockIndex = Math.max(0, contentMatch.content.blocks.length - 1);

  if (input.markFinished && contentMatch.content.quiz.length > 0) {
    const passedAttempts = await db
      .select({ id: quizAttempts.id })
      .from(quizAttempts)
      .where(
        and(
          eq(quizAttempts.userId, userId),
          eq(quizAttempts.lessonId, lessonId),
          eq(quizAttempts.passed, true),
        ),
      )
      .limit(1);

    if (passedAttempts.length === 0) {
      throw new AppError('bad_request', 400, {
        reason: 'quiz_required',
      });
    }
  }

  const incomingSet = new Set<number>();

  if (input.blockIndex !== undefined && input.blockIndex <= maxBlockIndex) {
    incomingSet.add(input.blockIndex);
  }
  if (input.reachedBlocks) {
    for (const idx of input.reachedBlocks) {
      if (idx >= 0 && idx <= maxBlockIndex) {
        incomingSet.add(idx);
      }
    }
  }

  const incomingBlocks = Array.from(incomingSet).sort((a, b) => a - b);
  const now = new Date();
  const incomingStatus: LessonProgressStatus = input.markFinished
    ? 'completed'
    : 'in_progress';
  const incomingCompletedAt = input.markFinished ? now : null;

  const saved = await db.transaction(async (tx) => {
    const [savedRow] = await tx
      .insert(lessonProgress)
      .values({
        id: crypto.randomUUID(),
        userId,
        lessonId,
        status: incomingStatus,
        reachedBlocks: incomingBlocks,
        completedAt: incomingCompletedAt,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonId],
        set: {
          status: sql`CASE WHEN ${lessonProgress.status} = 'completed' OR excluded.status = 'completed' THEN 'completed' ELSE 'in_progress' END`,
          reachedBlocks: sql`(
            SELECT COALESCE(
              jsonb_agg(DISTINCT t.elem::integer ORDER BY t.elem::integer),
              '[]'::jsonb
            )
            FROM jsonb_array_elements_text(
              COALESCE(${lessonProgress.reachedBlocks}, '[]'::jsonb) ||
              COALESCE(excluded.reached_blocks, '[]'::jsonb)
            ) AS t(elem)
          )`,
          completedAt: sql`COALESCE(${lessonProgress.completedAt}, excluded.completed_at)`,
          updatedAt: now,
        },
      })
      .returning({
        status: lessonProgress.status,
        reachedBlocks: lessonProgress.reachedBlocks,
        completedAt: lessonProgress.completedAt,
      });
    if (savedRow?.status === 'completed') {
      await maybeRecordCourseFinished(tx, userId, lessonRow.courseId, now);
    }
    return savedRow;
  });

  if (!saved) {
    throw new AppError('internal', 500);
  }

  return {
    lessonId,
    status: saved.status,
    finished: saved.status === 'completed',
    reachedBlocks: parseReachedBlocks(saved.reachedBlocks),
    completedAt: saved.completedAt ? saved.completedAt.toISOString() : null,
  };
}

export async function getLessonQuizPrompt(
  userId: string,
  lessonId: string,
  locale: LocaleCode,
  dbOverride?: Db,
): Promise<{
  lessonId: string;
  seed: string;
  questions: QuizQuestionPublic[];
  attemptsCount: number;
  bestScore: number | null;
  passed: boolean;
}> {
  const db = dbOverride ?? (await getDb());

  const [lessonRow] = await db
    .select({ id: lessons.id })
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!lessonRow) {
    throw new AppError('not_found', 404);
  }

  const contentMatch = await findPublishedLessonContent(db, lessonId, locale);
  if (!contentMatch) {
    throw new AppError('not_found', 404);
  }

  const attempts = await db
    .select({
      score: quizAttempts.score,
      passed: quizAttempts.passed,
    })
    .from(quizAttempts)
    .where(
      and(
        eq(quizAttempts.userId, userId),
        eq(quizAttempts.lessonId, lessonId),
      ),
    );

  const attemptsCount = attempts.length;
  const bestScore =
    attemptsCount > 0 ? Math.max(...attempts.map((a) => a.score)) : null;
  const passed = attempts.some((a) => a.passed);
  const seed = createQuizSeed(userId, lessonId, attemptsCount + 1);
  const questions = preparePublicQuiz(contentMatch.content.quiz, seed);

  return {
    lessonId,
    seed,
    questions,
    attemptsCount,
    bestScore,
    passed,
  };
}

export async function submitLessonQuiz(
  userId: string,
  lessonId: string,
  input: SubmitQuizInput,
  fallbackLocale: LocaleCode = 'en',
  dbOverride?: Db,
): Promise<QuizSubmissionResult> {
  const db = dbOverride ?? (await getDb());

  const [lessonRow] = await db
    .select({ id: lessons.id, courseId: lessons.courseId })
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!lessonRow) {
    throw new AppError('not_found', 404);
  }

  const targetLocale = input.locale ?? fallbackLocale;
  const contentMatch = await findPublishedLessonContent(
    db,
    lessonId,
    targetLocale,
  );
  if (!contentMatch) {
    throw new AppError('not_found', 404);
  }

  const now = new Date();
  const attemptId = crypto.randomUUID();

  const txOutcome = await db.transaction(async (tx) => {
    const existingAttempts = await tx
      .select({
        score: quizAttempts.score,
        passed: quizAttempts.passed,
      })
      .from(quizAttempts)
      .where(
        and(
          eq(quizAttempts.userId, userId),
          eq(quizAttempts.lessonId, lessonId),
        ),
      );

    const expectedSeed = createQuizSeed(
      userId,
      lessonId,
      existingAttempts.length + 1,
    );
    if (input.seed !== expectedSeed) {
      throw new AppError('bad_request', 400, {
        reason: 'invalid_quiz_seed',
      });
    }

    const graded = gradeQuiz(
      contentMatch.content.quiz,
      expectedSeed,
      input.answers,
    );

    await tx.insert(quizAttempts).values({
      id: attemptId,
      userId,
      lessonId,
      score: graded.score,
      passed: graded.passed,
      answers: {
        seed: expectedSeed,
        displayAnswers: input.answers,
        originalAnswers: graded.mappedOriginalAnswers,
        correctCount: graded.correctCount,
        totalCount: graded.totalCount,
      },
      createdAt: now,
    });

    const attemptsCount = existingAttempts.length + 1;
    const bestScore = Math.max(
      graded.score,
      ...existingAttempts.map((a) => a.score),
    );
    const anyPassed =
      graded.passed || existingAttempts.some((a) => a.passed);

    const incomingStatus: LessonProgressStatus = anyPassed
      ? 'completed'
      : 'in_progress';
    const incomingCompletedAt = anyPassed ? now : null;

    const [savedProgress] = await tx
      .insert(lessonProgress)
      .values({
        id: crypto.randomUUID(),
        userId,
        lessonId,
        status: incomingStatus,
        reachedBlocks: [],
        completedAt: incomingCompletedAt,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [lessonProgress.userId, lessonProgress.lessonId],
        set: {
          status: sql`CASE WHEN ${lessonProgress.status} = 'completed' OR excluded.status = 'completed' THEN 'completed' ELSE 'in_progress' END`,
          completedAt: sql`COALESCE(${lessonProgress.completedAt}, excluded.completed_at)`,
          updatedAt: now,
        },
      })
      .returning({ status: lessonProgress.status });

    if (savedProgress?.status === 'completed' || anyPassed) {
      await maybeRecordCourseFinished(tx, userId, lessonRow.courseId, now);
    }

    return {
      graded,
      expectedSeed,
      attemptsCount,
      bestScore,
      finished: savedProgress?.status === 'completed' || anyPassed,
    };
  });

  const nextSeed = createQuizSeed(
    userId,
    lessonId,
    txOutcome.attemptsCount + 1,
  );
  const nextQuestions = preparePublicQuiz(contentMatch.content.quiz, nextSeed);

  return {
    attemptId,
    seed: txOutcome.expectedSeed,
    score: txOutcome.graded.score,
    passed: txOutcome.graded.passed,
    bestScore: txOutcome.bestScore,
    attemptsCount: txOutcome.attemptsCount,
    finished: txOutcome.finished,
    correctCount: txOutcome.graded.correctCount,
    totalCount: txOutcome.graded.totalCount,
    results: txOutcome.graded.results,
    nextAttempt: {
      seed: nextSeed,
      questions: nextQuestions,
    },
  };
}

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

async function resolveCourseRow(
  db: Db,
  idOrSlug: string,
): Promise<typeof courses.$inferSelect | null> {
  const key = typeof idOrSlug === 'string' ? idOrSlug.trim() : '';
  if (!key) return null;
  const [row] = await db
    .select()
    .from(courses)
    .where(or(eq(courses.id, key), eq(courses.slug, key)))
    .limit(1);
  return row ?? null;
}

type StoredModuleQuestion = {
  ref: string;
  lessonId: string;
  questionId: string;
  optionOrder: number[];
};

function parseStoredQuestionRefs(
  raw: Record<string, unknown>,
): { seed: string; questions: StoredModuleQuestion[] } | null {
  const seed = typeof raw.seed === 'string' ? raw.seed : null;
  const questions = raw.questions;
  if (!seed || !Array.isArray(questions)) return null;
  const parsed: StoredModuleQuestion[] = [];
  for (const entry of questions) {
    if (typeof entry !== 'object' || entry === null) return null;
    const record = entry as Record<string, unknown>;
    if (
      typeof record.ref !== 'string' ||
      typeof record.lessonId !== 'string' ||
      typeof record.questionId !== 'string' ||
      !Array.isArray(record.optionOrder) ||
      !record.optionOrder.every(
        (value): value is number =>
          typeof value === 'number' && Number.isInteger(value) && value >= 0,
      )
    ) {
      return null;
    }
    parsed.push({
      ref: record.ref,
      lessonId: record.lessonId,
      questionId: record.questionId,
      optionOrder: record.optionOrder,
    });
  }
  return { seed, questions: parsed };
}

export async function getModuleTest(
  userId: string,
  courseIdOrSlug: string,
  locale: LocaleCode,
  dbOverride?: Db,
): Promise<ModuleTestResponse> {
  const db = dbOverride ?? (await getDb());
  const courseRow = await resolveCourseRow(db, courseIdOrSlug);
  if (!courseRow) {
    throw new AppError('not_found', 404);
  }
  const moduleLessons = await db
    .select({ id: lessons.id, slug: lessons.slug })
    .from(lessons)
    .where(eq(lessons.courseId, courseRow.id))
    .orderBy(asc(lessons.sort), asc(lessons.slug));

  const sources: Array<{
    lessonId: string;
    lessonSlug: string;
    question: QuizQuestion;
  }> = [];
  const counts: number[] = [];
  const questionById = new Map<string, QuizQuestion>();
  for (const lesson of moduleLessons) {
    const contentMatch = await findPublishedLessonContent(db, lesson.id, locale);
    const quiz = contentMatch?.content.quiz ?? [];
    counts.push(quiz.length);
    for (const question of quiz) {
      sources.push({
        lessonId: lesson.id,
        lessonSlug: lesson.slug,
        question,
      });
      questionById.set(`${lesson.id}:${question.id}`, question);
    }
  }
  const availability = moduleTestAvailability(counts);
  if (!availability.available) {
    throw new AppError('bad_request', 400, {
      reason: 'not_enough_questions',
      totalQuestions: availability.totalQuestions,
      eligibleQuestions: availability.eligibleQuestions,
      required: 8,
    });
  }

  const existingTests = await db
    .select({ id: courseTests.id })
    .from(courseTests)
    .where(
      and(
        eq(courseTests.userId, userId),
        eq(courseTests.courseId, courseRow.id),
      ),
    );
  const seed = createQuizSeed(userId, courseRow.id, existingTests.length + 1);
  const refs: ModuleTestQuestionRefs = selectModuleTestQuestions(sources, seed);
  const questions: ModuleTestQuestionPublic[] = [];
  for (const served of refs.questions) {
    const question = questionById.get(served.ref);
    if (!question) continue;
    const options = served.optionOrder.map(
      (originalIndex) => question.options[originalIndex] ?? '',
    );
    questions.push({
      id: served.ref,
      lessonId: served.lessonId,
      question: question.question,
      options,
    });
  }
  if (questions.length < 8) {
    throw new AppError('bad_request', 400, {
      reason: 'not_enough_questions',
      totalQuestions: availability.totalQuestions,
      eligibleQuestions: questions.length,
      required: 8,
    });
  }

  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(courseTests).values({
    id,
    userId,
    courseId: courseRow.id,
    locale,
    questionRefs: refs as unknown as Record<string, unknown>,
    score: null,
    passed: null,
    createdAt: now,
    submittedAt: null,
  });
  return { testId: id, questions };
}

export async function submitModuleTest(
  userId: string,
  courseIdOrSlug: string,
  input: ModuleTestSubmitInput,
  dbOverride?: Db,
): Promise<ModuleTestResult> {
  const db = dbOverride ?? (await getDb());
  const courseRow = await resolveCourseRow(db, courseIdOrSlug);
  if (!courseRow) {
    throw new AppError('not_found', 404);
  }
  const [testRow] = await db
    .select()
    .from(courseTests)
    .where(
      and(
        eq(courseTests.id, input.testId),
        eq(courseTests.userId, userId),
        eq(courseTests.courseId, courseRow.id),
      ),
    )
    .limit(1);
  if (!testRow) {
    throw new AppError('not_found', 404);
  }
  if (testRow.submittedAt !== null) {
    throw new AppError('conflict', 409, { reason: 'test_already_submitted' });
  }
  const stored = parseStoredQuestionRefs(testRow.questionRefs);
  if (!stored || stored.questions.length === 0) {
    throw new AppError('internal', 500, { reason: 'invalid_test_questions' });
  }

  const gradingQuestions: ModuleTestGradingQuestion[] = [];
  for (const served of stored.questions) {
    const contentMatch = await findPublishedLessonContent(
      db,
      served.lessonId,
      testRow.locale,
    );
    if (!contentMatch) {
      throw new AppError('conflict', 409, { reason: 'lesson_content_changed' });
    }
    const question = contentMatch.content.quiz.find(
      (item) => item.id === served.questionId,
    );
    if (!question) {
      throw new AppError('conflict', 409, { reason: 'lesson_content_changed' });
    }
    gradingQuestions.push({
      ref: served.ref,
      lessonId: served.lessonId,
      question,
      optionOrder: served.optionOrder,
    });
  }

  let graded;
  try {
    graded = gradeModuleTest(gradingQuestions, input.answers);
  } catch {
    throw new AppError('bad_request', 400, { reason: 'invalid_answers' });
  }

  const now = new Date();
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(courseTests)
      .set({
        score: graded.score,
        passed: graded.passed,
        submittedAt: now,
      })
      .where(
        and(
          eq(courseTests.id, testRow.id),
          eq(courseTests.userId, userId),
          isNull(courseTests.submittedAt),
        ),
      )
      .returning({ id: courseTests.id });
    if (!row) {
      throw new AppError('conflict', 409, { reason: 'test_already_submitted' });
    }
    if (graded.passed) {
      await maybeRecordCourseFinished(tx, userId, courseRow.id, now);
    }
    return row;
  });

  return {
    testId: updated.id,
    score: graded.score,
    passed: graded.passed,
    correctCount: graded.correctCount,
    totalCount: graded.totalCount,
    results: graded.results.map((result) => ({
      questionId: result.questionId,
      lessonId: result.lessonId,
      selectedDisplayIndex: result.selectedDisplayIndex,
      correctDisplayIndex: result.correctDisplayIndex,
      correctAnswerText: result.correctAnswerText,
      correct: result.correct,
      explanation: result.explanation,
    })),
  };
}

export async function approveLesson(
  reviewerId: string,
  contentId: string,
  dbOverride?: Db,
): Promise<typeof lessonContents.$inferSelect> {
  const db = dbOverride ?? (await getDb());
  const [profile] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, reviewerId))
    .limit(1);
  if (!profile || !['reviewer', 'admin'].includes(profile.role)) {
    throw new AppError('forbidden', 403, { reason: 'reviewer_required' });
  }
  const [contentRow] = await db
    .select({ id: lessonContents.id })
    .from(lessonContents)
    .where(eq(lessonContents.id, contentId))
    .limit(1);
  if (!contentRow) {
    throw new AppError('not_found', 404);
  }
  const [updated] = await db
    .update(lessonContents)
    .set({
      trust: 'expert',
      reviewedBy: reviewerId,
      updatedAt: new Date(),
    })
    .where(eq(lessonContents.id, contentId))
    .returning();
  if (!updated) {
    throw new AppError('internal', 500);
  }
  return updated;
}

export async function reportLesson(
  userId: string,
  lessonIdOrSlug: string,
  input: LessonReportInput,
  dbOverride?: Db,
): Promise<{
  id: string;
  reporterId: string;
  targetType: 'lesson';
  targetId: string;
  reason: string;
  details: string | null;
  status: 'open';
  createdAt: string;
}> {
  const db = dbOverride ?? (await getDb());
  const key = typeof lessonIdOrSlug === 'string' ? lessonIdOrSlug.trim() : '';
  if (!key) throw new AppError('not_found', 404);
  const [lessonRow] = await db
    .select({ id: lessons.id, slug: lessons.slug })
    .from(lessons)
    .where(or(eq(lessons.id, key), eq(lessons.slug, key)))
    .limit(1);
  if (!lessonRow) {
    throw new AppError('not_found', 404);
  }
  const reasonRaw =
    typeof input.reason === 'string' && input.reason.trim().length > 0
      ? input.reason.trim().slice(0, 200)
      : 'other';
  const detailsRaw =
    typeof input.details === 'string'
      ? input.details
      : typeof input.note === 'string'
        ? input.note
        : null;
  const details =
    detailsRaw && detailsRaw.trim().length > 0
      ? detailsRaw.trim().slice(0, 2000)
      : null;
  const now = new Date();
  const id = crypto.randomUUID();
  const [inserted] = await db
    .insert(reports)
    .values({
      id,
      reporterId: userId,
      targetType: 'lesson',
      targetId: lessonRow.id,
      reason: reasonRaw,
      details,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!inserted) throw new AppError('internal', 500);
  return {
    id: inserted.id,
    reporterId: inserted.reporterId,
    targetType: 'lesson',
    targetId: inserted.targetId,
    reason: inserted.reason,
    details: inserted.details,
    status: 'open',
    createdAt: inserted.createdAt.toISOString(),
  };
}
