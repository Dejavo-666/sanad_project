import crypto from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  getAchievementsForUser,
  getLearningRecord,
  getOwnedCertificateByCode,
  syncAchievements,
} from '@/modules/skills/service';
import { markLevelDone, seedSkillsUser } from './helpers';

const AUTOMOTIVE = 'automotive';

describe('senior skills fix a2: factual achievement dates and updates', () => {
  let db: Db;

  beforeAll(async () => {
    db = await createTestDb();
  });

  it('dates a finished module and its level certificate from the real completion date, ignoring an earlier failed test attempt', async () => {
    const user = await seedSkillsUser(db);
    const completedAt = new Date('2026-05-04T09:00:00.000Z');
    const marked = await markLevelDone(db, user.id, AUTOMOTIVE, 1, {
      mode: 'finished',
      at: completedAt,
    });
    expect(marked.length).toBeGreaterThan(0);
    await db.insert(schema.courseTests).values({
      id: crypto.randomUUID(),
      userId: user.id,
      courseId: marked[0]!.courseId,
      locale: 'en',
      questionRefs: { seed: 'senior-fix-a2', questions: [] },
      score: 40,
      passed: false,
      createdAt: new Date('2026-04-01T08:00:00.000Z'),
      submittedAt: new Date('2026-04-01T08:00:00.000Z'),
    });
    await syncAchievements(user.id, { db });
    const achievements = await getAchievementsForUser(user.id, { db });
    const courseAchievements = achievements.filter(
      (entry) => entry.kind === 'course',
    );
    expect(courseAchievements.length).toBe(marked.length);
    for (const entry of courseAchievements) {
      expect(entry.courseStatus).toBe('finished');
      expect(entry.data.earnedAt).toBe(completedAt.toISOString());
    }
    const courseCertificate = await getOwnedCertificateByCode(
      user.id,
      courseAchievements[0]!.publicCode!,
      'en',
      { db },
    );
    expect(courseCertificate?.kindKey).toBe('course_finished');
    expect(courseCertificate?.date.slice(0, 10)).toBe('2026-05-04');

    const levelAchievement = achievements.find(
      (entry) => entry.kind === 'skill' && entry.refId === `${AUTOMOTIVE}:1`,
    )!;
    expect(levelAchievement).toBeDefined();
    expect(levelAchievement.data.earnedAt).toBe(completedAt.toISOString());
    const levelCertificate = await getOwnedCertificateByCode(
      user.id,
      levelAchievement.publicCode!,
      'en',
      { db },
    );
    expect(levelCertificate?.date.slice(0, 10)).toBe('2026-05-04');
  });

  it('updates a tested-out module certificate to finished with the later completion date and keeps its public code', async () => {
    const user = await seedSkillsUser(db);
    await markLevelDone(db, user.id, AUTOMOTIVE, 1, {
      mode: 'tested_out',
      at: new Date('2026-03-10T10:00:00.000Z'),
    });
    await syncAchievements(user.id, { db });
    const before = await getAchievementsForUser(user.id, { db });
    const courseBefore = before.find((entry) => entry.kind === 'course')!;
    expect(courseBefore.courseStatus).toBe('tested_out');
    expect(courseBefore.publicCode).toBeTruthy();
    const certificateBefore = await getOwnedCertificateByCode(
      user.id,
      courseBefore.publicCode!,
      'en',
      { db },
    );
    expect(certificateBefore?.kindKey).toBe('course_tested_out');
    expect(certificateBefore?.date.slice(0, 10)).toBe('2026-03-10');

    await markLevelDone(db, user.id, AUTOMOTIVE, 1, {
      mode: 'finished',
      at: new Date('2026-04-02T10:00:00.000Z'),
    });
    await syncAchievements(user.id, { db });
    await syncAchievements(user.id, { db });
    const after = await getAchievementsForUser(user.id, { db });
    expect(after).toHaveLength(before.length);
    const courseAfter = after.find((entry) => entry.id === courseBefore.id)!;
    expect(courseAfter).toBeDefined();
    expect(courseAfter.publicCode).toBe(courseBefore.publicCode);
    expect(courseAfter.courseStatus).toBe('finished');
    expect(courseAfter.data.earnedAt).toBe('2026-04-02T10:00:00.000Z');
    const certificateAfter = await getOwnedCertificateByCode(
      user.id,
      courseAfter.publicCode!,
      'en',
      { db },
    );
    expect(certificateAfter?.kindKey).toBe('course_finished');
    expect(certificateAfter?.date.slice(0, 10)).toBe('2026-04-02');
    const record = await getLearningRecord(user.id, 'en', { db });
    expect(
      record.modulesFinished.some((entry) => entry.id === courseBefore.id),
    ).toBe(true);
    expect(record.modulesTestedOut).toHaveLength(0);
  });

  it('keeps a tested-out module date on the first passing test when the test is retaken later', async () => {
    const user = await seedSkillsUser(db);
    const firstPassAt = new Date('2026-03-10T10:00:00.000Z');
    const marked = await markLevelDone(db, user.id, AUTOMOTIVE, 1, {
      mode: 'tested_out',
      at: firstPassAt,
    });
    expect(marked.length).toBeGreaterThan(0);
    await syncAchievements(user.id, { db });
    const courseId = marked[0]!.courseId;
    await db.insert(schema.courseTests).values({
      id: crypto.randomUUID(),
      userId: user.id,
      courseId,
      locale: 'en',
      questionRefs: { seed: 'senior-fix-a2-retake', questions: [] },
      score: 100,
      passed: true,
      createdAt: new Date('2026-05-05T10:00:00.000Z'),
      submittedAt: new Date('2026-05-05T10:00:00.000Z'),
    });
    await syncAchievements(user.id, { db });
    const achievements = await getAchievementsForUser(user.id, { db });
    const courseAchievement = achievements.find(
      (entry) => entry.kind === 'course' && entry.refId === courseId,
    )!;
    expect(courseAchievement.courseStatus).toBe('tested_out');
    expect(courseAchievement.data.earnedAt).toBe(firstPassAt.toISOString());
  });
});
