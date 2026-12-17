import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, inArray, isNull, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  categories,
  courses,
  lessonContents,
  lessonProgress,
  lessons,
  quizAttempts,
  type LessonProgressStatus,
  type LocaleCode,
  type LocalizedText,
  type TrustLevel,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import {
  createQuizSeed,
  gradeQuiz,
  preparePublicQuiz,
  stripLessonQuizSecrets,
} from './quiz';
import {
  lessonContentSchema,
  localizedTextSchema,
  type AcademyCategorySummary,
  type AcademyLevelNumber,
  type AcademyProgressSummary,
  type CourseDetailData,
  type CourseLessonListItem,
  type CourseModuleCardData,
  type FieldMapData,
  type FieldMapLevel,
  type LessonContent,
  type LessonNavItem,
  type LessonProgressView,
  type LessonViewData,
  type PrerequisiteLessonItem,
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
  const [publishedIds, userStats] = await Promise.all([
    getPublishedLessonIdSet(db, lessonIds),
    loadUserStatsForLessons(db, userId, lessonIds),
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

  return {
    course: found,
    category: categoryRow,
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

  const [categoryRows, courseRows, lessonRows] = await Promise.all([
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
      })
      .from(lessons)
      .orderBy(asc(lessons.sort), asc(lessons.slug)),
  ]);

  const lessonIds = lessonRows.map((row) => row.id);
  const [publishedIds, userStats] = await Promise.all([
    getPublishedLessonIdSet(db, lessonIds),
    loadUserStatsForLessons(db, user.id, lessonIds),
  ]);

  const categoryBySlug = new Map(categoryRows.map((c) => [c.slug, c]));
  const lessonsByCourseId = new Map<string, typeof lessonRows>();
  for (const lesson of lessonRows) {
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

  const userInterests = Array.isArray(user.profile.interests)
    ? user.profile.interests
    : [];
  const interestSet = new Set(userInterests);

  const orderedCategorySlugs: string[] = [];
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

  const recommendations: RecommendedLessonItem[] = [];
  const seenLessonSlugs = new Set<string>();

  // Pass 1: pick the next unfinished written lesson from each category (interests first, then category order).
  for (const categorySlug of orderedCategorySlugs) {
    if (recommendations.length >= limit) {
      break;
    }
    const catInfo = categoryBySlug.get(categorySlug);
    const catCourses = coursesByCategory.get(categorySlug) ?? [];
    if (!catInfo) {
      continue;
    }

    let picked: RecommendedLessonItem | null = null;
    for (const course of catCourses) {
      const writtenLessons = lessonsByCourseId.get(course.id) ?? [];
      for (const lesson of writtenLessons) {
        const progress = userStats.progressByLessonId.get(lesson.id);
        if (progress?.status !== 'completed' && !seenLessonSlugs.has(lesson.slug)) {
          picked = {
            slug: lesson.slug,
            title: lesson.title,
            minutes: lesson.minutes ?? null,
            level: toAcademyLevel(course.level),
            courseSlug: course.slug,
            courseTitle: course.title,
            categorySlug,
            categoryName: catInfo.name,
            inUserInterests: interestSet.has(categorySlug),
          };
          break;
        }
      }
      if (picked) {
        break;
      }
    }

    if (picked) {
      seenLessonSlugs.add(picked.slug);
      recommendations.push(picked);
    }
  }

  // Pass 2: if still below limit, fill with additional unfinished written lessons in priority order.
  if (recommendations.length < limit) {
    for (const categorySlug of orderedCategorySlugs) {
      if (recommendations.length >= limit) {
        break;
      }
      const catInfo = categoryBySlug.get(categorySlug);
      const catCourses = coursesByCategory.get(categorySlug) ?? [];
      if (!catInfo) {
        continue;
      }

      for (const course of catCourses) {
        const writtenLessons = lessonsByCourseId.get(course.id) ?? [];
        for (const lesson of writtenLessons) {
          if (recommendations.length >= limit) {
            break;
          }
          const progress = userStats.progressByLessonId.get(lesson.id);
          if (
            progress?.status !== 'completed' &&
            !seenLessonSlugs.has(lesson.slug)
          ) {
            seenLessonSlugs.add(lesson.slug);
            recommendations.push({
              slug: lesson.slug,
              title: lesson.title,
              minutes: lesson.minutes ?? null,
              level: toAcademyLevel(course.level),
              courseSlug: course.slug,
              courseTitle: course.title,
              categorySlug,
              categoryName: catInfo.name,
              inUserInterests: interestSet.has(categorySlug),
            });
          }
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
    .select({ id: lessons.id })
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

  const [saved] = await db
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
    .select({ id: lessons.id })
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

  const [progressRows, attemptRows, publishedRows] = await Promise.all([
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
  ]);

  const totalWrittenLessons = new Set(publishedRows.map((r) => r.lessonId)).size;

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
  };
}
