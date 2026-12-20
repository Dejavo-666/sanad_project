import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { and, eq, inArray } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  ensureUserDataRegistered,
  getRegisteredUserDataHandlers,
} from '@/modules/accounts/export-registry';
import { createUploadByIdGetRoute } from '@/modules/uploads/http';
import {
  getSkillsSubmitRateLimitKey,
  submitPractical,
} from '@/modules/skills/service';
import {
  SKILLS_SUBMIT_RATE_LIMIT,
  SKILLS_SUBMIT_WINDOW_SECONDS,
} from '@/modules/skills/types';
import { rateLimit } from '@/server/rate-limit';
import {
  TEST_ORIGIN,
  createTestStorage,
  makeSession,
  restoreEnv,
  saveEnv,
  seedApprovedSubmission,
  seedSkillsUser,
  seedUploadRows,
  setupScriptedEnv,
  tasksForField,
  type SavedEnv,
  type SeededUser,
} from './helpers';

describe('senior skills account lifecycle and evidence route privacy', () => {
  let db: Db;
  let storageDir: string;
  let storage: Awaited<ReturnType<typeof createTestStorage>>['storage'];
  let saved: SavedEnv;
  const automotive = tasksForField('automotive');
  const taskId = automotive[0]!.id;
  const notes =
    'Front-left tyre of my 2016 Hyundai Elantra, parked on the flat driveway with the handbrake on. Size 205/55 R16 91V and DOT date 2319.';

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

  it('exports the skills area through the account registry without pre-check data', async () => {
    const learner = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const submissionId = await seedApprovedSubmission(
      db,
      learner.id,
      taskId,
      reviewer.id,
      { feedback: 'The close-up and notes are clear enough to confirm.' },
    );
    await db
      .update(schema.practicalSubmissions)
      .set({
        precheck: {
          summary: 'private registry export precheck text',
          visibleEvidence: [],
          markingPoints: [],
          doubts: [],
          hazards: [],
        },
      })
      .where(eq(schema.practicalSubmissions.id, submissionId));
    await ensureUserDataRegistered();
    const handlers = await getRegisteredUserDataHandlers();
    const skills = handlers.find((handler) => handler.key === 'skills');
    expect(skills).toBeDefined();
    const exported = (await skills!.export(learner.id, db)) as {
      profile: { userId: string; categories: unknown[] };
      achievements: unknown[];
      submissions: Array<{
        id: string;
        notes: string;
        decisions: Array<{ feedback: string | null }>;
      }>;
    };
    expect(exported.profile.userId).toBe(learner.id);
    expect(exported.submissions).toHaveLength(1);
    expect(exported.submissions[0]?.id).toBe(submissionId);
    expect(exported.submissions[0]?.decisions[0]?.feedback).toContain(
      'clear enough',
    );
    const serialized = JSON.stringify(exported);
    expect(serialized).not.toContain('private registry export precheck text');
    expect(serialized).not.toContain('"precheck"');
  });

  it('deletes the learner skills rate-limit key and practical audit targets without touching another learner', async () => {
    const learnerA = await seedSkillsUser(db);
    const learnerB = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const submissionA = await seedApprovedSubmission(
      db,
      learnerA.id,
      taskId,
      reviewer.id,
    );
    const submissionB = await seedApprovedSubmission(
      db,
      learnerB.id,
      automotive[1]!.id,
      reviewer.id,
    );
    for (const [learner, submission] of [
      [learnerA, submissionA],
      [learnerB, submissionB],
    ] as const) {
      await rateLimit(
        getSkillsSubmitRateLimitKey(learner.id),
        SKILLS_SUBMIT_RATE_LIMIT,
        SKILLS_SUBMIT_WINDOW_SECONDS,
        { db },
      );
      await db.insert(schema.auditLog).values({
        id: crypto.randomUUID(),
        actorId: reviewer.id,
        action: 'practical_reviewed',
        target: `practical:${submission}`,
        data: { decision: 'approved' },
      });
    }
    await ensureUserDataRegistered();
    const handlers = await getRegisteredUserDataHandlers();
    const skills = handlers.find((handler) => handler.key === 'skills');
    expect(skills?.deleteFiles).toBeTypeOf('function');
    await skills!.deleteFiles!(learnerA.id, db);

    const keys = await db
      .select({ key: schema.rateLimits.key })
      .from(schema.rateLimits)
      .where(
        inArray(schema.rateLimits.key, [
          getSkillsSubmitRateLimitKey(learnerA.id),
          getSkillsSubmitRateLimitKey(learnerB.id),
        ]),
      );
    expect(keys.map((row) => row.key)).toEqual([
      getSkillsSubmitRateLimitKey(learnerB.id),
    ]);
    const audits = await db
      .select({ target: schema.auditLog.target })
      .from(schema.auditLog)
      .where(
        and(
          eq(schema.auditLog.action, 'practical_reviewed'),
          inArray(schema.auditLog.target, [
            `practical:${submissionA}`,
            `practical:${submissionB}`,
          ]),
        ),
      );
    expect(audits.map((row) => row.target)).toEqual([
      `practical:${submissionB}`,
    ]);
  });

  it('serves evidence through the upload route only to its owner or an authorised reviewer', async () => {
    const learnerA = await seedSkillsUser(db);
    const learnerB = await seedSkillsUser(db);
    const reviewer = await seedSkillsUser(db, { role: 'reviewer' });
    const plain = await seedSkillsUser(db);
    const uploadsA = await seedUploadRows(db, learnerA.id, 'image', 2);
    const uploadsB = await seedUploadRows(db, learnerB.id, 'image', 2);
    for (const uploadId of [...uploadsA, ...uploadsB]) {
      const owner = uploadsA.includes(uploadId) ? learnerA.id : learnerB.id;
      await storage.put(
        `test/${owner}/${uploadId}.jpg`,
        Buffer.from('fake-image-bytes'),
        'image/jpeg',
      );
    }
    await submitPractical(
      learnerA.id,
      taskId,
      { uploadIds: uploadsA, notes, ownWorkConfirmed: true },
      { db },
    );
    await submitPractical(
      learnerB.id,
      taskId,
      { uploadIds: uploadsB, notes, ownWorkConfirmed: true },
      { db },
    );
    const routeFor = (user: SeededUser) =>
      createUploadByIdGetRoute({
        db,
        storage,
        getSession: async () => makeSession(user),
      });

    const ownerResponse = await routeFor(learnerA)(
      new Request(`${TEST_ORIGIN}/api/uploads/${uploadsA[0]!}`),
      { params: Promise.resolve({ id: uploadsA[0]! }) },
    );
    expect(ownerResponse.status).toBe(200);
    expect(await ownerResponse.text()).toBe('fake-image-bytes');

    expect(
      (
        await routeFor(learnerB)(
          new Request(`${TEST_ORIGIN}/api/uploads/${uploadsA[0]!}`),
          { params: Promise.resolve({ id: uploadsA[0]! }) },
        )
      ).status,
    ).toBe(404);
    expect(
      (
        await routeFor(plain)(
          new Request(`${TEST_ORIGIN}/api/uploads/${uploadsA[0]!}`),
          { params: Promise.resolve({ id: uploadsA[0]! }) },
        )
      ).status,
    ).toBe(404);
    expect(
      (
        await routeFor(reviewer)(
          new Request(`${TEST_ORIGIN}/api/uploads/${uploadsA[0]!}`),
          { params: Promise.resolve({ id: uploadsA[0]! }) },
        )
      ).status,
    ).toBe(200);

    const unsubmitted = await seedUploadRows(db, learnerA.id, 'image', 1);
    const unsubmittedId = unsubmitted[0]!;
    await storage.put(
      `test/${learnerA.id}/${unsubmittedId}.jpg`,
      Buffer.from('unsubmitted'),
      'image/jpeg',
    );
    expect(
      (
        await routeFor(reviewer)(
          new Request(`${TEST_ORIGIN}/api/uploads/${unsubmittedId}`),
          { params: Promise.resolve({ id: unsubmittedId }) },
        )
      ).status,
    ).toBe(404);
  });
});
