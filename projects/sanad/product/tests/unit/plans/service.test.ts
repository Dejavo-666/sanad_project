import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { loadPlansConfig, getPlanLimits } from '@/modules/plans/limits';
import {
  assertWithinTotal,
  consume,
  getEntitlements,
  getUsage,
  refundJobCharges,
  sweepFailedJobCharges,
} from '@/modules/plans/service';
import type { PlanId } from '@/modules/plans/types';

async function seedUser(
  db: Db,
  planId: PlanId = 'free',
  role: 'user' | 'reviewer' | 'admin' = 'user',
  country = 'JO',
): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({
    id,
    name: `User ${id.slice(0, 6)}`,
    email: `${id}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId: id,
    role,
    planId,
    country,
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return id;
}

function planWithManualLimit(): { planId: PlanId; limit: number } {
  const config = loadPlansConfig();
  const candidates = config.plans
    .filter((plan) => plan.limits.manual_searches_per_day >= 10)
    .sort((a, b) => a.limits.manual_searches_per_day - b.limits.manual_searches_per_day);
  const chosen = candidates[0] ?? config.plans[0];
  if (!chosen) throw new Error('No plans');
  return {
    planId: chosen.id,
    limit: getPlanLimits(chosen.id).manual_searches_per_day,
  };
}

describe('plan limits, counters and refunds', () => {
  it('lets exactly the limit pass when 20 requests run at once against a limit of 10', async () => {
    const db = await createTestDb();
    const { planId, limit } = planWithManualLimit();
    const userId = await seedUser(db, planId);
    const now = new Date('2026-12-22T10:00:00.000Z');
    const attempts = limit + 10;
    const results = await Promise.allSettled(
      Array.from({ length: attempts }, () =>
        consume(userId, 'manual_searches', 1, { db, now }),
      ),
    );
    const passed = results.filter((item) => item.status === 'fulfilled');
    const refused = results.filter(
      (item) => item.status === 'rejected' && item.reason?.code === 'limit_reached',
    );
    expect(passed.length).toBe(limit);
    expect(refused.length).toBe(attempts - limit);
    const [counter] = await db
      .select()
      .from(schema.usageCounters)
      .where(eq(schema.usageCounters.userId, userId));
    expect(counter?.used).toBe(limit);
    const refusedReason = results.find((item) => item.status === 'rejected');
    if (refusedReason && refusedReason.status === 'rejected') {
      expect(refusedReason.reason.details).toMatchObject({
        metric: 'manual_searches',
        limit,
      });
      expect(typeof refusedReason.reason.details.resetsAt).toBe('string');
    }
  });

  it('charges the same job only once', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const now = new Date('2026-12-22T10:00:00.000Z');
    const first = await consume(userId, 'guides', 1, { db, jobId: 'job-same', now });
    const second = await consume(userId, 'guides', 1, { db, jobId: 'job-same', now });
    expect(first.used).toBe(1);
    expect(second.duplicate).toBe(true);
    expect(second.used).toBe(1);
  });

  it('refunds a failed charge once and lowers the old day counter after midnight', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db, 'free', 'user', 'JO');
    const dayOne = new Date('2026-12-22T10:00:00.000Z');
    const dayTwo = new Date('2026-12-23T05:00:00.000Z');
    await consume(userId, 'manual_searches', 1, { db, jobId: 'job-refund', now: dayOne });
    const refunded = await refundJobCharges('job-refund', { db, now: dayTwo });
    expect(refunded).toHaveLength(1);
    expect(refunded[0]?.period).toBe('2026-12-22');
    const second = await refundJobCharges('job-refund', { db, now: dayTwo });
    expect(second).toHaveLength(0);
    const counters = await db
      .select()
      .from(schema.usageCounters)
      .where(eq(schema.usageCounters.userId, userId));
    expect(counters.find((row) => row.period === '2026-12-22')?.used).toBe(0);
    expect(counters.find((row) => row.period === '2026-12-23')).toBeUndefined();
  });

  it('sweeps charges for failed jobs once', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const jobId = crypto.randomUUID();
    await db.insert(schema.jobs).values({
      id: jobId,
      type: 'test.failing',
      userId,
      payload: {},
      status: 'failed',
      errorCode: 'internal',
    });
    await consume(userId, 'guides', 1, { db, jobId, now: new Date('2026-12-22T10:00:00.000Z') });
    expect(await sweepFailedJobCharges({ db })).toBe(1);
    expect(await sweepFailedJobCharges({ db })).toBe(0);
    const usage = await getUsage(userId, { db, now: new Date('2026-12-22T12:00:00.000Z') });
    expect(usage.find((item) => item.metric === 'guides')?.used).toBe(0);
  });

  it('keeps separate month counters for Asia/Amman at the year change', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db, 'free', 'user', 'JO');
    const limit = getPlanLimits('free').guides_per_month;
    for (let i = 0; i < limit; i += 1) {
      await consume(userId, 'guides', 1, {
        db,
        now: new Date('2026-12-31T20:00:00.000Z'),
      });
    }
    await expect(
      consume(userId, 'guides', 1, { db, now: new Date('2026-12-31T20:59:00.000Z') }),
    ).rejects.toMatchObject({ code: 'limit_reached' });
    const next = await consume(userId, 'guides', 1, {
      db,
      now: new Date('2026-12-31T21:00:00.000Z'),
    });
    expect(next.used).toBe(1);
    const periods = await db
      .select({ period: schema.usageCounters.period, used: schema.usageCounters.used })
      .from(schema.usageCounters)
      .where(eq(schema.usageCounters.userId, userId));
    expect(periods.find((row) => row.period === '2026-12')?.used).toBe(limit);
    expect(periods.find((row) => row.period === '2027-01')?.used).toBe(1);
  });

  it('treats administrators as unlimited and gives group members the higher limits', async () => {
    const db = await createTestDb();
    const adminId = await seedUser(db, 'free', 'admin');
    const guestId = await seedUser(db, 'free');
    const adminEntitlements = await getEntitlements(adminId, { db });
    expect(adminEntitlements.unlimited).toBe(true);
    const limit = getPlanLimits('free').guides_per_month;
    for (let i = 0; i < limit + 2; i += 1) {
      await consume(adminId, 'guides', 1, { db, now: new Date('2026-12-10T10:00:00.000Z') });
    }

    const businessLimits = getPlanLimits('business');
    const ownerId = await seedUser(db, 'business');
    const orgId = crypto.randomUUID();
    await db.insert(schema.organizations).values({
      id: orgId,
      ownerId,
      name: 'Al-Noor vocational training centre',
    });
    await db.insert(schema.organizationMembers).values({
      organizationId: orgId,
      userId: guestId,
      agreedAt: new Date(),
      agreementVersion: 1,
      joinedAt: new Date(),
    });
    const memberEntitlements = await getEntitlements(guestId, { db });
    expect(memberEntitlements.source).toBe('group');
    expect(memberEntitlements.planId).toBe('business');
    expect(memberEntitlements.limits.guides_per_month).toBe(
      Math.max(getPlanLimits('free').guides_per_month, businessLimits.guides_per_month),
    );
    await db
      .update(schema.userProfiles)
      .set({ planId: 'free' })
      .where(eq(schema.userProfiles.userId, ownerId));
    const fallenBack = await getEntitlements(guestId, { db });
    expect(fallenBack.source).toBe('own');
    expect(fallenBack.planId).toBe('free');
  });

  it('enforces totals from live counts and reports usage with reset times', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const freeDocs = getPlanLimits('free').documents_total;
    const rows = Array.from({ length: freeDocs - 1 }, (_, index) => ({
      id: crypto.randomUUID(),
      ownerId: userId,
      title: `Manual ${index}`,
      status: 'ready' as const,
    }));
    if (rows.length > 0) await db.insert(schema.documents).values(rows);
    const allowed = await assertWithinTotal(db, userId, 'documents', 1);
    expect(allowed.limit).toBe(freeDocs);
    await db.insert(schema.documents).values({
      id: crypto.randomUUID(),
      ownerId: userId,
      title: 'Last manual',
      status: 'ready',
    });
    await expect(assertWithinTotal(db, userId, 'documents', 1)).rejects.toMatchObject({
      code: 'limit_reached',
      details: { metric: 'documents', limit: freeDocs },
    });
    const usage = await getUsage(userId, { db });
    expect(usage.map((item) => item.metric)).toContain('guides');
    expect(usage.find((item) => item.metric === 'documents')?.used).toBe(freeDocs);
    expect(usage.find((item) => item.metric === 'guides')?.resetsAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(usage.find((item) => item.metric === 'documents')?.resetsAt).toBeNull();
  });
});
