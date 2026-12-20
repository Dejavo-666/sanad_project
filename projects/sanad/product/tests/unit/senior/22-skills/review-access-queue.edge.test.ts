import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { getUploadRecordForAccess } from '@/modules/uploads/service';
import {
  decideSubmission,
  getReviewSubmission,
  listReviewQueue,
  submitPractical,
  withdrawSubmission,
} from '@/modules/skills/service';
import {
  markingFor,
  restoreEnv,
  saveEnv,
  seedSkillsUser,
  seedUploadRows,
  setupScriptedEnv,
  tasksForField,
  type SavedEnv,
  type SeededUser,
} from './helpers';

describe('senior review evidence access and queue edges', () => {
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

  async function submitForOn(
    targetDb: Db,
    user: SeededUser,
    task = taskId,
  ): Promise<{ id: string; uploadIds: string[] }> {
    const uploadIds = await seedUploadRows(targetDb, user.id, 'image', 2);
    const submission = await submitPractical(
      user.id,
      task,
      { uploadIds, notes, ownWorkConfirmed: true },
      { db: targetDb },
    );
    return { id: submission.id, uploadIds };
  }

  it('lets only reviewers and admins read evidence from submitted, approved or withdrawn work', async () => {
    const learnerA = await seedSkillsUser(db);
    const learnerB = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const admin = await seedSkillsUser(db, { role: 'admin' });
    const plain = await seedSkillsUser(db);
    const uploadsA = await seedUploadRows(db, learnerA.id, 'image', 2);
    const uploadsB = await seedUploadRows(db, learnerB.id, 'image', 2);
    const unsubmitted = await seedUploadRows(db, learnerA.id, 'image', 1);
    const submissionA = await submitPractical(
      learnerA.id,
      taskId,
      { uploadIds: uploadsA, notes, ownWorkConfirmed: true },
      { db },
    );
    const submissionB = await submitPractical(
      learnerB.id,
      taskId,
      { uploadIds: uploadsB, notes, ownWorkConfirmed: true },
      { db },
    );

    const reviewerActor = { id: reviewer.id, role: 'reviewer' as const };
    const adminActor = { id: admin.id, role: 'admin' as const };
    const otherLearnerActor = { id: learnerB.id, role: 'user' as const };
    const plainActor = { id: plain.id, role: 'user' as const };
    const ownerActor = { id: learnerA.id, role: 'user' as const };

    expect(
      await getUploadRecordForAccess(reviewerActor, uploadsA[0]!, { db }),
    ).toMatchObject({ id: uploadsA[0] });
    expect(
      await getUploadRecordForAccess(adminActor, uploadsA[0]!, { db }),
    ).toMatchObject({ id: uploadsA[0] });
    expect(
      await getUploadRecordForAccess(ownerActor, uploadsA[0]!, { db }),
    ).toMatchObject({ id: uploadsA[0] });
    await expect(
      getUploadRecordForAccess(otherLearnerActor, uploadsA[0]!, { db }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      getUploadRecordForAccess(plainActor, uploadsA[0]!, { db }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      getUploadRecordForAccess(reviewerActor, unsubmitted[0]!, { db }),
    ).rejects.toMatchObject({ status: 404 });

    await decideSubmission(
      reviewer.id,
      submissionB.id,
      {
        decision: 'returned',
        feedback: 'The wheel photo is too dark. Take it again in daylight.',
      },
      { db },
    );
    await expect(
      getUploadRecordForAccess(reviewerActor, uploadsB[0]!, { db }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      getUploadRecordForAccess(adminActor, uploadsB[0]!, { db }),
    ).rejects.toMatchObject({ status: 404 });

    await decideSubmission(
      reviewer.id,
      submissionA.id,
      { decision: 'approved', marking: markingFor(taskId) },
      { db },
    );
    expect(
      await getUploadRecordForAccess(reviewerActor, uploadsA[1]!, { db }),
    ).toMatchObject({ id: uploadsA[1] });
    await withdrawSubmission(
      admin.id,
      submissionA.id,
      { reason: 'The photo was taken from a different car than stated.' },
      { db },
    );
    expect(
      await getUploadRecordForAccess(reviewerActor, uploadsA[0]!, { db }),
    ).toMatchObject({ id: uploadsA[0] });
    expect(
      await getUploadRecordForAccess(adminActor, uploadsA[1]!, { db }),
    ).toMatchObject({ id: uploadsA[1] });
  });

  it('lists only waiting submissions oldest first and keeps decided items out of the queue', async () => {
    const queueDb = await createTestDb();
    const learner = await seedSkillsUser(queueDb);
    const reviewer = await seedSkillsUser(queueDb, { role: 'reviewer' });
    const older = await submitForOn(queueDb, learner, automotive[0]!.id);
    const newer = await submitForOn(queueDb, learner, automotive[1]!.id);
    const third = await submitForOn(queueDb, learner, automotive[2]!.id);
    await queueDb
      .update(schema.practicalSubmissions)
      .set({ createdAt: new Date('2026-04-01T08:00:00.000Z') })
      .where(eq(schema.practicalSubmissions.id, older.id));
    await queueDb
      .update(schema.practicalSubmissions)
      .set({ createdAt: new Date('2026-04-01T09:00:00.000Z') })
      .where(eq(schema.practicalSubmissions.id, newer.id));
    await queueDb
      .update(schema.practicalSubmissions)
      .set({ createdAt: new Date('2026-04-01T10:00:00.000Z') })
      .where(eq(schema.practicalSubmissions.id, third.id));

    let queue = await listReviewQueue({ db: queueDb });
    expect(queue.map((item) => item.id)).toEqual([
      older.id,
      newer.id,
      third.id,
    ]);
    const detail = await getReviewSubmission(older.id, { db: queueDb });
    expect(detail.learnerName).toBe(learner.name);
    expect(detail.uploadIds).toHaveLength(2);
    expect(detail.decisions).toEqual([]);

    await decideSubmission(
      reviewer.id,
      newer.id,
      {
        decision: 'returned',
        feedback: 'The close-up is blurred. Take a new photo from 30 cm away.',
      },
      { db: queueDb },
    );
    queue = await listReviewQueue({ db: queueDb });
    expect(queue.map((item) => item.id)).toEqual([older.id, third.id]);
  });
});
