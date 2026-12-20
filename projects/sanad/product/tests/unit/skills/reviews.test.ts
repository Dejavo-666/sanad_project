import fs from 'node:fs/promises';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  createReviewDecisionPostRoute,
  createReviewQueueGetRoute,
} from '@/modules/skills/http';
import { listPracticalDefinitions } from '@/modules/skills/practical-definitions';
import {
  decideSubmission,
  getLearningRecord,
  getPublicSkills,
  getReviewSubmission,
  getSkillProfile,
  listReviewQueue,
  lookupPublicCertificate,
  setAchievementVisibility,
  submitPractical,
  withdrawSubmission,
} from '@/modules/skills/service';
import { LocalStorage } from '@/server/storage';
import {
  createEvidenceImages,
  createTestStorage,
  makeSkillsSessionUser,
  markLevelDone,
  seedSkillsUser,
  seedSolvedProjects,
  type SeededUser,
} from './helpers';

const ORIGIN = 'http://localhost:3000';
const TASK_ID = 'auto-l1-basics-tyre-sidewall-record';

function markingFor(taskId: string) {
  const task = listPracticalDefinitions().find((entry) => entry.id === taskId);
  if (!task) throw new Error(`Missing definition ${taskId}`);
  return task.markingList.en.map((_, index) => ({
    index,
    result: 'met' as const,
  }));
}

