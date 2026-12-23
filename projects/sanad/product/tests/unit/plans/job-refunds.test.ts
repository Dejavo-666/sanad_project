import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { consume } from '@/modules/plans/service';
import { getPlanLimits } from '@/modules/plans/limits';
import {
  enqueueJob,
  registerJob,
  runPendingJobsForTests,
} from '@/server/jobs';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-plans-refund-test-secret-0123456789';

async function seedUser(db: Db, suffix: string): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.user).values({
    id,
    name: `Plan User ${suffix}`,
    email: `plans-${suffix}-${id.slice(0, 8)}@example.com`,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role: 'user',
    country: 'JO',
    locale: 'en',
    planId: 'free',
    adultConfirmedAt: now,
    onboardedAt: now,
  });
  return id;
}

describe('job charges and refunds', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  };
  let db: Db;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    resetEnvForTests();
    db = await createTestDb();
  });

  afterEach(() => {
    if (originalEnv.APP_URL === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalEnv.APP_URL;
    if (originalEnv.BETTER_AUTH_SECRET === undefined) {
      delete process.env.BETTER_AUTH_SECRET;
    } else {
      process.env.BETTER_AUTH_SECRET = originalEnv.BETTER_AUTH_SECRET;
    }
    resetEnvForTests();
  });

  it('gives back a failed job charge once and resets the counter', async () => {
    const userId = await seedUser(db, 'failed');
    const type = `plans.test.fail.${crypto.randomUUID()}`;
    registerJob(type, z.object({}), async () => {
      throw new Error('planned failure');
    });
    const now = new Date('2026-12-22T10:00:00.000Z');
    const jobId = await enqueueJob(type, userId, {}, { db });
    await consume(userId, 'guides', 1, { db, jobId, now });
    expect(
      (await db.select().from(schema.usageCharges)).map((row) => row.status),
    ).toEqual(['charged']);

    expect(await runPendingJobsForTests({ db })).toBe(1);
    const [job] = await db.select().from(schema.jobs).where(eq(schema.jobs.id, jobId));
    expect(job?.status).toBe('failed');
    const [charge] = await db
      .select()
      .from(schema.usageCharges)
      .where(eq(schema.usageCharges.jobId, jobId));
    expect(charge?.status).toBe('refunded');
    const [counter] = await db
      .select()
      .from(schema.usageCounters)
      .where(eq(schema.usageCounters.userId, userId));
    expect(counter?.used).toBe(0);

    expect(await runPendingJobsForTests({ db })).toBe(0);
    const [again] = await db
      .select()
      .from(schema.usageCharges)
      .where(eq(schema.usageCharges.jobId, jobId));
    expect(again?.status).toBe('refunded');
  });

  it('refunds an invalid payload and a stale running job once', async () => {
    const invalidUser = await seedUser(db, 'invalid');
    const type = `plans.test.invalid.${crypto.randomUUID()}`;
    registerJob(type, z.object({ ok: z.literal(true) }), async () => ({ ok: true }));
    const invalidJobId = crypto.randomUUID();
    await db.insert(schema.jobs).values({
      id: invalidJobId,
      type,
      userId: invalidUser,
      payload: { ok: false },
      status: 'queued',
    });
    const now = new Date('2026-12-22T10:00:00.000Z');
    await consume(invalidUser, 'guides', 1, { db, jobId: invalidJobId, now });
    expect(await runPendingJobsForTests({ db })).toBe(1);
    const [invalidJob] = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.id, invalidJobId));
    expect(invalidJob?.status).toBe('failed');
    expect(invalidJob?.errorCode).toBe('bad_request');
    const [invalidCharge] = await db
      .select()
      .from(schema.usageCharges)
      .where(eq(schema.usageCharges.jobId, invalidJobId));
    expect(invalidCharge?.status).toBe('refunded');

    const staleUser = await seedUser(db, 'stale');
    const staleJobId = crypto.randomUUID();
    await db.insert(schema.jobs).values({
      id: staleJobId,
      type: 'plans.test.stale',
      userId: staleUser,
      payload: {},
      status: 'running',
      attempts: 2,
      lockedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      updatedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
    });
    await consume(staleUser, 'guides', 1, { db, jobId: staleJobId, now });
    expect(
      await runPendingJobsForTests({
        db,
        staleAfterMs: 60_000,
        now: new Date('2026-12-22T12:00:00.000Z'),
      }),
    ).toBe(0);
    const [staleJob] = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.id, staleJobId));
    expect(staleJob?.status).toBe('failed');
    const [staleCharge] = await db
      .select()
      .from(schema.usageCharges)
      .where(eq(schema.usageCharges.jobId, staleJobId));
    expect(staleCharge?.status).toBe('refunded');
    const staleCounter = await db
      .select()
      .from(schema.usageCounters)
      .where(eq(schema.usageCounters.userId, staleUser));
    expect(staleCounter[0]?.used).toBe(0);
  });

  it('refuses an amount above the limit on the first charge without leaving a charge behind', async () => {
    const userId = await seedUser(db, 'over');
    const limit = getPlanLimits('free').guides_per_month;
    const jobId = crypto.randomUUID();
    await expect(
      consume(userId, 'guides', limit + 1, {
        db,
        jobId,
        now: new Date('2026-12-22T10:00:00.000Z'),
      }),
    ).rejects.toMatchObject({ code: 'limit_reached', status: 429 });
    expect(await db.select().from(schema.usageCharges)).toEqual([]);
    expect(await db.select().from(schema.usageCounters)).toEqual([]);
  });
});
