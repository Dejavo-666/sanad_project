import fs from 'node:fs/promises';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  canReadUpload,
  getUploadRecordForAccess,
  toUploadDto,
} from '@/modules/uploads/service';
import { LocalStorage } from '@/server/storage';
import { listPracticalDefinitions } from '@/modules/skills/practical-definitions';
import {
  decideSubmission,
  getLearnerSubmission,
  submitPractical,
} from '@/modules/skills/service';
import {
  LEARNER_TYRE_NOTES,
  createEvidenceImages,
  createTestStorage,
  seedSkillsUser,
  type SeededUser,
} from './helpers';

const TASK_ID = 'auto-l1-basics-tyre-sidewall-record';

describe('practical evidence upload privacy', () => {
  let db: Db;
  let storageDir: string;
  let storage: LocalStorage;
  let learnerA: SeededUser;
  let learnerB: SeededUser;
  let reviewer: SeededUser;
  let plainUser: SeededUser;

  beforeEach(async () => {
    db = await createTestDb();
    const info = await createTestStorage();
    storageDir = info.dir;
    storage = info.storage;
    learnerA = await seedSkillsUser(db, { email: 'privacy-a@example.com' });
    learnerB = await seedSkillsUser(db, { email: 'privacy-b@example.com' });
    reviewer = await seedSkillsUser(db, {
      email: 'privacy-reviewer@example.com',
      role: 'reviewer',
    });
    plainUser = await seedSkillsUser(db, { email: 'privacy-plain@example.com' });
  });

  afterEach(async () => {
    await fs.rm(storageDir, { recursive: true, force: true });
  });

  async function uploadDto(uploadId: string) {
    const [row] = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.id, uploadId));
    if (!row) throw new Error('Missing upload row');
    return toUploadDto(row);
  }

  it('lets a reviewer read only submitted evidence of another learner and blocks everyone else', async () => {
    const imagesA = await createEvidenceImages(db, storage, learnerA.id, 2);
    const imagesB = await createEvidenceImages(db, storage, learnerB.id, 2);
    const unsubmitted = await createEvidenceImages(
      db,
      storage,
      learnerA.id,
      1,
    );

    const submissionA = await submitPractical(
      learnerA.id,
      TASK_ID,
      {
        uploadIds: imagesA,
        notes: LEARNER_TYRE_NOTES,
        ownWorkConfirmed: true,
      },
      { db },
    );
    const submissionB = await submitPractical(
      learnerB.id,
      TASK_ID,
      {
        uploadIds: imagesB,
        notes:
          'Rear-right tyre of my 2014 Toyota Corolla, parked on level ground with the handbrake on. Size 195/65 R15 91H: 195 mm wide, sidewall 65% of the width, radial, fits a 15-inch rim, load index 91, speed rating H. The DOT code ends 1842, so it was made in week 18 of 2022.',
        ownWorkConfirmed: true,
      },
      { db },
    );

    const reviewerActor = { id: reviewer.id, role: 'reviewer' as const };
    const learnerBActor = { id: learnerB.id, role: 'user' as const };
    const plainActor = { id: plainUser.id, role: 'user' as const };
    const dtoA = await uploadDto(imagesA[0]!);

    expect(await canReadUpload(reviewerActor, dtoA)).toBe(true);
    expect(
      await getUploadRecordForAccess(reviewerActor, imagesA[0]!, {
        db,
        storage,
      }),
    ).toMatchObject({ id: imagesA[0] });
    await expect(
      getUploadRecordForAccess(learnerBActor, imagesA[0]!, {
        db,
        storage,
      }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      getUploadRecordForAccess(plainActor, imagesA[0]!, {
        db,
        storage,
      }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      getUploadRecordForAccess(reviewerActor, unsubmitted[0]!, {
        db,
        storage,
      }),
    ).rejects.toMatchObject({ status: 404 });

    await expect(
      getLearnerSubmission(learnerB.id, submissionA.id, { db }),
    ).rejects.toMatchObject({ status: 404 });
    expect(
      await getLearnerSubmission(learnerA.id, submissionA.id, { db }),
    ).toMatchObject({ id: submissionA.id, status: 'submitted' });
    expect(
      await getLearnerSubmission(learnerB.id, submissionB.id, { db }),
    ).toMatchObject({ id: submissionB.id });

    await decideSubmission(
      reviewer.id,
      submissionB.id,
      {
        decision: 'returned',
        feedback:
          'The photo is blurred. Take a sharp close-up of the whole sidewall.',
      },
      { db },
    );
    await expect(
      getUploadRecordForAccess(reviewerActor, imagesB[0]!, {
        db,
        storage,
      }),
    ).rejects.toMatchObject({ status: 404 });

    const markingCount =
      listPracticalDefinitions().find((entry) => entry.id === TASK_ID)!
        .markingList.en.length;
    await decideSubmission(
      reviewer.id,
      submissionA.id,
      {
        decision: 'approved',
        marking: Array.from({ length: markingCount }, (_, index) => ({
          index,
          result: 'met' as const,
        })),
      },
      { db },
    );
    expect(
      await getUploadRecordForAccess(reviewerActor, imagesA[0]!, {
        db,
        storage,
      }),
    ).toMatchObject({ id: imagesA[0] });
  });
});
