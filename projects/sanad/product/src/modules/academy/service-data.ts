import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  courseTests,
  courses,
  lessonContents,
  lessonProgress,
  lessons,
  quizAttempts,
  type LessonProgressStatus,
  type LocaleCode,
  type TrustLevel,
} from '@/db/schema';
import { lessonContentSchema, type LessonContent } from './types';
import { parseReachedBlocks } from './service-helpers';

export type PublishedContentMatch = {
  content: LessonContent;
  contentLocale: LocaleCode;
  fallbackFromLocale: LocaleCode | null;
  trust: TrustLevel;
  version: number;
};

export async function findPublishedLessonContent(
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

export async function loadPublishedQuizCounts(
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

export type CourseTestStats = {
  passed: boolean;
  bestScore: number | null;
  attempts: number;
};

export async function loadCourseTestStats(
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

export async function recordCourseFinishedOnce(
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

export async function maybeRecordCourseFinished(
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

export type UserLessonStats = {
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

export async function loadUserStatsForLessons(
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

export async function getPublishedLessonIdSet(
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
