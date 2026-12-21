import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  gradeModuleTest,
  moduleTestAvailability,
  parseQuestionRef,
  selectModuleTestQuestions,
  type ModuleQuestionSource,
} from '@/modules/academy/module-test';
import { getOptionOrder } from '@/modules/academy/quiz';
import {
  getCourseBySlug,
  getCourseProgress,
  getLesson,
  getModuleTest,
  submitLessonQuiz,
  submitModuleTest,
} from '@/modules/academy/service';
import type { LessonContent, QuizQuestion } from '@/modules/academy/types';
import type { ModuleTestResponse } from '@/modules/academy/types-practicals';

async function createUser(
  db: Db,
  email: string,
  options: { interests?: string[] } = {},
): Promise<{ id: string; profile: { interests: string[] } }> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({
    id,
    name: email.split('@')[0] ?? 'Learner',
    email,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    interests: options.interests ?? [],
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return { id, profile: { interests: options.interests ?? [] } };
}

function quizQuestion(index: number): QuizQuestion {
  return {
    id: `q${index + 1}`,
    question: `Question number ${index + 1}?`,
    options: ['First', 'Second', 'Third', 'Fourth'],
    answer: 1,
    explanation: `Explanation ${index + 1}.`,
  };
}

function sourcesFor(counts: number[]): ModuleQuestionSource[] {
  return counts.flatMap((count, lessonIndex) =>
    Array.from({ length: count }, (_, questionIndex) => ({
      lessonId: `lesson-${lessonIndex + 1}`,
      question: quizQuestion(questionIndex),
    })),
  );
}

function collectKeys(value: unknown, keys: Set<string> = new Set()): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) collectKeys(item, keys);
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, item] of Object.entries(value)) {
      keys.add(key);
      collectKeys(item, keys);
    }
  }
  return keys;
}

async function moduleLessonRows(
  db: Db,
  moduleSlug: string,
): Promise<Array<{ id: string; slug: string }>> {
  return db
    .select({ id: schema.lessons.id, slug: schema.lessons.slug })
    .from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.lessons.courseId, schema.courses.id))
    .where(eq(schema.courses.slug, moduleSlug));
}

function readAutomotiveLesson(slug: string): LessonContent {
  return JSON.parse(
    fs.readFileSync(
      path.join(
        process.cwd(),
        'content',
        'academy',
        'lessons',
        'automotive',
        `${slug}.en.json`,
      ),
      'utf8',
    ),
  ) as LessonContent;
}

async function answerModuleTest(
  db: Db,
  moduleSlug: string,
  test: ModuleTestResponse,
): Promise<Record<string, number>> {
  const rows = await moduleLessonRows(db, moduleSlug);
  const rawByLessonId = new Map<string, LessonContent>();
  for (const row of rows) {
    rawByLessonId.set(row.id, readAutomotiveLesson(row.slug));
  }
  const answers: Record<string, number> = {};
  for (const question of test.questions) {
    const parsed = parseQuestionRef(question.id);
    if (!parsed) throw new Error(`Bad question ref ${question.id}`);
    const raw = rawByLessonId.get(parsed.lessonId);
    const rawQuestion = raw?.quiz.find((item) => item.id === parsed.questionId);
    if (!rawQuestion) throw new Error(`Missing raw question ${question.id}`);
    const correctText = rawQuestion.options[rawQuestion.answer];
    if (!correctText) throw new Error(`Missing correct text ${question.id}`);
    const displayIndex = question.options.indexOf(correctText);
    if (displayIndex < 0) throw new Error(`Missing option ${question.id}`);
    answers[question.id] = displayIndex;
  }
  return answers;
}

/**
 * Leaves only the first lesson of a module published, so the module has fewer
 * than eight quiz questions however many lessons later syllabus files add.
 */
async function keepOneLessonPublished(db: Db, moduleSlug: string, keepSlug: string): Promise<void> {
  const rows = await db
    .select({ id: schema.lessons.id, slug: schema.lessons.slug })
    .from(schema.lessons)
    .innerJoin(schema.courses, eq(schema.lessons.courseId, schema.courses.id))
    .where(eq(schema.courses.slug, moduleSlug));
  expect(rows.some((row) => row.slug === keepSlug)).toBe(true);
  for (const row of rows) {
    if (row.slug === keepSlug) continue;
    await db
      .update(schema.lessonContents)
      .set({ status: 'draft' })
      .where(eq(schema.lessonContents.lessonId, row.id));
  }
}

