import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  createReviewDetailGetRoute,
  createReviewQueueGetRoute,
} from '@/modules/skills/http';
import {
  decideSubmission,
  getReviewSubmissionForReviewer,
  listReviewHistory,
  listReviewQueue,
  submitPractical,
} from '@/modules/skills/service';
import {
  TEST_ORIGIN,
  makeSession,
  markingFor,
  restoreEnv,
  seedSkillsUser,
  seedUploadRows,
  setupScriptedEnv,
  tasksForField,
  type SavedEnv,
  type SeededUser,
} from './helpers';

// Review item 1: a reviewer or admin who is also a learner never sees the AI
// pre-check (or the decision form) for their own submission.
describe('a reviewer never reviews or sees the pre-check of their own submission', () => {
  let db: Db;
  let saved: SavedEnv;
  const taskId = tasksForField('automotive')[0]!.id;
  const notes =
    'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date 2319.';
  const secret = 'own precheck notes that only other reviewers may read';

  beforeAll(async () => {
    saved = setupScriptedEnv();
    db = await createTestDb();
  });

  afterAll(() => {
    restoreEnv(saved);
  });

  async function submitWithPrecheck(learner: SeededUser): Promise<string> {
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
      .set({
        precheck: {
          summary: secret,
          visibleEvidence: [],
          markingPoints: [],
          doubts: [secret],
          hazards: [],
        },
      })
      .where(eq(schema.practicalSubmissions.id, submission.id));
    return submission.id;
  }

  it('keeps the own submission out of the queue, the history, the detail and both API routes', async () => {
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const otherReviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const learner = await seedSkillsUser(db, { name: 'Omar Haddad' });
    const ownId = await submitWithPrecheck(reviewer);
    const otherId = await submitWithPrecheck(learner);

    const queue = await listReviewQueue(reviewer.id, { db });
    const queueIds = queue.map((item) => item.id);
    expect(queueIds).toContain(otherId);
    expect(queueIds).not.toContain(ownId);
    // Without a viewer (internal callers) both still appear.
    const allIds = (await listReviewQueue({ db })).map((item) => item.id);
    expect(allIds).toEqual(expect.arrayContaining([ownId, otherId]));
    // Another reviewer still sees the first reviewer's work in the queue.
    const otherQueue = await listReviewQueue(otherReviewer.id, { db });
    expect(otherQueue.map((item) => item.id)).toContain(ownId);

    await expect(
      getReviewSubmissionForReviewer(reviewer.id, ownId, { db }),
    ).rejects.toMatchObject({ code: 'not_found' });
    const otherView = await getReviewSubmissionForReviewer(reviewer.id, otherId, {
      db,
    });
    expect(otherView.precheck?.summary).toBe(secret);

    const queueRoute = createReviewQueueGetRoute({
      db,
      getSession: async () => makeSession(reviewer),
    });
    const queueResponse = await queueRoute(
      new Request(`${TEST_ORIGIN}/api/admin/reviews`),
    );
    expect(queueResponse.status).toBe(200);
    const queueBody = (await queueResponse.json()) as {
      items: Array<{ id: string }>;
    };
    const routeIds = queueBody.items.map((item) => item.id);
    expect(routeIds).toContain(otherId);
    expect(routeIds).not.toContain(ownId);

    const detailRoute = createReviewDetailGetRoute({
      db,
      getSession: async () => makeSession(reviewer),
    });
    const ownResponse = await detailRoute(
      new Request(`${TEST_ORIGIN}/api/admin/reviews/${ownId}`),
      { params: Promise.resolve({ id: ownId }) },
    );
    expect(ownResponse.status).toBe(404);
    const ownText = await ownResponse.text();
    expect(ownText).not.toContain('precheck');
    expect(ownText).not.toContain(secret);
    const ownBody = JSON.parse(ownText) as Record<string, unknown>;
    expect(ownBody).not.toHaveProperty('precheck');
    expect(ownBody).not.toHaveProperty('submission');

    const otherResponse = await detailRoute(
      new Request(`${TEST_ORIGIN}/api/admin/reviews/${otherId}`),
      { params: Promise.resolve({ id: otherId }) },
    );
    expect(otherResponse.status).toBe(200);
  });

  it('keeps an admin learner’s own decided submission out of their review history', async () => {
    const admin = await seedSkillsUser(db, { role: 'admin' });
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const ownId = await submitWithPrecheck(admin);
    await decideSubmission(
      reviewer.id,
      ownId,
      {
        decision: 'approved',
        marking: markingFor(taskId, 'met'),
      },
      { db },
    );

    const adminHistory = await listReviewHistory(admin.id, { db });
    expect(adminHistory.map((item) => item.id)).not.toContain(ownId);
    const reviewerHistory = await listReviewHistory(reviewer.id, { db });
    expect(reviewerHistory.map((item) => item.id)).toContain(ownId);
  });
});
