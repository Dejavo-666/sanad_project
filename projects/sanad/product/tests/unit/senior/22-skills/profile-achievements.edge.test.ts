import { beforeAll, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import { listPracticalDefinitions } from '@/modules/skills/practical-definitions';
import {
  buildCompetencyMissing,
  buildMissingForNextLevel,
  type MissingContext,
} from '@/modules/skills/profile-missing';
import {
  getAchievementsForUser,
  getLearningRecord,
  getOwnedCertificateByCode,
  getPublicSkills,
  getSkillProfile,
  setAchievementVisibility,
  syncAchievements,
  withdrawSubmission,
} from '@/modules/skills/service';
import {
  getPracticalTask,
  markLevelDone,
  seedApprovedSubmission,
  seedProject,
  seedProjectEvent,
  seedSkillsUser,
  tasksForField,
} from './helpers';

const AUTOMOTIVE = 'automotive';

function makeModules(
  categorySlug: string,
  entries: Array<{
    slug: string;
    level: 1 | 2 | 3 | 4;
    writtenLessons: number;
    finished?: boolean;
    testedOut?: boolean;
  }>,
) {
  return entries.map((entry, index) => ({
    courseId: `${categorySlug}-course-${index}`,
    id: `${categorySlug}-course-${index}`,
    courseSlug: entry.slug,
    slug: entry.slug,
    categorySlug,
    level: entry.level,
    title: {
      en: `Module ${entry.slug}`,
      ar: `الوحدة ${entry.slug}`,
    },
    totalLessons: Math.max(entry.writtenLessons, 1),
    writtenLessons: entry.writtenLessons,
    finishedLessons: entry.finished ? entry.writtenLessons : 0,
    allLessonsFinished: entry.finished ?? false,
    finished: entry.finished ?? false,
    testedOut: entry.testedOut ?? false,
    testPassed: (entry.finished ?? false) || (entry.testedOut ?? false),
    bestTestScore: null,
    testAttempts: 0,
    testQuestionCount: 0,
    testAvailable: false,
  }));
}

function baseContext(overrides: Partial<MissingContext> = {}): MissingContext {
  return {
    categorySlug: 'electrical',
    categoryName: { en: 'Electrical', ar: 'الكهرباء' },
    fieldHref: '/academy/electrical',
    projectsNewHref: '/projects/new?category=electrical',
    modules: [],
    levelsDone: { '1': false, '2': false, '3': false, '4': false },
    finishedLessons: 0,
    startedProjects: 0,
    completedProjects: 0,
    solvedProjects: 0,
    approvedPracticals: 0,
    approvedTaskIds: new Set<string>(),
    ...overrides,
  };
}

describe('senior skill profile facts', () => {
  let db: Db;

  beforeAll(async () => {
    db = await createTestDb();
  });

  it('counts subcategory projects in their top category and excludes drafts and other users', async () => {
    const user = await seedSkillsUser(db);
    const other = await seedSkillsUser(db);
    await seedProject(db, user.id, {
      categorySlug: 'automotive-brakes',
      status: 'completed',
      outcome: 'solved',
      title: 'Replace front pads and discs on my 2016 Hyundai Elantra',
    });
    await seedProject(db, user.id, {
      categorySlug: 'automotive-brakes',
      status: 'completed',
      outcome: 'partly',
      title: 'Bleed the brake lines after replacing a caliper',
    });
    await seedProject(db, user.id, {
      categorySlug: AUTOMOTIVE,
      status: 'active',
      outcome: null,
      title: 'Find the source of a squeak over speed bumps',
    });
    await seedProject(db, user.id, {
      categorySlug: AUTOMOTIVE,
      status: 'draft',
      outcome: null,
      title: 'Draft idea for an oil change',
    });
    await seedProject(db, other.id, {
      categorySlug: AUTOMOTIVE,
      status: 'completed',
      outcome: 'solved',
      title: 'Other learner solved a brake noise',
    });

    const profile = await getSkillProfile(user.id, { db });
    const automotive = profile.categories.find(
      (entry) => entry.slug === AUTOMOTIVE,
    )!;
    expect(automotive.projects).toEqual({ started: 3, completed: 2, solved: 1 });
    expect(automotive.level).toBe('beginner');
    expect(profile.experience.startedProjects).toBe(3);
    expect(profile.experience.completedProjects).toBe(2);
    expect(profile.experience.solvedProjects).toBe(1);
  });

  it('counts distinct UTC days with project events on the user own projects and never shows hours', async () => {
    const user = await seedSkillsUser(db);
    const other = await seedSkillsUser(db);
    const ownProject = await seedProject(db, user.id, {
      categorySlug: AUTOMOTIVE,
      status: 'active',
      outcome: null,
      title: 'Trace an intermittent dashboard warning light',
    });
    const otherProject = await seedProject(db, other.id, {
      categorySlug: AUTOMOTIVE,
      status: 'active',
      outcome: null,
      title: 'Other learner project with events',
    });
    await seedProjectEvent(db, ownProject, new Date('2026-05-01T00:15:00.000Z'));
    await seedProjectEvent(db, ownProject, new Date('2026-05-01T23:45:00.000Z'));
    await seedProjectEvent(db, ownProject, new Date('2026-05-02T00:05:00.000Z'));
    await seedProjectEvent(db, otherProject, new Date('2026-05-03T12:00:00.000Z'));

    const profile = await getSkillProfile(user.id, { db });
    expect(profile.experience.daysWorked).toBe(2);
    expect(Object.keys(profile.experience)).not.toContain('hours');
    expect(JSON.stringify(profile.experience).toLowerCase()).not.toContain('hours');
  });

  it('moves through levels only when every level fact is present', async () => {
    const user = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    await markLevelDone(db, user.id, AUTOMOTIVE, 1);
    let profile = await getSkillProfile(user.id, { db });
    let automotive = profile.categories.find(
      (entry) => entry.slug === AUTOMOTIVE,
    )!;
    expect(automotive.level).toBe('developing');

    await markLevelDone(db, user.id, AUTOMOTIVE, 2);
    await seedProject(db, user.id, {
      categorySlug: 'automotive-brakes',
      status: 'completed',
      outcome: 'solved',
    });
    await seedProject(db, user.id, {
      categorySlug: AUTOMOTIVE,
      status: 'completed',
      outcome: 'solved',
    });
    profile = await getSkillProfile(user.id, { db });
    automotive = profile.categories.find((entry) => entry.slug === AUTOMOTIVE)!;
    expect(automotive.level).toBe('intermediate');

    await markLevelDone(db, user.id, AUTOMOTIVE, 3);
    await seedProject(db, user.id, {
      categorySlug: AUTOMOTIVE,
      status: 'completed',
      outcome: 'solved',
    });
    await seedProject(db, user.id, {
      categorySlug: AUTOMOTIVE,
      status: 'completed',
      outcome: 'solved',
    });
    profile = await getSkillProfile(user.id, { db });
    automotive = profile.categories.find((entry) => entry.slug === AUTOMOTIVE)!;
    expect(automotive.level).toBe('intermediate');

    const task = tasksForField(AUTOMOTIVE)[0]!;
    await seedApprovedSubmission(db, user.id, task.id, reviewer.id);
    profile = await getSkillProfile(user.id, { db });
    automotive = profile.categories.find((entry) => entry.slug === AUTOMOTIVE)!;
    expect(automotive.level).toBe('advanced');
  });

  it('keeps a user with every lesson and module test finished but no project or practical at Developing', async () => {
    const user = await seedSkillsUser(db);
    for (const level of [1, 2, 3, 4]) {
      await markLevelDone(db, user.id, AUTOMOTIVE, level, {
        mode: 'tested_out',
      });
    }
    const profile = await getSkillProfile(user.id, { db });
    const automotive = profile.categories.find(
      (entry) => entry.slug === AUTOMOTIVE,
    )!;
    expect(automotive.level).toBe('developing');
    expect(profile.experience.completedProjects).toBe(0);
  });

  it('requires two distinct reviewers only when two reviewers other than the learner exist', async () => {
    const isolated = await createTestDb();
    const learner = await seedSkillsUser(isolated);
    const reviewerA = await seedSkillsUser(isolated, { role: 'reviewer' });
    const adminB = await seedSkillsUser(isolated, { role: 'admin' });
    const tasks = tasksForField(AUTOMOTIVE);
    const level2 = tasks.find((task) => task.level >= 2)!;
    const level1 = tasks.filter((task) => task.level === 1);
    const picked = [level1[0]!, level1[1]!, level2];

    for (const task of picked) {
      await seedApprovedSubmission(isolated, learner.id, task.id, reviewerA.id);
    }
    let profile = await getSkillProfile(learner.id, { db: isolated });
    let automotive = profile.categories.find(
      (entry) => entry.slug === AUTOMOTIVE,
    )!;
    expect(automotive.competency.requiredReviewers).toBe(2);
    expect(automotive.competency.distinctReviewers).toBe(1);
    expect(automotive.competency.demonstrated).toBe(false);

    const otherLearner = await seedSkillsUser(isolated);
    await seedApprovedSubmission(isolated, otherLearner.id, picked[0]!.id, reviewerA.id);
    await seedApprovedSubmission(isolated, otherLearner.id, picked[1]!.id, reviewerA.id);
    await seedApprovedSubmission(isolated, otherLearner.id, picked[2]!.id, adminB.id);
    profile = await getSkillProfile(otherLearner.id, { db: isolated });
    automotive = profile.categories.find(
      (entry) => entry.slug === AUTOMOTIVE,
    )!;
    expect(automotive.competency.demonstrated).toBe(true);
    expect(automotive.competency.distinctReviewers).toBe(2);

    // A fresh isolated database checks the one-reviewer case without the
    // reviewer and admin accounts created above.
    const singleDb = await createTestDb();
    const learnerWithReviewerRole = await seedSkillsUser(singleDb, {
      role: 'reviewer',
    });
    const onlyOtherReviewer = await seedSkillsUser(singleDb, {
      role: 'reviewer',
    });
    const singleTasks = tasksForField(AUTOMOTIVE);
    const singlePicked = [
      singleTasks.find((task) => task.level === 1)!,
      singleTasks.filter((task) => task.level === 1)[1]!,
      singleTasks.find((task) => task.level >= 2)!,
    ];
    for (const task of singlePicked) {
      await seedApprovedSubmission(
        singleDb,
        learnerWithReviewerRole.id,
        task.id,
        onlyOtherReviewer.id,
      );
    }
    const singleProfile = await getSkillProfile(learnerWithReviewerRole.id, {
      db: singleDb,
    });
    const singleAutomotive = singleProfile.categories.find(
      (entry) => entry.slug === AUTOMOTIVE,
    )!;
    expect(singleAutomotive.competency.requiredReviewers).toBe(1);
    expect(singleAutomotive.competency.distinctReviewers).toBe(1);
    expect(singleAutomotive.competency.demonstrated).toBe(true);
  }, 20_000); // builds two fresh databases (every migration twice); ~4 s alone, over 5 s under a full parallel run

  it('creates unique unambiguous codes and no duplicate rows under concurrent sync', async () => {
    const user = await seedSkillsUser(db);
    await markLevelDone(db, user.id, AUTOMOTIVE, 1);
    await Promise.all([
      syncAchievements(user.id, { db }),
      syncAchievements(user.id, { db }),
      getSkillProfile(user.id, { db }),
    ]);
    const achievements = await getAchievementsForUser(user.id, { db });
    expect(achievements.length).toBeGreaterThan(0);
    const refs = achievements.map((entry) => `${entry.kind}:${entry.refId}`);
    expect(new Set(refs).size).toBe(refs.length);
    const codes = achievements.map((entry) => entry.publicCode);
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) {
      expect(code).not.toBeNull();
      expect(code).toMatch(/^[A-HJ-KM-NP-Z2-9]{12}$/);
      expect(code).not.toMatch(/[01OIL]/);
    }
  });

  it('dates a module certificate from when the module was completed, not from when it was first synchronised', async () => {
    const user = await seedSkillsUser(db);
    const completedAt = new Date('2026-03-10T10:00:00.000Z');
    await markLevelDone(db, user.id, AUTOMOTIVE, 1, {
      mode: 'tested_out',
      at: completedAt,
    });
    await syncAchievements(user.id, { db });
    const achievements = await getAchievementsForUser(user.id, { db });
    const courseAchievement = achievements.find(
      (entry) => entry.kind === 'course',
    )!;
    expect(courseAchievement.publicCode).toBeTruthy();
    const certificate = await getOwnedCertificateByCode(
      user.id,
      courseAchievement.publicCode!,
      'en',
      { db },
    );
    expect(certificate).not.toBeNull();
    expect(certificate!.date.slice(0, 10)).toBe('2026-03-10');
  });

  it('records a module tested out and later finished as finished in the learning record', async () => {
    const user = await seedSkillsUser(db);
    await markLevelDone(db, user.id, AUTOMOTIVE, 1, {
      mode: 'tested_out',
      at: new Date('2026-03-10T10:00:00.000Z'),
    });
    await syncAchievements(user.id, { db });
    const testedRecord = await getLearningRecord(user.id, 'en', { db });
    expect(testedRecord.modulesTestedOut.length).toBeGreaterThan(0);
    expect(testedRecord.modulesFinished).toHaveLength(0);

    await markLevelDone(db, user.id, AUTOMOTIVE, 1, {
      mode: 'finished',
      at: new Date('2026-04-02T10:00:00.000Z'),
    });
    await syncAchievements(user.id, { db });
    const finishedRecord = await getLearningRecord(user.id, 'en', { db });
    expect(finishedRecord.modulesFinished.length).toBeGreaterThan(0);
    expect(finishedRecord.modulesTestedOut).toHaveLength(0);
  });

  it('returns only categories with public, unrevoked achievements and isolates other learners', async () => {
    const user = await seedSkillsUser(db);
    const other = await seedSkillsUser(db);
    await markLevelDone(db, user.id, AUTOMOTIVE, 1);
    await getSkillProfile(user.id, { db });
    let publicProfile = await getPublicSkills(user.id, { db });
    expect(publicProfile.categories.map((entry) => entry.slug)).toContain(
      AUTOMOTIVE,
    );
    const otherPublic = await getPublicSkills(other.id, { db });
    expect(otherPublic.categories.map((entry) => entry.slug)).not.toContain(
      AUTOMOTIVE,
    );

    const achievements = await getAchievementsForUser(user.id, { db });
    for (const entry of achievements) {
      await setAchievementVisibility(
        user.id,
        { id: entry.id, public: false },
        { db },
      );
    }
    publicProfile = await getPublicSkills(user.id, { db });
    expect(publicProfile.categories.map((entry) => entry.slug)).not.toContain(
      AUTOMOTIVE,
    );
  });

  it('removes a category from public skills when its only approval is withdrawn', async () => {
    const user = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const task = getPracticalTask(tasksForField(AUTOMOTIVE)[0]!.id);
    const submissionId = await seedApprovedSubmission(
      db,
      user.id,
      task.id,
      reviewer.id,
    );
    await getSkillProfile(user.id, { db });
    let publicProfile = await getPublicSkills(user.id, { db });
    expect(publicProfile.categories.map((entry) => entry.slug)).toContain(
      AUTOMOTIVE,
    );
    await withdrawSubmission(
      reviewer.id,
      submissionId,
      { reason: 'The evidence belonged to a different car.' },
      { db },
    );
    publicProfile = await getPublicSkills(user.id, { db });
    expect(publicProfile.categories.map((entry) => entry.slug)).not.toContain(
      AUTOMOTIVE,
    );
  });
});