describe('senior academy module test helpers', () => {
  it('checks availability and selects 8-10 deterministic questions with at most 3 per lesson', () => {
    expect(moduleTestAvailability([5, 5, 5])).toMatchObject({
      available: true,
      targetQuestions: 9,
      reason: 'ok',
    });
    expect(moduleTestAvailability([5, 5])).toMatchObject({
      available: false,
      eligibleQuestions: 6,
      reason: 'not_enough_questions',
    });
    expect(moduleTestAvailability([3, 3, 2])).toMatchObject({
      available: true,
      targetQuestions: 8,
    });
    expect(moduleTestAvailability([4, 4, 0])).toMatchObject({
      available: false,
      totalQuestions: 8,
      eligibleQuestions: 6,
    });

    const sources = sourcesFor([5, 5, 5, 5]);
    const first = selectModuleTestQuestions(sources, 'seed-1');
    const second = selectModuleTestQuestions(sources, 'seed-1');
    expect(first).toEqual(second);
    expect(first.questions.length).toBeGreaterThanOrEqual(8);
    expect(first.questions.length).toBeLessThanOrEqual(10);

    const refs = new Set(first.questions.map((question) => question.ref));
    expect(refs.size).toBe(first.questions.length);
    const counts = new Map<string, number>();
    for (const question of first.questions) {
      counts.set(question.lessonId, (counts.get(question.lessonId) ?? 0) + 1);
      expect(parseQuestionRef(question.ref)).toEqual({
        lessonId: question.lessonId,
        questionId: question.questionId,
      });
      expect([...question.optionOrder].sort((a, b) => a - b)).toEqual([0, 1, 2, 3]);
    }
    for (const count of counts.values()) {
      expect(count).toBeLessThanOrEqual(3);
    }
  });

  it('grades shuffled display answers and enforces the exact 75 percent boundary', () => {
    const questions = Array.from({ length: 8 }, (_, index) => quizQuestion(index));
    const optionOrder = [2, 0, 3, 1];
    const grading = questions.map((question, index) => ({
      ref: `lesson:${question.id}`,
      lessonId: 'lesson',
      question,
      optionOrder,
    }));
    const correctDisplay = optionOrder.indexOf(1);
    const wrongDisplay = optionOrder.indexOf(0);
    const sixAnswers = Object.fromEntries(
      grading.map((item, index) => [
        item.ref,
        index < 6 ? correctDisplay : wrongDisplay,
      ]),
    );
    const six = gradeModuleTest(grading, sixAnswers);
    expect(six.correctCount).toBe(6);
    expect(six.score).toBe(75);
    expect(six.passed).toBe(true);

    const fiveAnswers = Object.fromEntries(
      grading.map((item, index) => [
        item.ref,
        index < 5 ? correctDisplay : wrongDisplay,
      ]),
    );
    const five = gradeModuleTest(grading, fiveAnswers);
    expect(five.correctCount).toBe(5);
    expect(five.score).toBe(63);
    expect(five.passed).toBe(false);

    const tenQuestions = Array.from({ length: 10 }, (_, index) => quizQuestion(index));
    const tenGrading = tenQuestions.map((question) => ({
      ref: `lesson:${question.id}`,
      lessonId: 'lesson',
      question,
      optionOrder: [0, 1, 2, 3],
    }));
    const eightAnswers = Object.fromEntries(
      tenGrading.map((item, index) => [item.ref, index < 8 ? 1 : 0]),
    );
    const eight = gradeModuleTest(tenGrading, eightAnswers);
    expect(eight.score).toBe(80);
    expect(eight.passed).toBe(true);
    const sevenAnswers = Object.fromEntries(
      tenGrading.map((item, index) => [item.ref, index < 7 ? 1 : 0]),
    );
    expect(gradeModuleTest(tenGrading, sevenAnswers).passed).toBe(false);
    expect(() => gradeModuleTest(grading, {})).toThrow();
  });
});