describe('practical review decisions and withdrawal', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;
  let storageDir: string;
  let storage: LocalStorage;
  let learner: SeededUser;
  let reviewerA: SeededUser;
  let reviewerB: SeededUser;
  let adminLearner: SeededUser;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET =
      'sanad-skills-review-test-secret-0123456789abcdef';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    db = await createTestDb();
    const storageInfo = await createTestStorage();
    storageDir = storageInfo.dir;
    storage = storageInfo.storage;
    learner = await seedSkillsUser(db, { email: 'learner-r@example.com' });
    reviewerA = await seedSkillsUser(db, {
      email: 'reviewer-a@example.com',
      role: 'reviewer',
      name: 'Reviewer One',
    });
    reviewerB = await seedSkillsUser(db, {
      email: 'reviewer-b@example.com',
      role: 'reviewer',
      name: 'Reviewer Two',
    });
    adminLearner = await seedSkillsUser(db, {
      email: 'admin-learner@example.com',
      role: 'admin',
      name: 'Admin Learner',
    });
  });

  afterEach(async () => {
    await fs.rm(storageDir, { recursive: true, force: true });
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  async function submitFor(user: SeededUser, taskId = TASK_ID) {
    const images = await createEvidenceImages(db, storage, user.id, 2);
    return submitPractical(
      user.id,
      taskId,
      {
        uploadIds: images,
        notes:
          'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V: 205 mm wide, sidewall 55% of the width, radial, fits a 16-inch rim, load index 91, speed rating V. The DOT code ends 2319, so it was made in week 23 of 2019.',
        ownWorkConfirmed: true,
      },
      { db },
    );
  }

  it('enforces marking, feedback, role, self-review, one decision at a time, and logs decisions', async () => {
    const submission = await submitFor(learner);

    await expect(
      decideSubmission(
        reviewerA.id,
        submission.id,
        { decision: 'approved', marking: [] },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      decideSubmission(
        reviewerA.id,
        submission.id,
        {
          decision: 'approved',
          marking: [
            { index: 0, result: 'met' },
            { index: 0, result: 'met' },
          ],
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      decideSubmission(
        reviewerA.id,
        submission.id,
        { decision: 'returned', feedback: '  too short  ' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      decideSubmission(
        learner.id,
        submission.id,
        { decision: 'returned', feedback: 'This is not allowed for a learner.' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });

    const returned = await decideSubmission(
      reviewerA.id,
      submission.id,
      {
        decision: 'returned',
        feedback:
          'The date code is cut off at the right edge of the close-up. Retake it so all four digits can be read.',
      },
      { db },
    );
    expect(returned.status).toBe('returned');
    await expect(
      decideSubmission(
        reviewerB.id,
        submission.id,
        { decision: 'approved', marking: markingFor(TASK_ID) },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    const reviews = await db
      .select()
      .from(schema.practicalReviews)
      .where(eq(schema.practicalReviews.submissionId, submission.id));
    expect(reviews).toHaveLength(1);
    expect(reviews[0]?.decision).toBe('returned');
    expect(reviews[0]?.feedback).toContain('date code is cut off');

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(
        and(
          eq(schema.auditLog.action, 'practical_reviewed'),
          eq(schema.auditLog.target, `practical:${submission.id}`),
        ),
      );
    expect(audits).toHaveLength(1);
    expect(audits[0]?.actorId).toBe(reviewerA.id);
    expect(audits[0]?.data.decision).toBe('returned');

    const second = await submitFor(learner);
    const results = await Promise.allSettled([
      decideSubmission(
        reviewerA.id,
        second.id,
        { decision: 'approved', marking: markingFor(TASK_ID) },
        { db },
      ),
      decideSubmission(
        reviewerB.id,
        second.id,
        { decision: 'approved', marking: markingFor(TASK_ID) },
        { db },
      ),
    ]);
    expect(
      results.filter((entry) => entry.status === 'fulfilled'),
    ).toHaveLength(1);
    expect(
      results.filter((entry) => entry.status === 'rejected'),
    ).toHaveLength(1);
    const decisionRows = await db
      .select()
      .from(schema.practicalReviews)
      .where(eq(schema.practicalReviews.submissionId, second.id));
    expect(decisionRows).toHaveLength(1);
    expect(decisionRows[0]?.decision).toBe('approved');

    const adminSubmission = await submitFor(adminLearner);
    await expect(
      decideSubmission(
        adminLearner.id,
        adminSubmission.id,
        { decision: 'approved', marking: markingFor(TASK_ID) },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });

    const selfRoute = createReviewDecisionPostRoute({
      db,
      getSession: async () => makeSkillsSessionUser(adminLearner),
    });
    const selfResponse = await selfRoute(
      new Request(
        `${ORIGIN}/api/admin/reviews/${adminSubmission.id}/decision`,
        {
          method: 'POST',
          headers: {
            Origin: ORIGIN,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            decision: 'approved',
            marking: markingFor(TASK_ID),
          }),
        },
      ),
      { params: Promise.resolve({ id: adminSubmission.id }) },
    );
    expect(selfResponse.status).toBe(403);
    const selfBody = (await selfResponse.json()) as {
      error?: { details?: { reason?: string } };
    };
    expect(selfBody.error?.details?.reason).toBe('self_review');

    const queueAsLearner = createReviewQueueGetRoute({
      db,
      getSession: async () => makeSkillsSessionUser(learner),
    });
    const queueResponse = await queueAsLearner(
      new Request(`${ORIGIN}/api/admin/reviews`),
    );
    expect(queueResponse.status).toBe(403);
  });

  it('lists the review queue oldest first and shows submission details to reviewers', async () => {
    const older = await submitFor(learner);
    const newer = await submitFor(adminLearner);
    await db
      .update(schema.practicalSubmissions)
      .set({ createdAt: new Date('2026-12-19T08:00:00Z') })
      .where(eq(schema.practicalSubmissions.id, older.id));
    await db
      .update(schema.practicalSubmissions)
      .set({ createdAt: new Date('2026-12-19T09:00:00Z') })
      .where(eq(schema.practicalSubmissions.id, newer.id));
    const queue = await listReviewQueue({ db });
    expect(queue.map((entry) => entry.id)).toEqual([older.id, newer.id]);
    expect(queue[0]?.uploadIds).toHaveLength(2);
    expect(queue[0]?.learnerName).toBe(learner.name);
    const detail = await getReviewSubmission(older.id, { db });
    expect(detail.uploadIds).toHaveLength(2);
    expect(detail.decisions).toEqual([]);
  });

  it('withdraws an approval, revokes the achievement, lowers the level and stops verification', async () => {
    await markLevelDone(db, learner.id, 'automotive', 1);
    await markLevelDone(db, learner.id, 'automotive', 2);
    await markLevelDone(db, learner.id, 'automotive', 3);
    await seedSolvedProjects(db, learner.id, 'automotive-brakes', 4);
    const submission = await submitFor(learner);
    await decideSubmission(
      reviewerA.id,
      submission.id,
      { decision: 'approved', marking: markingFor(TASK_ID) },
      { db },
    );
    const before = await getSkillProfile(learner.id, { db });
    const automotiveBefore = before.categories.find(
      (category) => category.slug === 'automotive',
    )!;
    expect(automotiveBefore.level).toBe('advanced');
    expect(automotiveBefore.projects.solved).toBe(4);
    const practicalAchievement = before.achievements.find(
      (entry) => entry.kind === 'practical' && entry.refId === submission.id,
    )!;
    expect(practicalAchievement.publicCode).toMatch(/^[A-HJ-KM-NP-Z2-9]{12}$/);
    const code = practicalAchievement.publicCode!;
    expect(await lookupPublicCertificate(code, 'en', { db })).not.toBeNull();

    await expect(
      withdrawSubmission(
        learner.id,
        submission.id,
        { reason: 'Learner cannot withdraw' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
    await expect(
      withdrawSubmission(
        reviewerA.id,
        submission.id,
        { reason: '   ' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

    const withdrawn = await withdrawSubmission(
      reviewerA.id,
      submission.id,
      { reason: 'The close-up was taken from a different car.' },
      { db },
    );
    expect(withdrawn.status).toBe('withdrawn');
    await expect(
      withdrawSubmission(
        reviewerB.id,
        submission.id,
        { reason: 'Second withdrawal should conflict.' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    const after = await getSkillProfile(learner.id, { db });
    const automotiveAfter = after.categories.find(
      (category) => category.slug === 'automotive',
    )!;
    expect(automotiveAfter.level).toBe('intermediate');
    const revoked = after.achievements.find(
      (entry) => entry.id === practicalAchievement.id,
    )!;
    expect(revoked.revokedAt).not.toBeNull();
    expect(await lookupPublicCertificate(code, 'en', { db })).toBeNull();
    const record = await getLearningRecord(learner.id, 'en', { db });
    expect(
      record.practicalsWithdrawn.some((entry) => entry.id === revoked.id),
    ).toBe(true);
    expect(
      record.practicalsApproved.some((entry) => entry.id === revoked.id),
    ).toBe(false);

    const resubmitted = await submitFor(learner);
    expect(resubmitted.status).toBe('submitted');
  });

  it('shows competency demonstrated only after three approvals including level 2 and two reviewers', async () => {
    const tasks = [
      'auto-l1-basics-dashboard-warning-survey',
      'auto-l1-routine-tyre-condition-walkaround',
      'auto-l2-brakes-cooling-tread-depth-photo',
    ] as const;
    const first = await submitFor(learner, tasks[0]);
    await decideSubmission(
      reviewerA.id,
      first.id,
      { decision: 'approved', marking: markingFor(tasks[0]) },
      { db },
    );
    const second = await submitFor(learner, tasks[1]);
    await decideSubmission(
      reviewerA.id,
      second.id,
      { decision: 'approved', marking: markingFor(tasks[1]) },
      { db },
    );
    const beforeProfile = await getSkillProfile(learner.id, { db });
    const beforeAuto = beforeProfile.categories.find(
      (category) => category.slug === 'automotive',
    )!;
    expect(beforeAuto.competency.demonstrated).toBe(false);

    const third = await submitFor(learner, tasks[2]);
    await decideSubmission(
      reviewerB.id,
      third.id,
      { decision: 'approved', marking: markingFor(tasks[2]) },
      { db },
    );
    const profile = await getSkillProfile(learner.id, { db });
    const automotive = profile.categories.find(
      (category) => category.slug === 'automotive',
    )!;
    expect(automotive.competency.demonstrated).toBe(true);
    expect(automotive.competency.distinctReviewers).toBe(2);
    expect(automotive.competency.hasLevel2OrAbove).toBe(true);
    expect(automotive.competency.tasks).toHaveLength(3);
    const names = automotive.competency.tasks.map((task) => task.title.en);
    expect(names).toContain(
      'Survey the dashboard warning symbols in your car',
    );
    expect(names).toContain(
      'Measure and photograph tyre tread on all four wheels',
    );

    const publicBefore = await getPublicSkills(learner.id, { db });
    expect(publicBefore.categories.map((entry) => entry.slug)).toContain(
      'automotive',
    );
    for (const entry of profile.achievements.filter(
      (achievement) =>
        achievement.kind === 'practical' ||
        (achievement.field === 'automotive' && achievement.kind === 'skill'),
    )) {
      await setAchievementVisibility(
        learner.id,
        { id: entry.id, public: false },
        { db },
      );
    }
    const publicAfter = await getPublicSkills(learner.id, { db });
    expect(publicAfter.categories.map((entry) => entry.slug)).not.toContain(
      'automotive',
    );
  });
});
