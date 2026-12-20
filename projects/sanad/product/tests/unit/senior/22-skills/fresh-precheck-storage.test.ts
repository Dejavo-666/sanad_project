import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import {
  decideSubmission,
  getReviewSubmission,
  runSkillsPrecheckJob,
  submitPractical,
} from '@/modules/skills/service';
import { createAi } from '@/server/ai';
import {
  createTestStorage,
  markingFor,
  restoreEnv,
  seedSkillsUser,
  seedUploadRows,
  setupScriptedEnv,
  tasksForField,
  type SavedEnv,
} from './helpers';

const NOTES =
  'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V: 205 mm wide, sidewall 55% of the width, radial, fits a 16-inch rim, load index 91, speed rating V. The DOT code ends 2319, so it was made in week 23 of 2019.';

describe('senior fresh pre-check job error paths', () => {
  let db: Db;
  let storageDir: string;
  let storage: Awaited<ReturnType<typeof createTestStorage>>['storage'];
  let saved: SavedEnv;
  const automotive = tasksForField('automotive');

  beforeAll(async () => {
    saved = setupScriptedEnv();
    db = await createTestDb();
    const info = await createTestStorage();
    storageDir = info.dir;
    storage = info.storage;
  });

  afterAll(async () => {
    restoreEnv(saved);
    await fs.rm(storageDir, { recursive: true, force: true });
  });

  it('falls back to no pre-check when an evidence file is missing and still lets the reviewer decide', async () => {
    const learner = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const task = automotive[0]!;
    const uploadIds = await seedUploadRows(db, learner.id, 'image', 2);
    const submission = await submitPractical(
      learner.id,
      task.id,
      { uploadIds, notes: NOTES, ownWorkConfirmed: true },
      { db },
    );
    const result = await runSkillsPrecheckJob(
      { submissionId: submission.id },
      {
        jobId: crypto.randomUUID(),
        userId: learner.id,
        setProgress: async () => undefined,
      },
      { db, storage, ai: createAi({ db }) },
    );
    expect(result).toEqual({
      available: false,
      submissionId: submission.id,
    });
    const review = await getReviewSubmission(submission.id, { db });
    expect(review.precheck).toBeNull();
    const decided = await decideSubmission(
      reviewer.id,
      submission.id,
      { decision: 'approved', marking: markingFor(task.id) },
      { db },
    );
    expect(decided.status).toBe('approved');
  });

  it('returns unavailable without throwing when the pre-check job names a missing submission', async () => {
    const result = await runSkillsPrecheckJob(
      { submissionId: 'missing-submission' },
      {
        jobId: crypto.randomUUID(),
        userId: 'user-with-no-submission',
        setProgress: async () => undefined,
      },
      { db, storage, ai: createAi({ db }) },
    );
    expect(result).toEqual({
      available: false,
      submissionId: 'missing-submission',
    });
  });
});
