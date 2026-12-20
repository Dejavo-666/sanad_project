import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import {
  getAchievementsForUser,
  getPublicSkills,
  getSkillProfile,
  setAchievementVisibility,
} from '@/modules/skills/service';
import {
  getPracticalTask,
  markLevelDone,
  restoreEnv,
  seedApprovedSubmission,
  seedSkillsUser,
  setupScriptedEnv,
  tasksForField,
  type SavedEnv,
} from './helpers';

// Review item 2: getPublicSkills (task 25's public profile) never carries
// reviewer user ids or a practical certificate its holder switched off.
describe('public skills shape', () => {
  let db: Db;
  let saved: SavedEnv;
  const AUTOMOTIVE = 'automotive';

  beforeAll(async () => {
    saved = setupScriptedEnv();
    db = await createTestDb();
  });

  afterAll(() => {
    restoreEnv(saved);
  });

  it('keeps a hidden practical and every reviewer id out while the category stays public', async () => {
    const learner = await seedSkillsUser(db, { name: 'Huda Nasser' });
    const reviewerA = await seedSkillsUser(db, { role: 'reviewer' });
    const reviewerB = await seedSkillsUser(db, { role: 'admin' });
    const [hiddenTask, shownTask] = tasksForField(AUTOMOTIVE);
    const marked = await markLevelDone(db, learner.id, AUTOMOTIVE, 1, {
      mode: 'finished',
    });
    expect(marked.length).toBeGreaterThan(0);
    const hiddenSubmission = await seedApprovedSubmission(
      db,
      learner.id,
      hiddenTask!.id,
      reviewerA.id,
    );
    const shownSubmission = await seedApprovedSubmission(
      db,
      learner.id,
      shownTask!.id,
      reviewerB.id,
    );
    await getSkillProfile(learner.id, { db });

    const achievements = await getAchievementsForUser(learner.id, { db });
    const course = achievements.find(
      (entry) => entry.kind === 'course' && entry.courseStatus === 'finished',
    );
    expect(course?.public).toBe(true);
    const hidden = achievements.find(
      (entry) => entry.kind === 'practical' && entry.refId === hiddenSubmission,
    )!;
    const shown = achievements.find(
      (entry) => entry.kind === 'practical' && entry.refId === shownSubmission,
    )!;
    expect(hidden.publicCode).toBeTruthy();
    expect(shown.publicCode).toBeTruthy();
    await setAchievementVisibility(
      learner.id,
      { id: hidden.id, public: false },
      { db },
    );

    const result = await getPublicSkills(learner.id, { db });
    const automotive = result.categories.find(
      (entry) => entry.slug === AUTOMOTIVE,
    );
    expect(automotive).toBeDefined();

    const text = JSON.stringify(result);
    const hiddenDefinition = getPracticalTask(hiddenTask!.id);
    expect(text).not.toContain(hiddenDefinition.title.en);
    expect(text).not.toContain(hiddenDefinition.title.ar);
    expect(text).not.toContain(hidden.publicCode!);
    expect(text).not.toContain(reviewerA.id);
    expect(text).not.toContain(reviewerB.id);
    expect(text).not.toContain(learner.id);
    expect(text).not.toContain('reviewerIds');

    expect(automotive!.approvedTasks.map((task) => task.taskId)).toEqual([
      shownTask!.id,
    ]);
    expect(automotive!.approvedTasks[0]!.reviewerCount).toBe(1);
    expect(automotive!.approvedTasks[0]!.publicCode).toBe(shown.publicCode);
    expect(automotive!.competency.tasks.map((task) => task.taskId)).toEqual([
      shownTask!.id,
    ]);
    expect(automotive!.competency.distinctReviewers).toBe(1);
  });

  it('shows competency as demonstrated only when the public tasks alone still prove it', async () => {
    const learner = await seedSkillsUser(db);
    const reviewerA = await seedSkillsUser(db, { role: 'reviewer' });
    const reviewerB = await seedSkillsUser(db, { role: 'reviewer' });
    const tasks = tasksForField(AUTOMOTIVE);
    const level2 = tasks.find((task) => task.level >= 2)!;
    const level1 = tasks.filter((task) => task.level === 1).slice(0, 2);
    const ids = [level2, ...level1].map((task) => task.id);
    const reviewers = [reviewerA.id, reviewerB.id, reviewerA.id];
    const submissions: string[] = [];
    for (const [index, taskId] of ids.entries()) {
      submissions.push(
        await seedApprovedSubmission(db, learner.id, taskId, reviewers[index]!),
      );
    }
    const profile = await getSkillProfile(learner.id, { db });
    const owner = profile.categories.find((entry) => entry.slug === AUTOMOTIVE)!;
    expect(owner.competency.demonstrated).toBe(true);

    let result = await getPublicSkills(learner.id, { db });
    let automotive = result.categories.find((entry) => entry.slug === AUTOMOTIVE)!;
    expect(automotive.competency.demonstrated).toBe(true);
    expect(automotive.competency.distinctReviewers).toBe(2);

    const level2Achievement = profile.achievements.find(
      (entry) => entry.kind === 'practical' && entry.refId === submissions[0],
    )!;
    await setAchievementVisibility(
      learner.id,
      { id: level2Achievement.id, public: false },
      { db },
    );
    result = await getPublicSkills(learner.id, { db });
    automotive = result.categories.find((entry) => entry.slug === AUTOMOTIVE)!;
    expect(automotive.competency.tasks).toHaveLength(2);
    expect(automotive.competency.hasLevel2OrAbove).toBe(false);
    expect(automotive.competency.demonstrated).toBe(false);
  });
});