describe('senior missing next-step lists', () => {
  it('lists both first options for a learner who has not started', () => {
    const items = buildMissingForNextLevel('not_started', baseContext());
    expect(items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'finish_lessons',
          count: 1,
          href: '/academy/electrical',
        }),
        expect.objectContaining({
          key: 'start_project',
          count: 1,
          href: '/projects/new?category=electrical',
        }),
      ]),
    );
  });

  it('lists real remaining counts, module links and unwritten modules for a beginner', () => {
    const ctx = baseContext({
      modules: makeModules('electrical', [
        { slug: 'elec-l1-safety-foundations', level: 1, writtenLessons: 2 },
        { slug: 'elec-l1-tools', level: 1, writtenLessons: 0 },
      ]),
      finishedLessons: 1,
      startedProjects: 1,
      completedProjects: 0,
    });
    const items = buildMissingForNextLevel('beginner', ctx);
    expect(items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'level',
          level: 1,
          href: '/academy/electrical#level-1',
        }),
        expect.objectContaining({
          key: 'module',
          moduleSlug: 'elec-l1-safety-foundations',
          href: '/academy/course/elec-l1-safety-foundations',
        }),
        expect.objectContaining({
          key: 'module_not_written',
          moduleSlug: 'elec-l1-tools',
        }),
        expect.objectContaining({ key: 'finish_lessons', count: 2 }),
        expect.objectContaining({ key: 'complete_project', count: 1 }),
      ]),
    );
  });

  it('uses remaining solved projects and unwritten level 2 modules for developing', () => {
    const ctx = baseContext({
      modules: makeModules('electrical', [
        {
          slug: 'elec-l1-safety-foundations',
          level: 1,
          writtenLessons: 2,
          testedOut: true,
        },
        {
          slug: 'elec-l2-circuits',
          level: 2,
          writtenLessons: 0,
        },
      ]),
      levelsDone: { '1': true, '2': false, '3': false, '4': false },
      finishedLessons: 4,
      solvedProjects: 1,
    });
    const items = buildMissingForNextLevel('developing', ctx);
    expect(items.some((item) => item.level === 1)).toBe(false);
    expect(items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'module_not_written',
          moduleSlug: 'elec-l2-circuits',
        }),
        expect.objectContaining({ key: 'solved_project', count: 1 }),
      ]),
    );
  });

  it('lists remaining solved projects, approved practical and links for intermediate', () => {
    const firstDefinition = listPracticalDefinitions().find(
      (entry) => entry.field === 'electrical',
    )!;
    const ctx = baseContext({
      modules: makeModules('electrical', [
        { slug: 'elec-l3-diagnostics', level: 3, writtenLessons: 0 },
      ]),
      levelsDone: { '1': true, '2': true, '3': false, '4': false },
      finishedLessons: 8,
      solvedProjects: 1,
      approvedPracticals: 0,
      approvedTaskIds: new Set([firstDefinition.id]),
    });
    const items = buildMissingForNextLevel('intermediate', ctx);
    expect(items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ key: 'level', level: 3 }),
        expect.objectContaining({
          key: 'module_not_written',
          moduleSlug: 'elec-l3-diagnostics',
        }),
        expect.objectContaining({ key: 'solved_project', count: 3 }),
        expect.objectContaining({
          key: 'approved_practical',
          count: 1,
          href: expect.stringMatching(/^\/skills\/record\?task=/),
        }),
      ]),
    );
  });

  it('names the missing competency tasks, level 2 task and reviewers with working links', () => {
    const definitions = listPracticalDefinitions().filter(
      (entry) => entry.field === 'electrical',
    );
    const level1Tasks = definitions.filter((entry) => entry.level === 1);
    const level2Task = definitions.find((entry) => entry.level >= 2)!;
    const ctx = baseContext({
      approvedTaskIds: new Set([level1Tasks[0]!.id]),
    });
    const items = buildCompetencyMissing(
      {
        demonstrated: false,
        approvedTaskCount: 1,
        hasLevel2OrAbove: false,
        distinctReviewers: 1,
        requiredReviewers: 2,
        requiredApprovedTasks: 3,
      },
      ctx,
    );
    const remainingTask = items.find((item) => item.key === 'approved_practical')!;
    expect(remainingTask.count).toBe(2);
    expect(remainingTask.href).toContain('/skills/record?task=');
    expect(remainingTask.href).not.toContain(level1Tasks[0]!.id);
    const level2 = items.find((item) => item.key === 'practical_level2')!;
    expect(decodeURIComponent(level2.href)).toContain(level2Task.id);
    const reviewers = items.find((item) => item.key === 'reviewers')!;
    expect(reviewers.count).toBe(1);
    expect(
      buildCompetencyMissing(
        {
          demonstrated: true,
          approvedTaskCount: 3,
          hasLevel2OrAbove: true,
          distinctReviewers: 2,
          requiredReviewers: 2,
          requiredApprovedTasks: 3,
        },
        ctx,
      ),
    ).toEqual([]);
  });

});
