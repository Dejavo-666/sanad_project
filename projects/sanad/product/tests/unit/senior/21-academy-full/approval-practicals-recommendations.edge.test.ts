import crypto from 'node:crypto';
import { and, desc, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { loadAcademyContent } from '@/modules/academy/loader';
import {
  approveLesson,
  getLesson,
  listPracticals,
  listRecommendedLessons,
  reportLesson,
} from '@/modules/academy/service';
import {
  getEditableLesson,
  publishLesson,
} from '@/modules/lesson-editor/service';
import enAcademy from '../../../../messages/en/academy.json';
import arAcademy from '../../../../messages/ar/academy.json';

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

async function latestPublishedContent(
  db: Db,
  lessonSlug: string,
  locale: 'en' | 'ar',
): Promise<typeof schema.lessonContents.$inferSelect> {
  const [lesson] = await db
    .select({ id: schema.lessons.id })
    .from(schema.lessons)
    .where(eq(schema.lessons.slug, lessonSlug))
    .limit(1);
  if (!lesson) throw new Error(`Missing lesson ${lessonSlug}`);
  const [row] = await db
    .select()
    .from(schema.lessonContents)
    .where(
      and(
        eq(schema.lessonContents.lessonId, lesson.id),
        eq(schema.lessonContents.locale, locale),
        eq(schema.lessonContents.status, 'published'),
      ),
    )
    .orderBy(desc(schema.lessonContents.version))
    .limit(1);
  if (!row) throw new Error(`Missing content ${lessonSlug} ${locale}`);
  return row;
}

describe('senior academy reports, approval, practicals and recommendations', () => {
  it('reports a lesson by id or slug with safe defaults and rejects missing lessons', async () => {
    const db = await createTestDb();
    const user = await createUser(db, 'senior-report@example.com');
    const secondUser = await createUser(db, 'senior-report-2@example.com');
    const thirdUser = await createUser(db, 'senior-report-3@example.com');
    const lesson = await getLesson('auto-workshop-safety', 'en', user.id, db);
    if (!lesson) throw new Error('Fixture lesson missing');

    const byId = await reportLesson(user.id, lesson.id, {}, db);
    expect(byId.targetType).toBe('lesson');
    expect(byId.targetId).toBe(lesson.id);
    expect(byId.reason).toBe('other');
    expect(byId.details).toBeNull();

    const bySlug = await reportLesson(
      secondUser.id,
      'auto-workshop-safety',
      { reason: '  typo  ', note: '  A step has a missing word.  ' },
      db,
    );
    expect(bySlug.targetId).toBe(lesson.id);
    expect(bySlug.reason).toBe('typo');
    expect(bySlug.details).toBe('A step has a missing word.');

    const longDetails = 'x'.repeat(2500);
    const trimmed = await reportLesson(
      thirdUser.id,
      lesson.id,
      { details: longDetails },
      db,
    );
    expect(trimmed.details).toHaveLength(2000);

    await expect(
      reportLesson(user.id, 'no-such-lesson', {}, db),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      reportLesson(user.id, '   ', {}, db),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      reportLesson(user.id, 123 as unknown as string, {}, db),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      reportLesson(user.id, lesson.id, {}, db),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: { detail: 'already_reported' },
    });

    const rows = await db
      .select()
      .from(schema.reports)
      .where(eq(schema.reports.targetType, 'lesson'));
    expect(rows).toHaveLength(3);
    expect(
      rows.map((row) => row.reporterId).sort(),
    ).toEqual([user.id, secondUser.id, thirdUser.id].sort());
  });

  it('approves an exact version row for a reviewer or admin and shows expert on that version', async () => {
    const db = await createTestDb();
    const reviewer = await createUser(db, 'senior-approve-reviewer@example.com', {
      role: 'reviewer',
    });
    const admin = await createUser(db, 'senior-approve-admin@example.com', {
      role: 'admin',
    });
    const normal = await createUser(db, 'senior-approve-normal@example.com');
    const english = await latestPublishedContent(db, 'auto-main-car-parts', 'en');
    const arabic = await latestPublishedContent(db, 'auto-main-car-parts', 'ar');

    await expect(
      approveLesson(normal.id, english.id, db),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
    await expect(
      approveLesson(reviewer.id, 'missing-content-id', db),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const approvedEnglish = await approveLesson(reviewer.id, english.id, db);
    expect(approvedEnglish.id).toBe(english.id);
    expect(approvedEnglish.trust).toBe('expert');
    expect(approvedEnglish.reviewedBy).toBe(reviewer.id);
    const unchangedArabic = await latestPublishedContent(db, 'auto-main-car-parts', 'ar');
    expect(unchangedArabic.id).toBe(arabic.id);
    expect(unchangedArabic.trust).toBe('general_ai');
    expect(unchangedArabic.reviewedBy).toBeNull();

    const approvedArabic = await approveLesson(admin.id, arabic.id, db);
    expect(approvedArabic.trust).toBe('expert');
    expect(approvedArabic.reviewedBy).toBe(admin.id);
    const englishLesson = await getLesson('auto-main-car-parts', 'en', normal.id, db);
    const arabicLesson = await getLesson('auto-main-car-parts', 'ar', normal.id, db);
    expect(englishLesson?.trust).toBe('expert');
    expect(arabicLesson?.trust).toBe('expert');
  });

  it('keeps expert for unchanged file content in both locales and resets only changed content', async () => {
    const db = await createTestDb();
    const reviewer = await createUser(db, 'senior-reseed@example.com', {
      role: 'reviewer',
    });
    const english = await latestPublishedContent(db, 'auto-main-car-parts', 'en');
    const arabic = await latestPublishedContent(db, 'auto-main-car-parts', 'ar');
    await approveLesson(reviewer.id, english.id, db);
    await approveLesson(reviewer.id, arabic.id, db);

    await loadAcademyContent(db);
    const keptEnglish = await latestPublishedContent(db, 'auto-main-car-parts', 'en');
    const keptArabic = await latestPublishedContent(db, 'auto-main-car-parts', 'ar');
    expect(keptEnglish.trust).toBe('expert');
    expect(keptEnglish.reviewedBy).toBe(reviewer.id);
    expect(keptArabic.trust).toBe('expert');
    expect(keptArabic.reviewedBy).toBe(reviewer.id);

    await db
      .update(schema.lessonContents)
      .set({ content: { ...arabic.content, intro: 'Changed Arabic intro.' } })
      .where(eq(schema.lessonContents.id, arabic.id));
    await loadAcademyContent(db);
    const resetArabic = await latestPublishedContent(db, 'auto-main-car-parts', 'ar');
    const stillEnglish = await latestPublishedContent(db, 'auto-main-car-parts', 'en');
    expect(resetArabic.trust).toBe('general_ai');
    expect(resetArabic.reviewedBy).toBeNull();
    expect(stillEnglish.trust).toBe('expert');
    expect(stillEnglish.reviewedBy).toBe(reviewer.id);
  });

  it('drops expert when the lesson editor publishes a new version after approval', async () => {
    const db = await createTestDb();
    const reviewer = await createUser(db, 'senior-editor-reviewer@example.com', {
      role: 'reviewer',
    });
    const admin = await createUser(db, 'senior-editor-admin@example.com', {
      role: 'admin',
    });
    const english = await latestPublishedContent(db, 'auto-main-car-parts', 'en');
    const arabic = await latestPublishedContent(db, 'auto-main-car-parts', 'ar');
    await approveLesson(reviewer.id, english.id, db);
    await approveLesson(reviewer.id, arabic.id, db);

    const editable = await getEditableLesson('auto-main-car-parts', db);
    const published = await publishLesson(
      'auto-main-car-parts',
      {
        title: structuredClone(editable.title),
        objectives: structuredClone(editable.objectives),
        content: structuredClone(editable.content),
        note: 'Fresh edit after expert approval',
      },
      admin.id,
      db,
    );
    expect(published.trust).toEqual({ en: 'general_ai', ar: 'general_ai' });
    const newEnglish = await latestPublishedContent(db, 'auto-main-car-parts', 'en');
    expect(newEnglish.id).not.toBe(english.id);
    expect(newEnglish.trust).toBe('general_ai');
    expect(newEnglish.reviewedBy).toBeNull();
    const newArabic = await latestPublishedContent(db, 'auto-main-car-parts', 'ar');
    expect(newArabic.id).not.toBe(arabic.id);
    expect(newArabic.trust).toBe('general_ai');
    const lesson = await getLesson('auto-main-car-parts', 'en', admin.id, db);
    expect(lesson?.trust).toBe('general_ai');
  });

  it('lists two practicals per level 1-2 module in every field, isolated copies, and empty invalid results', async () => {
    const db = await createTestDb();
    const courses = await db
      .select({
        id: schema.courses.id,
        slug: schema.courses.slug,
        categorySlug: schema.courses.categorySlug,
        level: schema.courses.level,
      })
      .from(schema.courses);
    const launchModules = courses.filter((course) => course.level <= 2);
    // At least the 28 launch modules of task 21; each field's syllabus file adds level 1-2
    // modules, and every one of them, in every field, needs its two practicals (review of
    // PR #4; all fields since the owner's decision of 21 December 2026).
    expect(launchModules.length).toBeGreaterThanOrEqual(28);
    for (const course of launchModules) {
      const byId = await listPracticals(course.id, db);
      const bySlug = await listPracticals(course.slug, db);
      expect(byId, course.slug).toHaveLength(2);
      expect(bySlug.map((item) => item.id)).toEqual(byId.map((item) => item.id));
      for (const practical of byId) {
        expect(practical.field).toBe(course.categorySlug);
        expect(practical.level).toBe(course.level);
        expect(practical.moduleSlug).toBe(course.slug);
        expect(practical.requiredPhotos.en.length).toBeGreaterThan(0);
        expect(practical.markingList.en.length).toBeGreaterThanOrEqual(3);
        expect(practical.markingList.en.length).toBeLessThanOrEqual(5);
      }
    }
    const sample = await listPracticals('auto-l1-basics', db);
    sample[0]!.title.en = 'Changed by caller';
    sample[0]!.markingList.en.push('Changed');
    const again = await listPracticals('auto-l1-basics', db);
    expect(again[0]!.title.en).not.toBe('Changed by caller');
    expect(again[0]!.markingList.en.length).toBeLessThan(6);
    expect(await listPracticals('no-such-module', db)).toEqual([]);
    expect(await listPracticals('   ', db)).toEqual([]);
    expect(await listPracticals(42 as unknown as string, db)).toEqual([]);
  });

  it('recommends project and interest lessons, hides completed projects, and isolates users', async () => {
    const db = await createTestDb();
    const projectUser = await createUser(db, 'senior-rec-project@example.com', {
      interests: ['automotive'],
    });
    await db.insert(schema.projects).values({
      id: crypto.randomUUID(),
      userId: projectUser.id,
      categorySlug: 'plumbing',
      title: 'Replace the kitchen pump',
      kind: 'repair',
      status: 'active',
    });
    const recommended = await listRecommendedLessons(projectUser, 6, db);
    expect(recommended[0]?.categorySlug).toBe('plumbing');
    expect(recommended[0]?.recommendationReason).toBe('project');
    expect(recommended[0]?.projectTitle).toBe('Replace the kitchen pump');
    expect(recommended[0]?.projectId).toBeTruthy();
    expect(
      recommended.some(
        (item) =>
          item.categorySlug === 'automotive' &&
          item.recommendationReason === 'interest' &&
          item.inUserInterests,
      ),
    ).toBe(true);
    expect(enAcademy.landing.workingOnProject).toBe(
      'You are working on {project}. This lesson helps.',
    );
    expect(arAcademy.landing.workingOnProject).toContain('{project}');
    expect(arAcademy.landing.workingOnProject).not.toContain('You are working on');

    const otherUser = await createUser(db, 'senior-rec-other@example.com');
    const otherRecommended = await listRecommendedLessons(otherUser, 6, db);
    expect(
      otherRecommended.some((item) => item.recommendationReason === 'project'),
    ).toBe(false);
    expect(
      otherRecommended.some((item) => item.projectTitle === 'Replace the kitchen pump'),
    ).toBe(false);

    const completedUser = await createUser(db, 'senior-rec-completed@example.com');
    await db.insert(schema.projects).values({
      id: crypto.randomUUID(),
      userId: completedUser.id,
      categorySlug: 'plumbing',
      title: 'Old completed pump job',
      kind: 'repair',
      status: 'completed',
    });
    const completedRecommended = await listRecommendedLessons(completedUser, 6, db);
    expect(
      completedRecommended.some((item) => item.recommendationReason === 'project'),
    ).toBe(false);
    expect(completedRecommended[0]?.recommendationReason).toBe('next');

    expect(await listRecommendedLessons(otherUser, 0, db)).toEqual([]);

    const goalFallback = await createUser(db, 'senior-rec-goal@example.com');
    await db.insert(schema.projects).values({
      id: crypto.randomUUID(),
      userId: goalFallback.id,
      categorySlug: 'plumbing',
      title: '   ',
      goal: 'Stop a slow leak under the sink',
      kind: 'repair',
      status: 'active',
    });
    const fallbackRecommended = await listRecommendedLessons(goalFallback, 3, db);
    expect(fallbackRecommended[0]?.projectTitle).toBe('Stop a slow leak under the sink');
  });
});
