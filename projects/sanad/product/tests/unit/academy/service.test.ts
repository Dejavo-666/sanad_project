import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  discoverDefaultAcademyFiles,
  loadAcademyContent,
} from '@/modules/academy/loader';
import { getOptionOrder } from '@/modules/academy/quiz';
import {
  getAcademyProgress,
  getCourseBySlug,
  getFieldMap,
  getLesson,
  getLessonQuizPrompt,
  listAcademyCategories,
  listCourses,
  listRecommendedLessons,
  submitLessonQuiz,
  updateLessonProgress,
} from '@/modules/academy/service';
import type { LessonContent } from '@/modules/academy/types';

async function createUser(
  db: Db,
  email: string,
  interests: string[] = [],
): Promise<{ id: string; profile: { interests: string[] } }> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({
    id,
    name: email.split('@')[0] ?? 'Learner',
    email,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    interests,
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return { id, profile: { interests } };
}

function collectObjectKeys(value: unknown, keys: Set<string> = new Set()): Set<string> {
  if (Array.isArray(value)) {
    for (const item of value) {
      collectObjectKeys(item, keys);
    }
  } else if (typeof value === 'object' && value !== null) {
    for (const [k, v] of Object.entries(value)) {
      keys.add(k);
      collectObjectKeys(v, keys);
    }
  }
  return keys;
}

describe('academy loader, service, quiz security, and progress isolation', () => {
  it('loads academy content idempotently without duplicating rows or wiping progress', async () => {
    const db = await createTestDb();
    const learner = await createUser(db, 'idempotent@example.com');

    const beforeCourses = await db.select().from(schema.courses);
    const beforeLessons = await db.select().from(schema.lessons);
    const beforeContents = await db.select().from(schema.lessonContents);

    expect(beforeCourses.length).toBeGreaterThan(0);
    expect(beforeLessons.length).toBeGreaterThan(0);
    expect(beforeContents.length).toBeGreaterThan(0);

    const starterLesson = await getLesson('auto-workshop-safety', 'en', learner.id, db);
    expect(starterLesson).not.toBeNull();
    await updateLessonProgress(learner.id, starterLesson!.id, { blockIndex: 0 }, db);

    // Load a second time explicitly.
    const secondRun = await loadAcademyContent(db);
    expect(secondRun.coursesLoaded).toBe(beforeCourses.length);
    expect(secondRun.lessonsLoaded).toBe(beforeLessons.length);
    expect(secondRun.contentsLoaded).toBe(beforeContents.length);

    const afterCourses = await db.select().from(schema.courses);
    const afterLessons = await db.select().from(schema.lessons);
    const afterContents = await db.select().from(schema.lessonContents);

    expect(afterCourses.length).toBe(beforeCourses.length);
    expect(afterLessons.length).toBe(beforeLessons.length);
    expect(afterContents.length).toBe(beforeContents.length);

    // Progress created before reloading is untouched.
    const reloadedLesson = await getLesson('auto-workshop-safety', 'en', learner.id, db);
    expect(reloadedLesson?.progress.reachedBlocks).toEqual([0]);
    expect(reloadedLesson?.progress.status).toBe('in_progress');
  });

  it('never leaks quiz answers or explanations in getLesson or quiz prompt API data before submission', async () => {
    const db = await createTestDb();
    const learner = await createUser(db, 'security@example.com');

    const lesson = await getLesson('auto-main-car-parts', 'en', learner.id, db);
    expect(lesson).not.toBeNull();
    expect(lesson?.hasContent).toBe(true);
    expect(lesson?.trust).toBe('general_ai');
    expect(lesson?.content?.quiz.length).toBe(5);

    const lessonKeys = collectObjectKeys(lesson?.content?.quiz);
    expect(lessonKeys.has('answer')).toBe(false);
    expect(lessonKeys.has('explanation')).toBe(false);

    const promptData = await getLessonQuizPrompt(
      learner.id,
      lesson!.id,
      'en',
      db,
    );
    const promptKeys = collectObjectKeys(promptData);
    expect(promptKeys.has('answer')).toBe(false);
    expect(promptKeys.has('explanation')).toBe(false);

    // Verify raw explanation text from the JSON file does not appear anywhere in public data.
    const { lessonFiles } = discoverDefaultAcademyFiles();
    const enFile = lessonFiles.find((f) =>
      f.endsWith('auto-main-car-parts.en.json'),
    );
    expect(enFile).toBeDefined();
    const rawContent = JSON.parse(
      fs.readFileSync(enFile!, 'utf8'),
    ) as LessonContent;
    const serializedLesson = JSON.stringify(lesson);
    const serializedPrompt = JSON.stringify(promptData);
    for (const q of rawContent.quiz) {
      expect(serializedLesson).not.toContain(q.explanation);
      expect(serializedPrompt).not.toContain(q.explanation);
    }
  });

  it('shuffles quiz options per attempt with stored seed, grades on server, and keeps progress separate per user', async () => {
    const db = await createTestDb();
    const alice = await createUser(db, 'alice@example.com', ['electrical']);
    const bob = await createUser(db, 'bob@example.com', ['agriculture']);

    const { lessonFiles } = discoverDefaultAcademyFiles();
    const enFile = lessonFiles.find((f) =>
      f.endsWith('auto-main-car-parts.en.json'),
    );
    const rawContent = JSON.parse(
      fs.readFileSync(enFile!, 'utf8'),
    ) as LessonContent;

    const aliceLesson = await getLesson('auto-main-car-parts', 'en', alice.id, db);
    expect(aliceLesson).not.toBeNull();
    expect(aliceLesson!.requires).toHaveLength(1);
    expect(aliceLesson!.requires[0]?.slug).toBe('auto-workshop-safety');

    const seed1 = aliceLesson!.quizState.seed;

    // Submit all wrong answers first -> score 0, NOT passed, NOT finished.
    const wrongAnswers: Record<string, number> = {};
    for (const q of rawContent.quiz) {
      const order = getOptionOrder(q.options.length, seed1, q.id);
      const correctDisplayIdx = order.indexOf(q.answer);
      wrongAnswers[q.id] = (correctDisplayIdx + 1) % q.options.length;
    }

    const failedAttempt = await submitLessonQuiz(
      alice.id,
      aliceLesson!.id,
      { seed: seed1, locale: 'en', answers: wrongAnswers },
      'en',
      db,
    );
    expect(failedAttempt.score).toBe(0);
    expect(failedAttempt.passed).toBe(false);
    expect(failedAttempt.finished).toBe(false);
    expect(failedAttempt.attemptsCount).toBe(1);
    expect(failedAttempt.bestScore).toBe(0);
    expect(failedAttempt.nextAttempt.seed).not.toBe(seed1);

    // Manual markFinished must be rejected while quiz is unpassed.
    await expect(
      updateLessonProgress(
        alice.id,
        aliceLesson!.id,
        { markFinished: true },
        db,
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

    // Submit all right answers using the freshly shuffled second attempt seed.
    const seed2 = failedAttempt.nextAttempt.seed;
    const rightAnswers: Record<string, number> = {};
    for (const q of rawContent.quiz) {
      const order = getOptionOrder(q.options.length, seed2, q.id);
      rightAnswers[q.id] = order.indexOf(q.answer);
    }

    const passedAttempt = await submitLessonQuiz(
      alice.id,
      aliceLesson!.id,
      { seed: seed2, locale: 'en', answers: rightAnswers },
      'en',
      db,
    );
    expect(passedAttempt.score).toBe(100);
    expect(passedAttempt.passed).toBe(true);
    expect(passedAttempt.finished).toBe(true);
    expect(passedAttempt.bestScore).toBe(100);
    expect(passedAttempt.attemptsCount).toBe(2);

    // Verify stored seed in quiz_attempts table.
    const storedAttempts = await db
      .select()
      .from(schema.quizAttempts)
      .where(
        and(
          eq(schema.quizAttempts.userId, alice.id),
          eq(schema.quizAttempts.lessonId, aliceLesson!.id),
        ),
      );
    expect(storedAttempts).toHaveLength(2);
    expect(storedAttempts.map((a) => a.answers.seed).sort()).toEqual(
      [seed1, seed2].sort(),
    );

    // Verify a lower third attempt keeps bestScore = 100 and finished = true.
    const seed3 = passedAttempt.nextAttempt.seed;
    const wrongAnswers3: Record<string, number> = {};
    for (const q of rawContent.quiz) {
      const order = getOptionOrder(q.options.length, seed3, q.id);
      const correctDisplayIdx = order.indexOf(q.answer);
      wrongAnswers3[q.id] = (correctDisplayIdx + 1) % q.options.length;
    }
    const thirdAttempt = await submitLessonQuiz(
      alice.id,
      aliceLesson!.id,
      { seed: seed3, locale: 'en', answers: wrongAnswers3 },
      'en',
      db,
    );
    expect(thirdAttempt.score).toBe(0);
    expect(thirdAttempt.bestScore).toBe(100);
    expect(thirdAttempt.finished).toBe(true);

    // Alice's field map shows finished = true; Bob's is completely separate.
    const aliceMap = await getFieldMap('automotive', alice.id, db);
    const bobMap = await getFieldMap('automotive', bob.id, db);
    expect(aliceMap?.finishedLessons).toBe(1);
    expect(bobMap?.finishedLessons).toBe(0);

    const aliceSummary = await getAcademyProgress(alice.id, db);
    const bobSummary = await getAcademyProgress(bob.id, db);
    expect(aliceSummary.finishedCount).toBe(1);
    expect(bobSummary.finishedCount).toBe(0);
    expect(bobSummary.quizAttempts).toEqual([]);
  });

  it('falls back to the other language with a notice when a requested locale is missing', async () => {
    const db = await createTestDb();
    const learner = await createUser(db, 'fallback@example.com');

    const [lessonRow] = await db
      .select({ id: schema.lessons.id })
      .from(schema.lessons)
      .where(eq(schema.lessons.slug, 'plumb-home-water-flow'))
      .limit(1);
    expect(lessonRow).toBeDefined();

    // Remove Arabic row to simulate a lesson currently available only in English.
    await db
      .delete(schema.lessonContents)
      .where(
        and(
          eq(schema.lessonContents.lessonId, lessonRow!.id),
          eq(schema.lessonContents.locale, 'ar'),
        ),
      );

    const view = await getLesson('plumb-home-water-flow', 'ar', learner.id, db);
    expect(view).not.toBeNull();
    expect(view?.hasContent).toBe(true);
    expect(view?.contentLocale).toBe('en');
    expect(view?.fallbackFromLocale).toBe('ar');
  });

  it('recommends unfinished lessons in user interests first, then remaining fields by category order', async () => {
    const db = await createTestDb();
    const user = await createUser(db, 'reco@example.com', ['agriculture']);

    const recommended = await listRecommendedLessons(user, 5, db);
    expect(recommended.length).toBe(5);
    expect(recommended[0]?.categorySlug).toBe('agriculture');
    expect(recommended[0]?.inUserInterests).toBe(true);
    expect(recommended[1]?.categorySlug).toBe('automotive');
    expect(recommended[1]?.inUserInterests).toBe(false);

    const categories = await listAcademyCategories(user.id, db);
    // One category per field syllabus, so a new field's lesson set does not break this test.
    expect(categories).toHaveLength(discoverDefaultAcademyFiles().syllabusFiles.length);

    const autoCourses = await listCourses('automotive', user.id, db);
    expect(autoCourses.length).toBeGreaterThan(0);
    expect(autoCourses.map((course) => course.slug)).toContain('auto-l1-basics');

    const courseDetail = await getCourseBySlug('auto-l1-basics', user.id, db);
    expect(courseDetail?.course.lessons.length).toBeGreaterThan(0);
    expect(courseDetail?.course.lessons.map((lesson) => lesson.slug)).toContain(
      'auto-workshop-safety',
    );
  });

  it('allows marking a quiz-free lesson as finished directly and tracks blocks reached', async () => {
    const db = await createTestDb();
    const learner = await createUser(db, 'noquiz@example.com');

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-academy-'));
    try {
      const coursesPath = path.join(tmpDir, 'courses.json');
      const plumbingDir = path.join(tmpDir, 'plumbing');
      fs.mkdirSync(plumbingDir, { recursive: true });
      const lessonPath = path.join(plumbingDir, 'no-quiz-demo.en.json');

      fs.writeFileSync(
        coursesPath,
        JSON.stringify({
          version: 1,
          categories: [
            {
              slug: 'plumbing',
              levels: [
                {
                  level: 1,
                  modules: [
                    {
                      slug: 'demo-no-quiz-mod',
                      title: { en: 'Demo Mod', ar: 'وحدة تجريبية' },
                      summary: { en: 'Demo summary', ar: 'ملخص تجريبي' },
                      lessons: [
                        {
                          slug: 'no-quiz-demo',
                          title: { en: 'No Quiz Demo', ar: 'درس بدون اختبار' },
                          objectives: [
                            { en: 'Read block one', ar: 'قراءة القسم الأول' },
                            { en: 'Finish manually', ar: 'الإنهاء يدويًا' },
                          ],
                          requires: [],
                          minutes: 5,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        }),
        'utf8',
      );

      fs.writeFileSync(
        lessonPath,
        JSON.stringify({
          minutes: 5,
          intro: 'Short intro for a quiz-free lesson.',
          blocks: [
            { type: 'text', heading: 'Part one', body: 'First part body.' },
            { type: 'text', heading: 'Part two', body: 'Second part body.' },
          ],
          keyPoints: ['Remember the basics.'],
          exercise: {
            title: 'Simple check',
            steps: ['Observe carefully.'],
            doneWhen: 'You checked the area.',
            safety: ['Stay dry.'],
          },
          quiz: [],
        }),
        'utf8',
      );

      await loadAcademyContent(db, {
        coursesFile: coursesPath,
        lessonFiles: [lessonPath],
      });

      const view = await getLesson('no-quiz-demo', 'en', learner.id, db);
      expect(view).not.toBeNull();
      expect(view?.quizState.hasQuiz).toBe(false);

      const p1 = await updateLessonProgress(
        learner.id,
        view!.id,
        { blockIndex: 1 },
        db,
      );
      expect(p1.reachedBlocks).toEqual([1]);
      expect(p1.finished).toBe(false);

      const p2 = await updateLessonProgress(
        learner.id,
        view!.id,
        { blockIndex: 0, markFinished: true },
        db,
      );
      expect(p2.reachedBlocks).toEqual([0, 1]);
      expect(p2.finished).toBe(true);
      expect(p2.completedAt).not.toBeNull();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('rejects a lesson file placed in the wrong category folder', async () => {
    const db = await createTestDb();
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-academy-dir-'));
    try {
      const coursesPath = path.join(tmpDir, 'courses.json');
      const wrongDir = path.join(tmpDir, 'automotive');
      fs.mkdirSync(wrongDir, { recursive: true });
      const misplacedLessonPath = path.join(wrongDir, 'plumb-misplaced.en.json');

      fs.writeFileSync(
        coursesPath,
        JSON.stringify({
          version: 1,
          categories: [
            {
              slug: 'plumbing',
              levels: [
                {
                  level: 1,
                  modules: [
                    {
                      slug: 'plumb-folder-check-mod',
                      title: { en: 'Folder Check', ar: 'فحص المجلد' },
                      summary: { en: 'Summary', ar: 'ملخص' },
                      lessons: [
                        {
                          slug: 'plumb-misplaced',
                          title: { en: 'Misplaced', ar: 'في مجلد خاطئ' },
                          objectives: [
                            { en: 'Obj 1', ar: 'هدف 1' },
                            { en: 'Obj 2', ar: 'هدف 2' },
                          ],
                          requires: [],
                          minutes: 5,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        }),
        'utf8',
      );

      fs.writeFileSync(
        misplacedLessonPath,
        JSON.stringify({
          minutes: 5,
          intro: 'Short intro.',
          blocks: [{ type: 'text', heading: 'Part one', body: 'Body.' }],
          keyPoints: ['Point one.'],
          exercise: {
            title: 'Check',
            steps: ['Step one.'],
            doneWhen: 'Done.',
            safety: ['Stay dry.'],
          },
          quiz: [],
        }),
        'utf8',
      );

      await expect(
        loadAcademyContent(db, {
          coursesFile: coursesPath,
          lessonFiles: [misplacedLessonPath],
        }),
      ).rejects.toThrow(/must sit inside a "plumbing" folder/i);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('rejects quiz submissions with a seed that does not match the current attempt', async () => {
    const db = await createTestDb();
    const learner = await createUser(db, 'seed-check@example.com');

    const lesson = await getLesson('auto-main-car-parts', 'en', learner.id, db);
    expect(lesson).not.toBeNull();

    const { lessonFiles } = discoverDefaultAcademyFiles();
    const enFile = lessonFiles.find((f) =>
      f.endsWith('auto-main-car-parts.en.json'),
    );
    const rawContent = JSON.parse(
      fs.readFileSync(enFile!, 'utf8'),
    ) as LessonContent;

    const answers: Record<string, number> = {};
    for (const q of rawContent.quiz) {
      answers[q.id] = 0;
    }

    await expect(
      submitLessonQuiz(
        learner.id,
        lesson!.id,
        { seed: 'forged-seed-value', locale: 'en', answers },
        'en',
        db,
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
  });

  it('preserves all reached blocks and completed status when progress saves and quiz submission overlap', async () => {
    const db = await createTestDb();
    const learner = await createUser(db, 'concurrent@example.com');

    const lesson = await getLesson('auto-main-car-parts', 'en', learner.id, db);
    expect(lesson).not.toBeNull();

    // Run four overlapping block progress saves at the same time.
    await Promise.all([
      updateLessonProgress(learner.id, lesson!.id, { blockIndex: 0 }, db),
      updateLessonProgress(learner.id, lesson!.id, { blockIndex: 1 }, db),
      updateLessonProgress(learner.id, lesson!.id, { blockIndex: 2 }, db),
      updateLessonProgress(learner.id, lesson!.id, { blockIndex: 3 }, db),
    ]);

    const afterBlocks = await getLesson(
      'auto-main-car-parts',
      'en',
      learner.id,
      db,
    );
    expect(afterBlocks?.progress.reachedBlocks).toEqual([0, 1, 2, 3]);
    expect(afterBlocks?.progress.status).toBe('in_progress');

    // Prepare a passing quiz submission for the current attempt seed.
    const { lessonFiles } = discoverDefaultAcademyFiles();
    const enFile = lessonFiles.find((f) =>
      f.endsWith('auto-main-car-parts.en.json'),
    );
    const rawContent = JSON.parse(
      fs.readFileSync(enFile!, 'utf8'),
    ) as LessonContent;

    const seed = afterBlocks!.quizState.seed;
    const rightAnswers: Record<string, number> = {};
    for (const q of rawContent.quiz) {
      const order = getOptionOrder(q.options.length, seed, q.id);
      rightAnswers[q.id] = order.indexOf(q.answer);
    }

    // Run overlapping reading progress updates at the same time as a passing quiz submission.
    const [progressDuringQuiz, quizResult, progressAfterQuizStart] =
      await Promise.all([
        updateLessonProgress(learner.id, lesson!.id, { blockIndex: 4 }, db),
        submitLessonQuiz(
          learner.id,
          lesson!.id,
          { seed, locale: 'en', answers: rightAnswers },
          'en',
          db,
        ),
        updateLessonProgress(learner.id, lesson!.id, { blockIndex: 5 }, db),
      ]);

    expect(progressDuringQuiz.lessonId).toBe(lesson!.id);
    expect(progressAfterQuizStart.lessonId).toBe(lesson!.id);
    expect(quizResult.passed).toBe(true);
    expect(quizResult.finished).toBe(true);

    const [storedRow] = await db
      .select()
      .from(schema.lessonProgress)
      .where(
        and(
          eq(schema.lessonProgress.userId, learner.id),
          eq(schema.lessonProgress.lessonId, lesson!.id),
        ),
      )
      .limit(1);

    expect(storedRow).toBeDefined();
    expect(storedRow?.status).toBe('completed');
    expect(storedRow?.completedAt).not.toBeNull();
    expect(storedRow?.reachedBlocks).toEqual([0, 1, 2, 3, 4, 5]);

    const firstCompletedAt = storedRow!.completedAt!.toISOString();

    // A later reading progress update must never downgrade status or overwrite completedAt.
    const laterUpdate = await updateLessonProgress(
      learner.id,
      lesson!.id,
      { blockIndex: 6 },
      db,
    );
    expect(laterUpdate.status).toBe('completed');
    expect(laterUpdate.finished).toBe(true);
    expect(laterUpdate.reachedBlocks).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(laterUpdate.completedAt).toBe(firstCompletedAt);
  });
});
