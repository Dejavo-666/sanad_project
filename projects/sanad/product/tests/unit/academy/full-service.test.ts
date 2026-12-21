import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { loadAcademyContent } from '@/modules/academy/loader';
import {
  approveLesson,
  getCourseBySlug,
  getCourseProgress,
  getLesson,
  getModuleTest,
  listPracticals,
  listRecommendedLessons,
  reportLesson,
  submitModuleTest,
} from '@/modules/academy/service';
import type { LessonContent } from '@/modules/academy/types';

async function createUser(
  db: Db,
  email: string,
  options: { role?: 'user' | 'reviewer' | 'admin'; interests?: string[] } = {},
): Promise<{ id: string; profile: { interests: string[] } }> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({
    id,
    name: email.split('@')[0] ?? 'Learner',
    email,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role: options.role ?? 'user',
    interests: options.interests ?? [],
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return { id, profile: { interests: options.interests ?? [] } };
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

function moduleAnswerMap(locale: 'en' | 'ar'): Map<string, string> {
  const answerByQuestion = new Map<string, string>();
  const dir = path.join(process.cwd(), 'content', 'academy', 'lessons', 'automotive');
  for (const slug of [
    'auto-wheel-change-safety',
    'auto-brake-wear-inspection',
    'auto-cooling-system-health',
    'auto-tyre-rotation-spare-care',
  ]) {
    const content = JSON.parse(
      fs.readFileSync(path.join(dir, `${slug}.${locale}.json`), 'utf8'),
    ) as LessonContent;
    for (const question of content.quiz) {
      answerByQuestion.set(
        question.question,
        question.options[question.answer] ?? '',
      );
    }
  }
  return answerByQuestion;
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

describe('academy module tests, approval, reports, practicals, recommendations', () => {
  it('serves a 8-10 question module test without answers, marks it once, and refuses another user', async () => {
    const db = await createTestDb();
    const alice = await createUser(db, 'module-alice@example.com');
    const bob = await createUser(db, 'module-bob@example.com');

    const test = await getModuleTest(alice.id, 'auto-l2-brakes-cooling', 'en', db);
    expect(test.testId).toBeTruthy();
    expect(test.questions.length).toBeGreaterThanOrEqual(8);
    expect(test.questions.length).toBeLessThanOrEqual(10);
    const keys = collectKeys(test);
    expect(keys.has('answer')).toBe(false);
    expect(keys.has('explanation')).toBe(false);
    const perLesson = new Map<string, number>();
    for (const question of test.questions) {
      perLesson.set(question.lessonId, (perLesson.get(question.lessonId) ?? 0) + 1);
    }
    for (const count of perLesson.values()) expect(count).toBeLessThanOrEqual(3);

    const answerMap = moduleAnswerMap('en');
    const answers: Record<string, number> = {};
    for (const question of test.questions) {
      const right = answerMap.get(question.question);
      expect(right, question.question).toBeTruthy();
      const index = question.options.indexOf(right!);
      expect(index).toBeGreaterThanOrEqual(0);
      answers[question.id] = index;
    }

    await expect(
      submitModuleTest(bob.id, 'auto-l2-brakes-cooling', { testId: test.testId, answers }, db),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const result = await submitModuleTest(
      alice.id,
      'auto-l2-brakes-cooling',
      { testId: test.testId, answers },
      db,
    );
    expect(result.passed).toBe(true);
    await expect(
      submitModuleTest(
        alice.id,
        'auto-l2-brakes-cooling',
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

    const progress = await getCourseProgress(alice.id, db);
    const moduleProgress = progress.bySlug['auto-l2-brakes-cooling'];
    expect(moduleProgress?.testedOut).toBe(true);
    expect(moduleProgress?.finished).toBe(false);
    expect(moduleProgress?.testPassed).toBe(true);

    // Finish every lesson of the module: the module becomes finished, not tested out.
    const moduleLessons = await db
      .select({ id: schema.lessons.id })
      .from(schema.lessons)
      .innerJoin(schema.courses, eq(schema.lessons.courseId, schema.courses.id))
      .where(eq(schema.courses.slug, 'auto-l2-brakes-cooling'));
    for (const lesson of moduleLessons) {
      await db
        .insert(schema.lessonProgress)
        .values({
          id: crypto.randomUUID(),
          userId: alice.id,
          lessonId: lesson.id,
          status: 'completed',
          completedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [schema.lessonProgress.userId, schema.lessonProgress.lessonId],
          set: { status: 'completed', completedAt: new Date() },
        });
    }
    const after = await getCourseProgress(alice.id, db);
    expect(after.bySlug['auto-l2-brakes-cooling']?.finished).toBe(true);
    expect(after.bySlug['auto-l2-brakes-cooling']?.testedOut).toBe(false);
  });

  it('hides a module test when fewer than eight questions are available and records course_finished once', async () => {
    const db = await createTestDb();
    const user = await createUser(db, 'small-module@example.com');
    await keepOneLessonPublished(db, 'elec-l1-safety-foundations', 'elec-hazards-and-limits');
    const detail = await getCourseBySlug('elec-l1-safety-foundations', user.id, db);
    expect(detail?.course.testAvailable).toBe(false);
    await expect(
      getModuleTest(user.id, 'elec-l1-safety-foundations', 'en', db),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

    const finisher = await createUser(db, 'finisher@example.com');
    const moduleLessons = await db
      .select({ id: schema.lessons.id })
      .from(schema.lessons)
      .innerJoin(schema.courses, eq(schema.lessons.courseId, schema.courses.id))
      .where(eq(schema.courses.slug, 'auto-l2-brakes-cooling'));
    for (const lesson of moduleLessons) {
      await db.insert(schema.lessonProgress).values({
        id: crypto.randomUUID(),
        userId: finisher.id,
        lessonId: lesson.id,
        status: 'completed',
        completedAt: new Date(),
      });
    }
    const test = await getModuleTest(finisher.id, 'auto-l2-brakes-cooling', 'en', db);
    const answerMap = moduleAnswerMap('en');
    const answers: Record<string, number> = {};
    for (const question of test.questions) {
      const index = question.options.indexOf(answerMap.get(question.question) ?? '');
      answers[question.id] = index >= 0 ? index : 0;
    }
    const result = await submitModuleTest(
      finisher.id,
      'auto-l2-brakes-cooling',
      { testId: test.testId, answers },
      db,
    );
    expect(result.passed).toBe(true);
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(
        and(
          eq(schema.auditLog.actorId, finisher.id),
          eq(schema.auditLog.action, 'course_finished'),
        ),
      );
    expect(audits).toHaveLength(1);
    expect(audits[0]?.target).toMatch(/^course:/);
    const progress = await getCourseProgress(finisher.id, db);
    expect(progress.bySlug['auto-l2-brakes-cooling']?.finished).toBe(true);
  });

  it('approves an exact version, keeps expert on an unchanged reseed, and drops it when content changes', async () => {
    const db = await createTestDb();
    const reviewer = await createUser(db, 'reviewer@example.com', { role: 'reviewer' });
    const normal = await createUser(db, 'normal@example.com');
    const lesson = await getLesson('auto-main-car-parts', 'en', reviewer.id, db);
    const [contentRow] = await db
      .select()
      .from(schema.lessonContents)
      .where(
        and(
          eq(schema.lessonContents.lessonId, lesson!.id),
          eq(schema.lessonContents.locale, 'en'),
          eq(schema.lessonContents.status, 'published'),
        ),
      )
      .limit(1);
    expect(contentRow).toBeDefined();

    await expect(
      approveLesson(normal.id, contentRow!.id, db),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
    const approved = await approveLesson(reviewer.id, contentRow!.id, db);
    expect(approved.trust).toBe('expert');
    expect(approved.reviewedBy).toBe(reviewer.id);

    await loadAcademyContent(db);
    const [kept] = await db
      .select()
      .from(schema.lessonContents)
      .where(eq(schema.lessonContents.id, contentRow!.id));
    expect(kept?.trust).toBe('expert');
    expect(kept?.reviewedBy).toBe(reviewer.id);

    await db
      .update(schema.lessonContents)
      .set({ content: { ...contentRow!.content, intro: 'Changed content' } })
      .where(eq(schema.lessonContents.id, contentRow!.id));
    await loadAcademyContent(db);
    const [reset] = await db
      .select()
      .from(schema.lessonContents)
      .where(eq(schema.lessonContents.id, contentRow!.id));
    expect(reset?.trust).toBe('general_ai');
    expect(reset?.reviewedBy).toBeNull();
  });

  it('reports a mistake on a lesson, lists practicals, and recommends project and prerequisite lessons', async () => {
    const db = await createTestDb();
    const user = await createUser(db, 'report@example.com');
    const lesson = await getLesson('auto-workshop-safety', 'en', user.id, db);
    const report = await reportLesson(
      user.id,
      lesson!.id,
      { reason: 'typo', details: 'A step has a missing word.' },
      db,
    );
    expect(report.targetType).toBe('lesson');
    expect(report.targetId).toBe(lesson!.id);
    const rows = await db
      .select()
      .from(schema.reports)
      .where(eq(schema.reports.id, report.id));
    expect(rows).toHaveLength(1);

    const practicals = await listPracticals('auto-l1-basics', db);
    expect(practicals).toHaveLength(2);
    expect(practicals[0]?.requiredPhotos.en.length).toBeGreaterThan(0);
    expect(practicals[0]?.markingList.en.length).toBeGreaterThanOrEqual(3);
    const byId = await listPracticals(
      (await db
        .select({ id: schema.courses.id })
        .from(schema.courses)
        .where(eq(schema.courses.slug, 'auto-l1-basics'))
        .limit(1))[0]!.id,
      db,
    );
    expect(byId).toHaveLength(2);

    const projectUser = await createUser(db, 'project@example.com');
    await db.insert(schema.projects).values({
      id: crypto.randomUUID(),
      userId: projectUser.id,
      categorySlug: 'plumbing',
      title: 'Fix the kitchen pump',
      kind: 'repair',
      status: 'active',
    });
    const recommended = await listRecommendedLessons(projectUser, 6, db);
    expect(recommended[0]?.categorySlug).toBe('plumbing');
    expect(recommended[0]?.recommendationReason).toBe('project');
    expect(recommended[0]?.projectTitle).toBe('Fix the kitchen pump');

    const fresh = await createUser(db, 'requires@example.com');
    const before = await listRecommendedLessons(fresh, 20, db);
    expect(before.some((item) => item.slug === 'auto-main-car-parts')).toBe(false);
    expect(before.some((item) => item.slug === 'auto-workshop-safety')).toBe(true);
    const [prereq] = await db
      .select({ id: schema.lessons.id })
      .from(schema.lessons)
      .where(eq(schema.lessons.slug, 'auto-workshop-safety'))
      .limit(1);
    await db.insert(schema.lessonProgress).values({
      id: crypto.randomUUID(),
      userId: fresh.id,
      lessonId: prereq!.id,
      status: 'completed',
      completedAt: new Date(),
    });
    const after = await listRecommendedLessons(fresh, 20, db);
    expect(after.some((item) => item.slug === 'auto-main-car-parts')).toBe(true);
  });
});
