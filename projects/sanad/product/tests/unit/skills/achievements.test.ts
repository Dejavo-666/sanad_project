import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  getAchievementsForUser,
  getLearningRecord,
  getOwnedCertificateByCode,
  getPublicSkills,
  getSkillProfile,
  lookupPublicCertificate,
  setAchievementVisibility,
  syncAchievements,
} from '@/modules/skills/service';
import {
  buildMissingForNextLevel,
  type MissingContext,
} from '@/modules/skills/profile-missing';
import { formatPublicCode } from '@/modules/skills/rules';
import {
  markLevelDone,
  seedApprovedSubmission,
  seedSkillsUser,
  type SeededUser,
} from './helpers';

const TASK_ID = 'auto-l1-basics-tyre-sidewall-record';
const EN_STATEMENT =
  'Issued by Sanad. This is not a government licence or a recognised vocational qualification.';
const AR_STATEMENT =
  'صادرة عن سند. هذه ليست رخصة حكومية ولا مؤهلًا مهنيًا معترفًا به.';

describe('achievements, certificates and public skills', () => {
  let db: Db;
  let learner: SeededUser;
  let other: SeededUser;
  let reviewer: SeededUser;

  beforeEach(async () => {
    db = await createTestDb();
    learner = await seedSkillsUser(db, {
      email: 'achiever@example.com',
      name: 'Layla Mansour',
    });
    other = await seedSkillsUser(db, { email: 'other-achiever@example.com' });
    reviewer = await seedSkillsUser(db, {
      email: 'achievement-reviewer@example.com',
      role: 'reviewer',
    });
  });

  afterEach(async () => {
    // No temporary files are created by these tests.
  });

  it('records tested-out modules as tested out, finished modules as finished, and level achievements idempotently', async () => {
    await markLevelDone(db, learner.id, 'automotive', 1, 'tested_out');
    const firstSync = await syncAchievements(learner.id, { db });
    expect(firstSync).toBeGreaterThan(0);
    const rowsAfterFirst = await db
      .select()
      .from(schema.achievements)
      .where(eq(schema.achievements.userId, learner.id));
    const courseRows = rowsAfterFirst.filter((row) => row.kind === 'course');
    expect(courseRows.length).toBeGreaterThan(0);
    for (const row of courseRows) {
      expect(row.data.status).toBe('tested_out');
      expect(row.publicCode).toMatch(/^[A-HJ-KM-NP-Z2-9]{12}$/);
    }
    expect(
      rowsAfterFirst.some(
        (row) => row.kind === 'skill' && row.refId === 'automotive:1',
      ),
    ).toBe(true);
    const secondSync = await syncAchievements(learner.id, { db });
    expect(secondSync).toBe(0);
    const rowsAfterSecond = await db
      .select()
      .from(schema.achievements)
      .where(eq(schema.achievements.userId, learner.id));
    expect(rowsAfterSecond).toHaveLength(rowsAfterFirst.length);
    expect(new Set(rowsAfterSecond.map((row) => row.publicCode)).size).toBe(
      rowsAfterSecond.length,
    );

    const record = await getLearningRecord(learner.id, 'en', { db });
    expect(record.modulesFinished).toHaveLength(0);
    expect(record.modulesTestedOut.length).toBe(courseRows.length);
    expect(
      record.levelsDone.some((entry) => entry.refId === 'automotive:1'),
    ).toBe(true);
    expect(record.statement).toBe(EN_STATEMENT);

    const finisher = await seedSkillsUser(db, {
      email: 'finisher-skills@example.com',
    });
    await markLevelDone(db, finisher.id, 'automotive', 1, 'finished');
    await syncAchievements(finisher.id, { db });
    const finisherRecord = await getLearningRecord(finisher.id, 'en', { db });
    expect(finisherRecord.modulesFinished.length).toBeGreaterThan(0);
    expect(finisherRecord.modulesTestedOut.length).toBe(0);
    expect(
      finisherRecord.modulesFinished.every(
        (entry) => entry.courseStatus === 'finished',
      ),
    ).toBe(true);
  });

  it('issues a public code, verifies it case-insensitively, toggles it off, and hides withdrawn or unknown codes alike', async () => {
    const submissionId = await seedApprovedSubmission(
      db,
      learner.id,
      TASK_ID,
      reviewer.id,
    );
    await syncAchievements(learner.id, { db });
    const achievements = await getAchievementsForUser(learner.id, { db });
    const practical = achievements.find(
      (entry) => entry.kind === 'practical' && entry.refId === submissionId,
    )!;
    const code = practical.publicCode!;
    expect(code).toHaveLength(12);
    const messy = `${code.slice(0, 4).toLowerCase()} ${code.slice(4, 8)}-${code.slice(8)}`;
    const publicEn = await lookupPublicCertificate(messy, 'en', { db });
    expect(publicEn?.holderName).toBe('Layla Mansour');
    expect(publicEn?.codeFormatted).toBe(formatPublicCode(code));
    expect(publicEn?.statement).toBe(EN_STATEMENT);
    expect(publicEn?.reviewerCount).toBe(1);
    expect(publicEn?.kindKey).toBe('practical');
    const publicAr = await lookupPublicCertificate(code, 'ar', { db });
    expect(publicAr?.statement).toBe(AR_STATEMENT);

    await expect(
      setAchievementVisibility(
        other.id,
        { id: practical.id, public: false },
        { db },
      ),
    ).rejects.toMatchObject({ status: 404 });
    const hidden = await setAchievementVisibility(
      learner.id,
      { id: practical.id, public: false },
      { db },
    );
    expect(hidden.public).toBe(false);
    expect(await lookupPublicCertificate(code, 'en', { db })).toBeNull();
    const ownedHidden = await getOwnedCertificateByCode(
      learner.id,
      code,
      'en',
      { db },
    );
    expect(ownedHidden?.public).toBe(false);
    expect(
      await getOwnedCertificateByCode(other.id, code, 'en', { db }),
    ).toBeNull();

    await setAchievementVisibility(
      learner.id,
      { code: formatPublicCode(code), public: true },
      { db },
    );
    expect(await lookupPublicCertificate(code, 'en', { db })).not.toBeNull();

    await db
      .update(schema.achievements)
      .set({ revokedAt: new Date() })
      .where(eq(schema.achievements.id, practical.id));
    expect(await lookupPublicCertificate(code, 'en', { db })).toBeNull();

    expect(
      await lookupPublicCertificate('ABCDEFGH2345', 'en', { db }),
    ).toBeNull();
    expect(await lookupPublicCertificate('not-a-code', 'en', { db })).toBeNull();
    expect(await lookupPublicCertificate('', 'en', { db })).toBeNull();
  });

  it('returns public skill categories only when the holder makes their achievements public', async () => {
    const submissionId = await seedApprovedSubmission(
      db,
      learner.id,
      TASK_ID,
      reviewer.id,
    );
    await syncAchievements(learner.id, { db });
    const profile = await getSkillProfile(learner.id, { db });
    const achievement = profile.achievements.find(
      (entry) => entry.kind === 'practical' && entry.refId === submissionId,
    )!;
    const publicBefore = await getPublicSkills(learner.id, { db });
    expect(
      publicBefore.categories.some((entry) => entry.slug === 'automotive'),
    ).toBe(true);
    await setAchievementVisibility(
      learner.id,
      { id: achievement.id, public: false },
      { db },
    );
    const publicAfter = await getPublicSkills(learner.id, { db });
    expect(
      publicAfter.categories.some((entry) => entry.slug === 'automotive'),
    ).toBe(false);
  });

  it('builds missing next-step items with real counts and names modules without lessons', () => {
    const ctx: MissingContext = {
      categorySlug: 'electrical',
      categoryName: { en: 'Electrical', ar: 'الكهرباء' },
      fieldHref: '/academy/electrical',
      projectsNewHref: '/projects/new?category=electrical',
      modules: [
        {
          courseId: 'c1',
          id: 'c1',
          courseSlug: 'elec-l1-safety-foundations',
          slug: 'elec-l1-safety-foundations',
          categorySlug: 'electrical',
          level: 1,
          title: { en: 'Safety foundations', ar: 'أساسيات السلامة' },
          totalLessons: 3,
          writtenLessons: 0,
          finishedLessons: 0,
          allLessonsFinished: false,
          finished: false,
          testedOut: false,
          testPassed: false,
          bestTestScore: null,
          testAttempts: 0,
          testQuestionCount: 0,
          testAvailable: false,
        },
      ],
      levelsDone: { '1': false, '2': false, '3': false, '4': false },
      finishedLessons: 3,
      startedProjects: 1,
      completedProjects: 2,
      solvedProjects: 1,
      approvedPracticals: 0,
      approvedTaskIds: new Set<string>(),
    };
    const beginnerMissing = buildMissingForNextLevel('beginner', ctx);
    expect(
      beginnerMissing.some(
        (item) =>
          item.key === 'module_not_written' &&
          item.moduleTitle?.en === 'Safety foundations',
      ),
    ).toBe(true);
    const developingMissing = buildMissingForNextLevel('developing', ctx);
    expect(
      developingMissing.some(
        (item) => item.key === 'solved_project' && item.count === 1,
      ),
    ).toBe(true);
    const intermediateMissing = buildMissingForNextLevel('intermediate', ctx);
    expect(
      intermediateMissing.some(
        (item) => item.key === 'solved_project' && item.count === 3,
      ),
    ).toBe(true);
    expect(
      intermediateMissing.some(
        (item) => item.key === 'approved_practical' && item.count === 1,
      ),
    ).toBe(true);
  });

  it('exports the skills account data without any precheck field', async () => {
    const submissionId = await seedApprovedSubmission(
      db,
      learner.id,
      TASK_ID,
      reviewer.id,
    );
    await db
      .update(schema.practicalSubmissions)
      .set({ precheck: { summary: 'secret reviewer precheck' } })
      .where(eq(schema.practicalSubmissions.id, submissionId));
    const { exportUserSkillData } = await import('@/modules/skills/service');
    const exported = await exportUserSkillData(learner.id, { db });
    const serialized = JSON.stringify(exported);
    expect(serialized).not.toContain('secret reviewer precheck');
    expect(exported.submissions).toHaveLength(1);
  });
});
