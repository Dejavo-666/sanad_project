import crypto from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  createAchievementVisibilityPatchRoute,
  createAchievementsGetRoute,
  createPracticalSubmissionGetRoute,
  createPracticalSubmissionsGetRoute,
  createPracticalSubmitPostRoute,
  createReviewDecisionPostRoute,
  createReviewDetailGetRoute,
  createReviewQueueGetRoute,
  createReviewWithdrawPostRoute,
  createSkillsGetRoute,
} from '@/modules/skills/http';
import {
  getAchievementsForUser,
  lookupPublicCertificate,
  submitPractical,
  syncAchievements,
} from '@/modules/skills/service';
import {
  TEST_ORIGIN,
  makeSession,
  restoreEnv,
  seedApprovedSubmission,
  seedSkillsUser,
  seedUploadRows,
  setupScriptedEnv,
  tasksForField,
  type SavedEnv,
  type SeededUser,
} from './helpers';

describe('senior skills routes and route privacy', () => {
  let db: Db;
  let saved: SavedEnv;
  const automotive = tasksForField('automotive');
  const taskId = automotive[0]!.id;
  const notes =
    'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date 2319.';

  beforeAll(async () => {
    saved = setupScriptedEnv();
    db = await createTestDb();
  });

  afterAll(() => {
    restoreEnv(saved);
  });

  function originHeaders(origin = TEST_ORIGIN) {
    return { Origin: origin, 'Content-Type': 'application/json' };
  }

  it('answers 401 for anonymous callers on every skills, practical, achievement and review route', async () => {
    const anonymous = async () => null;
    const getRoutes: Array<[string, (req: Request) => Promise<Response>]> = [
      [
        'skills',
        createSkillsGetRoute({ db, getSession: anonymous }),
      ],
      [
        'achievements',
        createAchievementsGetRoute({ db, getSession: anonymous }),
      ],
      [
        'submissions list',
        (req) =>
          createPracticalSubmissionsGetRoute({ db, getSession: anonymous })(req, {
            params: Promise.resolve({ id: taskId }),
          }),
      ],
      [
        'submission',
        (req) =>
          createPracticalSubmissionGetRoute({ db, getSession: anonymous })(req, {
            params: Promise.resolve({ id: taskId, submissionId: 'submission-1' }),
          }),
      ],
      ['queue', createReviewQueueGetRoute({ db, getSession: anonymous })],
      [
        'review detail',
        (req) =>
          createReviewDetailGetRoute({ db, getSession: anonymous })(req, {
            params: Promise.resolve({ id: 'submission-1' }),
          }),
      ],
    ];
    for (const [label, route] of getRoutes) {
      const response = await route(
        new Request(`${TEST_ORIGIN}/api/test`, { method: 'GET' }),
      );
      expect(response.status, label).toBe(401);
    }

    const postings: Array<[string, () => Promise<Response>]> = [
      [
        'submit',
        async () =>
          createPracticalSubmitPostRoute({ db, getSession: anonymous })(
            new Request(`${TEST_ORIGIN}/api/practical/${taskId}/submissions`, {
              method: 'POST',
              headers: originHeaders(),
              body: JSON.stringify({
                uploadIds: [crypto.randomUUID(), crypto.randomUUID()],
                notes,
                ownWorkConfirmed: true,
              }),
            }),
            { params: Promise.resolve({ id: taskId }) },
          ),
      ],
      [
        'visibility',
        async () =>
          createAchievementVisibilityPatchRoute({ db, getSession: anonymous })(
            new Request(`${TEST_ORIGIN}/api/achievements`, {
              method: 'PATCH',
              headers: originHeaders(),
              body: JSON.stringify({ id: 'achievement-1', public: false }),
            }),
          ),
      ],
      [
        'decision',
        async () =>
          createReviewDecisionPostRoute({ db, getSession: anonymous })(
            new Request(`${TEST_ORIGIN}/api/admin/reviews/submission-1/decision`, {
              method: 'POST',
              headers: originHeaders(),
              body: JSON.stringify({ decision: 'returned', feedback: 'not enough' }),
            }),
            { params: Promise.resolve({ id: 'submission-1' }) },
          ),
      ],
      [
        'withdraw',
        async () =>
          createReviewWithdrawPostRoute({ db, getSession: anonymous })(
            new Request(`${TEST_ORIGIN}/api/admin/reviews/submission-1/withdraw`, {
              method: 'POST',
              headers: originHeaders(),
              body: JSON.stringify({ reason: 'not allowed' }),
            }),
            { params: Promise.resolve({ id: 'submission-1' }) },
          ),
      ],
    ];
    for (const [label, run] of postings) {
      const response = await run();
      expect(response.status, label).toBe(401);
    }
  });

  it('forbids learners from reviewer routes and lets a reviewer read a detail with pre-check', async () => {
    const learner = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const submission = await submitPractical(
      learner.id,
      taskId,
      {
        uploadIds: await seedUploadRows(db, learner.id, 'image', 2),
        notes,
        ownWorkConfirmed: true,
      },
      { db },
    );
    await db
      .update(schema.practicalSubmissions)
      .set({ precheck: { summary: 'secret reviewer precheck 2319', visibleEvidence: [], markingPoints: [], doubts: [], hazards: [] } })
      .where(eq(schema.practicalSubmissions.id, submission.id));

    const queueLearner = createReviewQueueGetRoute({
      db,
      getSession: async () => makeSession(learner),
    });
    expect(
      (await queueLearner(new Request(`${TEST_ORIGIN}/api/admin/reviews`))).status,
    ).toBe(403);
    const detailLearner = createReviewDetailGetRoute({
      db,
      getSession: async () => makeSession(learner),
    });
    expect(
      (
        await detailLearner(new Request(`${TEST_ORIGIN}/api/admin/reviews/${submission.id}`), {
          params: Promise.resolve({ id: submission.id }),
        })
      ).status,
    ).toBe(403);

    const queueReviewer = createReviewQueueGetRoute({
      db,
      getSession: async () => makeSession(reviewer),
    });
    const queueResponse = await queueReviewer(
      new Request(`${TEST_ORIGIN}/api/admin/reviews`),
    );
    expect(queueResponse.status).toBe(200);
    const queueBody = (await queueResponse.json()) as {
      items: Array<{ id: string; precheck: unknown }>;
    };
    expect(queueBody.items.some((item) => item.id === submission.id)).toBe(true);

    const detailReviewer = createReviewDetailGetRoute({
      db,
      getSession: async () => makeSession(reviewer),
    });
    const detailResponse = await detailReviewer(
      new Request(`${TEST_ORIGIN}/api/admin/reviews/${submission.id}`),
      { params: Promise.resolve({ id: submission.id }) },
    );
    expect(detailResponse.status).toBe(200);
    const detailText = await detailResponse.text();
    expect(detailText).toContain('secret reviewer precheck 2319');

    const decisionLearner = createReviewDecisionPostRoute({
      db,
      getSession: async () => makeSession(learner),
    });
    const decisionResponse = await decisionLearner(
      new Request(`${TEST_ORIGIN}/api/admin/reviews/${submission.id}/decision`, {
        method: 'POST',
        headers: originHeaders(),
        body: JSON.stringify({ decision: 'returned', feedback: 'not allowed at all' }),
      }),
      { params: Promise.resolve({ id: submission.id }) },
    );
    expect(decisionResponse.status).toBe(403);

    const withdrawLearner = createReviewWithdrawPostRoute({
      db,
      getSession: async () => makeSession(learner),
    });
    const withdrawResponse = await withdrawLearner(
      new Request(`${TEST_ORIGIN}/api/admin/reviews/${submission.id}/withdraw`, {
        method: 'POST',
        headers: originHeaders(),
        body: JSON.stringify({ reason: 'not allowed at all' }),
      }),
      { params: Promise.resolve({ id: submission.id }) },
    );
    expect(withdrawResponse.status).toBe(403);
  });

  it('rejects cross-origin mutating route calls before they change anything', async () => {
    const learner = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const submission = await submitPractical(
      learner.id,
      taskId,
      {
        uploadIds: await seedUploadRows(db, learner.id, 'image', 2),
        notes,
        ownWorkConfirmed: true,
      },
      { db },
    );
    const submitRoute = createPracticalSubmitPostRoute({
      db,
      getSession: async () => makeSession(learner),
    });
    const badOrigin = await submitRoute(
      new Request(`${TEST_ORIGIN}/api/practical/${taskId}/submissions`, {
        method: 'POST',
        headers: originHeaders('http://evil.example'),
        body: JSON.stringify({
          uploadIds: [crypto.randomUUID(), crypto.randomUUID()],
          notes,
          ownWorkConfirmed: true,
        }),
      }),
      { params: Promise.resolve({ id: taskId }) },
    );
    expect(badOrigin.status).toBe(403);

    const decisionRoute = createReviewDecisionPostRoute({
      db,
      getSession: async () => makeSession(reviewer),
    });
    const missingOrigin = await decisionRoute(
      new Request(`${TEST_ORIGIN}/api/admin/reviews/${submission.id}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision: 'returned',
          feedback: 'This request did not prove its origin.',
        }),
      }),
      { params: Promise.resolve({ id: submission.id }) },
    );
    expect(missingOrigin.status).toBe(403);
    const [stored] = await db
      .select({ status: schema.practicalSubmissions.status })
      .from(schema.practicalSubmissions)
      .where(eq(schema.practicalSubmissions.id, submission.id));
    expect(stored?.status).toBe('submitted');
  });

  it('submits through the route, hides pre-check from learners and keeps learner GET routes private', async () => {
    const learnerA = await seedSkillsUser(db);
    const learnerB = await seedSkillsUser(db);
    const uploadsA = await seedUploadRows(db, learnerA.id, 'image', 2);
    const submitRoute = createPracticalSubmitPostRoute({
      db,
      getSession: async () => makeSession(learnerA),
    });
    const response = await submitRoute(
      new Request(`${TEST_ORIGIN}/api/practical/${taskId}/submissions`, {
        method: 'POST',
        headers: originHeaders(),
        body: JSON.stringify({
          uploadIds: uploadsA,
          notes,
          ownWorkConfirmed: true,
        }),
      }),
      { params: Promise.resolve({ id: taskId }) },
    );
    expect(response.status).toBe(201);
    const responseText = await response.text();
    expect(responseText).not.toContain('"precheck"');
    const body = JSON.parse(responseText) as { submission: { id: string } };
    const submissionId = body.submission.id;

    const listRouteA = createPracticalSubmissionsGetRoute({
      db,
      getSession: async () => makeSession(learnerA),
    });
    const listA = await listRouteA(
      new Request(`${TEST_ORIGIN}/api/practical/${taskId}/submissions`),
      { params: Promise.resolve({ id: taskId }) },
    );
    expect(listA.status).toBe(200);
    const listAText = await listA.text();
    expect(listAText).toContain(submissionId);
    expect(listAText).not.toContain('precheck');

    const listRouteB = createPracticalSubmissionsGetRoute({
      db,
      getSession: async () => makeSession(learnerB),
    });
    const listB = await listRouteB(
      new Request(`${TEST_ORIGIN}/api/practical/${taskId}/submissions`),
      { params: Promise.resolve({ id: taskId }) },
    );
    expect(listB.status).toBe(200);
    const listBBody = (await listB.json()) as { submissions: Array<{ id: string }> };
    expect(listBBody.submissions).toEqual([]);

    const queryRouteB = createPracticalSubmissionsGetRoute({
      db,
      getSession: async () => makeSession(learnerB),
    });
    const otherQuery = await queryRouteB(
      new Request(
        `${TEST_ORIGIN}/api/practical/${taskId}/submissions?submissionId=${submissionId}`,
      ),
      { params: Promise.resolve({ id: taskId }) },
    );
    expect(otherQuery.status).toBe(404);

    const singleRouteA = createPracticalSubmissionGetRoute({
      db,
      getSession: async () => makeSession(learnerA),
    });
    const singleA = await singleRouteA(
      new Request(
        `${TEST_ORIGIN}/api/practical/${taskId}/submissions/${submissionId}`,
      ),
      { params: Promise.resolve({ id: taskId, submissionId }) },
    );
    expect(singleA.status).toBe(200);
    const singleB = await createPracticalSubmissionGetRoute({
      db,
      getSession: async () => makeSession(learnerB),
    })(
      new Request(
        `${TEST_ORIGIN}/api/practical/${taskId}/submissions/${submissionId}`,
      ),
      { params: Promise.resolve({ id: taskId, submissionId }) },
    );
    expect(singleB.status).toBe(404);
    const wrongTask = await singleRouteA(
      new Request(
        `${TEST_ORIGIN}/api/practical/${automotive[1]!.id}/submissions/${submissionId}`,
      ),
      { params: Promise.resolve({ id: automotive[1]!.id, submissionId }) },
    );
    expect(wrongTask.status).toBe(404);
  });

  it('lets only the holder toggle achievement visibility through the route and rejects invalid bodies', async () => {
    const learnerA = await seedSkillsUser(db);
    const learnerB = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    await seedApprovedSubmission(db, learnerA.id, taskId, reviewer.id);
    await syncAchievements(learnerA.id, { db });
    const achievement = (
      await getAchievementsForUser(learnerA.id, { db })
    ).find((entry) => entry.kind === 'practical')!;
    const code = achievement.publicCode!;

    const patchAs = (user: SeededUser) =>
      createAchievementVisibilityPatchRoute({
        db,
        getSession: async () => makeSession(user),
      });
    const bodyFor = (payload: unknown) =>
      new Request(`${TEST_ORIGIN}/api/achievements`, {
        method: 'PATCH',
        headers: originHeaders(),
        body: JSON.stringify(payload),
      });

    expect(
      (await patchAs(learnerB)(bodyFor({ id: achievement.id, public: false }))).status,
    ).toBe(404);
    expect(
      (await patchAs(learnerB)(bodyFor({ code, public: false }))).status,
    ).toBe(404);
    expect(
      (await patchAs(learnerA)(bodyFor({ id: achievement.id }))).status,
    ).toBe(400);
    expect((await patchAs(learnerA)(bodyFor({ public: false }))).status).toBe(400);
    const hiddenResponse = await patchAs(learnerA)(
      bodyFor({ code: code.toLowerCase(), public: false }),
    );
    expect(hiddenResponse.status).toBe(200);
    expect(await lookupPublicCertificate(code, 'en', { db })).toBeNull();

    const listRouteB = createAchievementsGetRoute({
      db,
      getSession: async () => makeSession(learnerB),
    });
    const listB = await listRouteB(new Request(`${TEST_ORIGIN}/api/achievements`));
    expect(listB.status).toBe(200);
    const listBBody = (await listB.json()) as { achievements: unknown[] };
    expect(listBBody.achievements).toEqual([]);
  });

  it('returns the signed-in learner own skills profile without any pre-check text', async () => {
    const learnerA = await seedSkillsUser(db, { name: 'Maha Ali' });
    const learnerB = await seedSkillsUser(db, { name: 'Tariq Omar' });
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const submissionId = await seedApprovedSubmission(
      db,
      learnerA.id,
      taskId,
      reviewer.id,
    );
    await db
      .update(schema.practicalSubmissions)
      .set({
        precheck: {
          summary: 'private precheck wording that learners must never see',
          visibleEvidence: [],
          markingPoints: [],
          doubts: [],
          hazards: [],
        },
      })
      .where(eq(schema.practicalSubmissions.id, submissionId));
    const routeA = createSkillsGetRoute({
      db,
      getSession: async () => makeSession(learnerA),
    });
    const responseA = await routeA(new Request(`${TEST_ORIGIN}/api/skills`));
    expect(responseA.status).toBe(200);
    const textA = await responseA.text();
    expect(textA).not.toContain('private precheck wording');
    expect(textA).not.toContain('"precheck"');
    const bodyA = JSON.parse(textA) as { profile: { userId: string } };
    expect(bodyA.profile.userId).toBe(learnerA.id);

    const routeB = createSkillsGetRoute({
      db,
      getSession: async () => makeSession(learnerB),
    });
    const responseB = await routeB(new Request(`${TEST_ORIGIN}/api/skills`));
    const textB = await responseB.text();
    expect(textB).not.toContain(learnerA.id);
    expect(textB).not.toContain('private precheck wording');
  });

});
