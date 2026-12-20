import 'server-only';
import crypto from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  lessonProgress,
  lessons,
  quizAttempts,
  type LessonProgressStatus,
  type LocaleCode,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import {
  createQuizSeed,
  gradeQuiz,
  preparePublicQuiz,
} from './quiz';
import {
  findPublishedLessonContent,
  maybeRecordCourseFinished,
} from './service-data';
import type {
  QuizQuestionPublic,
  QuizSubmissionResult,
  SubmitQuizInput,
} from './types';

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
