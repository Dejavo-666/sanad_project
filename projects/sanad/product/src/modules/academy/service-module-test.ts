import 'server-only';
import crypto from 'node:crypto';
import { and, asc, eq, isNull, or } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { courseTests, courses, lessons, type LocaleCode } from '@/db/schema';
import { AppError } from '@/lib/errors';
import {
  gradeModuleTest,
  moduleTestAvailability,
  selectModuleTestQuestions,
  type ModuleTestGradingQuestion,
  type ModuleTestQuestionRefs,
} from './module-test';
import { createQuizSeed } from './quiz';
import {
  findPublishedLessonContent,
  maybeRecordCourseFinished,
} from './service-data';
import type {
  ModuleTestSubmitInput,
  QuizQuestion,
} from './types';
import type {
  ModuleTestQuestionPublic,
  ModuleTestResponse,
  ModuleTestResult,
} from './types-practicals';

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