describe('senior academy module test service edge cases', () => {
  it('keeps module test answers private, refuses another user, and marks one result per test', async () => {
    const db = await createTestDb();
    const alice = await createUser(db, 'senior-module-alice@example.com');
    const bob = await createUser(db, 'senior-module-bob@example.com');
    const moduleSlug = 'auto-l2-brakes-cooling';
    const test = await getModuleTest(alice.id, moduleSlug, 'en', db);
    expect(test.testId).toBeTruthy();
    expect(test.questions.length).toBeGreaterThanOrEqual(8);
    expect(test.questions.length).toBeLessThanOrEqual(10);
    const keys = collectKeys(test);
    expect(keys.has('answer')).toBe(false);
    expect(keys.has('explanation')).toBe(false);
    const serialized = JSON.stringify(test);
    const rawLessons = (await moduleLessonRows(db, moduleSlug)).map((row) =>
      readAutomotiveLesson(row.slug),
    );
    for (const raw of rawLessons) {
      for (const question of raw.quiz) {
        expect(serialized).not.toContain(question.explanation);
      }
    }
    const perLesson = new Map<string, number>();
    for (const question of test.questions) {
      perLesson.set(question.lessonId, (perLesson.get(question.lessonId) ?? 0) + 1);
    }
    for (const count of perLesson.values()) {
      expect(count).toBeLessThanOrEqual(3);
    }

    const answers = await answerModuleTest(db, moduleSlug, test);
    await expect(
      submitModuleTest(
        bob.id,
        moduleSlug,
        { testId: test.testId, answers },
        db,
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const result = await submitModuleTest(
      alice.id,
      moduleSlug,
      { testId: test.testId, answers },
      db,
    );
    expect(result.passed).toBe(true);
    expect(result.score).toBe(100);
    expect(result.correctCount).toBe(result.totalCount);

    await expect(
      submitModuleTest(
        alice.id,
        moduleSlug,
        { testId: test.testId, answers },
        db,
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
    const rows = await db
      .select()
      .from(schema.courseTests)
      .where(eq(schema.courseTests.id, test.testId));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.passed).toBe(true);
    expect(rows[0]?.submittedAt).not.toBeNull();

    const aliceProgress = await getCourseProgress(alice.id, db);
    expect(aliceProgress.bySlug[moduleSlug]?.testedOut).toBe(true);
    expect(aliceProgress.bySlug[moduleSlug]?.finished).toBe(false);
    expect(aliceProgress.testedOutModules).toContain(moduleSlug);
    const bobProgress = await getCourseProgress(bob.id, db);
    expect(bobProgress.bySlug[moduleSlug]?.testedOut).toBe(false);
    expect(bobProgress.testedOutModules).not.toContain(moduleSlug);

    await expect(
      submitModuleTest(
        alice.id,
        moduleSlug,
        { testId: test.testId, answers: { ...answers, bogus: 0 } },
        db,
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
    const anotherTest = await getModuleTest(alice.id, moduleSlug, 'ar', db);
    expect(anotherTest.testId).not.toBe(test.testId);
    expect(collectKeys(anotherTest).has('answer')).toBe(false);
    await expect(
      submitModuleTest(
        alice.id,
        moduleSlug,
        { testId: 'not-a-real-test', answers: {} },
        db,
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('hides the module test when fewer than eight eligible questions exist', async () => {
    const db = await createTestDb();
    const user = await createUser(db, 'senior-small-module@example.com');
    await keepOneLessonPublished(db, 'elec-l1-safety-foundations', 'elec-hazards-and-limits');
    const detail = await getCourseBySlug('elec-l1-safety-foundations', user.id, db);
    expect(detail?.course.testAvailable).toBe(false);
    expect(
      detail?.course.lessons.filter((lesson) => lesson.hasContent).length,
    ).toBeGreaterThan(0);
    await expect(
      getModuleTest(user.id, 'elec-l1-safety-foundations', 'en', db),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
  });

  it('records course_finished once when a tested-out learner later finishes all lesson quizzes', async () => {
    const db = await createTestDb();
    const user = await createUser(db, 'senior-finish-course@example.com');
    const moduleSlug = 'auto-l2-brakes-cooling';
    const [courseRow] = await db
      .select({ id: schema.courses.id })
      .from(schema.courses)
      .where(eq(schema.courses.slug, moduleSlug));
    expect(courseRow).toBeDefined();
    const test = await getModuleTest(user.id, moduleSlug, 'en', db);
    const answers = await answerModuleTest(db, moduleSlug, test);
    const passed = await submitModuleTest(
      user.id,
      moduleSlug,
      { testId: test.testId, answers },
      db,
    );
    expect(passed.passed).toBe(true);

    const auditsBefore = await db
      .select()
      .from(schema.auditLog)
      .where(
        and(
          eq(schema.auditLog.actorId, user.id),
          eq(schema.auditLog.action, 'course_finished'),
        ),
      );
    expect(auditsBefore).toHaveLength(0);

    const lessonRows = await moduleLessonRows(db, moduleSlug);
    let completed = 0;
    for (const row of lessonRows) {
      const lesson = await getLesson(row.slug, 'en', user.id, db);
      if (!lesson?.content) throw new Error(`Missing lesson ${row.slug}`);
      const raw = readAutomotiveLesson(row.slug);
      const lessonAnswers: Record<string, number> = {};
      for (const question of raw.quiz) {
        const order = getOptionOrder(
          question.options.length,
          lesson.quizState.seed,
          question.id,
        );
        const displayIndex = order.indexOf(question.answer);
        if (displayIndex < 0) throw new Error(`Bad option order ${question.id}`);
        lessonAnswers[question.id] = displayIndex;
      }
      const quizResult = await submitLessonQuiz(
        user.id,
        lesson.id,
        { seed: lesson.quizState.seed, locale: 'en', answers: lessonAnswers },
        'en',
        db,
      );
      expect(quizResult.passed, row.slug).toBe(true);
      completed += 1;
      const audits = await db
        .select()
        .from(schema.auditLog)
        .where(
          and(
            eq(schema.auditLog.actorId, user.id),
            eq(schema.auditLog.action, 'course_finished'),
          ),
        );
      expect(audits, `after ${completed} lessons`).toHaveLength(
        completed === lessonRows.length ? 1 : 0,
      );
    }

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(
        and(
          eq(schema.auditLog.actorId, user.id),
          eq(schema.auditLog.action, 'course_finished'),
        ),
      );
    expect(audits).toHaveLength(1);
    expect(audits[0]?.target).toBe(`course:${courseRow!.id}`);
    const progress = await getCourseProgress(user.id, db);
    expect(progress.bySlug[moduleSlug]?.finished).toBe(true);
    expect(progress.bySlug[moduleSlug]?.testedOut).toBe(false);
  });
});
