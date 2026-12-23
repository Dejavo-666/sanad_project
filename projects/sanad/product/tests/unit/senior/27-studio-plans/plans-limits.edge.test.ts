import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import * as schema from '@/db/schema';
import plansJson from '../../../../content/plans.json';
import {
  getPlanLimits,
  parsePlansFile,
  periodFor,
  timeZoneForCountry,
} from '@/modules/plans/limits';
import {
  consume,
  getEntitlements,
  getUsage,
  refundJobCharges,
} from '@/modules/plans/service';
import type { PlanId } from '@/modules/plans/types';
import { MemoryStorage } from '../../assistant/helpers';
import { seedUser } from './helpers';

type MutablePlans = {
  version: number;
  plans: Array<{
    id: string;
    sort: number;
    price: null;
    limits: Record<string, number>;
  }>;
};

function clonePlans(): MutablePlans {
  return JSON.parse(JSON.stringify(plansJson)) as MutablePlans;
}

describe('senior plans, periods and counters', () => {
  it('rejects duplicate plan ids and unknown keys even when the array has five entries', () => {
    const duplicate = clonePlans();
    duplicate.plans[1]!.id = duplicate.plans[0]!.id;
    expect(() => parsePlansFile(duplicate)).toThrow(/duplicate|missing/i);

    const extraTopLevel = clonePlans() as unknown as Record<string, unknown>;
    extraTopLevel.extra = true;
    expect(() => parsePlansFile(extraTopLevel)).toThrow();

    const extraLimit = clonePlans();
    extraLimit.plans[0]!.limits.extra_limit = 5;
    expect(() => parsePlansFile(extraLimit)).toThrow();

    const badPrice = clonePlans();
    (badPrice.plans[0] as unknown as Record<string, unknown>).price = 10;
    expect(() => parsePlansFile(badPrice)).toThrow();

    expect(parsePlansFile(clonePlans()).plans).toHaveLength(5);
  });

  it('handles a 25-hour day in America/New_York and the Amman year change', () => {
    const fallBack = periodFor(
      'day',
      'America/New_York',
      new Date('2026-11-01T12:00:00.000Z'),
    );
    expect(fallBack.key).toBe('2026-11-01');
    expect(fallBack.resetsAt.toISOString()).toBe('2026-11-02T05:00:00.000Z');
    expect(
      (fallBack.resetsAt.getTime() -
        new Date('2026-11-01T04:00:00.000Z').getTime()) /
        3_600_000,
    ).toBe(25);

    const beforeNewYear = periodFor(
      'month',
      'Asia/Amman',
      new Date('2026-12-31T20:59:59.999Z'),
    );
    expect(beforeNewYear.key).toBe('2026-12');
    expect(beforeNewYear.resetsAt.toISOString()).toBe('2026-12-31T21:00:00.000Z');
    const afterNewYear = periodFor(
      'month',
      'Asia/Amman',
      new Date('2026-12-31T21:00:00.000Z'),
    );
    expect(afterNewYear.key).toBe('2027-01');
  });

  it('maps countries case-insensitively and returns a usable zone for unknown codes', () => {
    expect(timeZoneForCountry(' jo ')).toBe('Asia/Amman');
    expect(timeZoneForCountry('ps')).toBe('Asia/Hebron');
    expect(timeZoneForCountry('')).toBe('Asia/Amman');
    expect(() => timeZoneForCountry('zz')).not.toThrow();
    expect(timeZoneForCountry('zz').length).toBeGreaterThan(0);
  });

  it('lets exactly the limit pass when 25 requests run at once', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const limit = getPlanLimits('free').manual_searches_per_day;
    const now = new Date('2026-12-22T10:00:00.000Z');
    const results = await Promise.allSettled(
      Array.from({ length: limit + 20 }, () =>
        consume(userId, 'manual_searches', 1, { db, now }),
      ),
    );
    const passed = results.filter((item) => item.status === 'fulfilled');
    const refused = results.filter(
      (item) =>
        item.status === 'rejected' &&
        item.reason?.code === 'limit_reached' &&
        item.reason?.status === 429,
    );
    expect(passed).toHaveLength(limit);
    expect(refused).toHaveLength(20);

    const period = periodFor('day', 'Asia/Amman', now).key;
    const [counter] = await db
      .select()
      .from(schema.usageCounters)
      .where(eq(schema.usageCounters.userId, userId));
    expect(counter?.period).toBe(period);
    expect(counter?.used).toBe(limit);

    const firstRefused = refused[0];
    if (firstRefused?.status === 'rejected') {
      expect(firstRefused.reason.details).toMatchObject({
        metric: 'manual_searches',
        limit,
      });
      expect(typeof firstRefused.reason.details.resetsAt).toBe('string');
    }
  });

  it('rejects zero, negative and fractional amounts without writing a counter or charge', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const now = new Date('2026-12-22T10:00:00.000Z');
    for (const amount of [0, -1, 1.5]) {
      await expect(
        consume(userId, 'guides', amount, { db, jobId: `bad-${amount}`, now }),
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    }
    expect(await db.select().from(schema.usageCounters)).toEqual([]);
    expect(await db.select().from(schema.usageCharges)).toEqual([]);
  });

  it('does not charge the same job again in a new period', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const dayOne = new Date('2026-12-22T10:00:00.000Z');
    const dayTwo = new Date('2026-12-23T10:00:00.000Z');
    const first = await consume(userId, 'manual_searches', 1, {
      db,
      jobId: 'job-one',
      now: dayOne,
    });
    const second = await consume(userId, 'manual_searches', 1, {
      db,
      jobId: 'job-one',
      now: dayTwo,
    });
    expect(first.duplicate).toBeUndefined();
    expect(second.duplicate).toBe(true);
    const charges = await db.select().from(schema.usageCharges);
    expect(charges).toHaveLength(1);
    expect(charges[0]?.period).toBe('2026-12-22');
    const counters = await db.select().from(schema.usageCounters);
    expect(counters).toHaveLength(1);
    expect(counters[0]?.used).toBe(1);
  });

  it('refunds every metric charged to one job once and clamps counters at zero', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const now = new Date('2026-12-22T10:00:00.000Z');
    await db.insert(schema.usageCounters).values([
      {
        id: crypto.randomUUID(),
        userId,
        metric: 'guides',
        period: '2026-12',
        used: 1,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        userId,
        metric: 'manual_searches',
        period: '2026-12-22',
        used: 0,
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.usageCharges).values([
      {
        id: crypto.randomUUID(),
        userId,
        metric: 'guides',
        period: '2026-12',
        amount: 1,
        jobId: 'job-multi',
        status: 'charged',
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        userId,
        metric: 'manual_searches',
        period: '2026-12-22',
        amount: 1,
        jobId: 'job-multi',
        status: 'charged',
        createdAt: now,
      },
    ]);
    const refunded = await refundJobCharges('job-multi', { db, now });
    expect(refunded).toHaveLength(2);
    const counters = await db.select().from(schema.usageCounters);
    expect(
      counters.find((row) => row.metric === 'guides')?.used,
    ).toBe(0);
    expect(
      counters.find((row) => row.metric === 'manual_searches')?.used,
    ).toBe(0);
    expect(await refundJobCharges('job-multi', { db, now })).toEqual([]);
  });

  it('treats an unknown stored plan as free and keeps administrators unlimited', async () => {
    const db = await createTestDb();
    const unknownUser = await seedUser(db);
    await db.insert(schema.plans).values({
      id: 'retired-plan',
      name: { en: 'Retired plan', ar: 'خطة متقاعدة' },
      limits: getPlanLimits('premium'),
      sort: 99,
    });
    await db
      .update(schema.userProfiles)
      .set({ planId: 'retired-plan' as PlanId })
      .where(eq(schema.userProfiles.userId, unknownUser));
    const entitlements = await getEntitlements(unknownUser, { db });
    expect(entitlements.planId).toBe('free');
    expect(entitlements.source).toBe('own');
    expect(entitlements.unlimited).toBe(false);
    expect(entitlements.limits).toEqual(getPlanLimits('free'));

    const adminId = await seedUser(db, { role: 'admin' });
    const admin = await getEntitlements(adminId, { db });
    expect(admin.unlimited).toBe(true);
  });

  it('counts storage once for uploaded documents and adds fetched web document bytes', async () => {
    const db = await createTestDb();
    const userId = await seedUser(db);
    const now = new Date('2026-12-22T10:00:00.000Z');
    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId,
      kind: 'document',
      mime: 'application/pdf',
      size: 100,
      storageKey: `${userId}/${uploadId}/file.pdf`,
      originalName: 'tap-manual.pdf',
      sha256: 'upload-sha',
      createdAt: now,
      updatedAt: now,
    });
    await db.insert(schema.documents).values([
      {
        id: crypto.randomUUID(),
        ownerId: userId,
        title: 'Uploaded tap manual',
        sourceType: 'user',
        uploadId,
        status: 'ready',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        ownerId: userId,
        title: 'Fetched web manual',
        sourceType: 'user',
        sourceUrl: 'https://manuals.example.com/tap.pdf',
        storageKey: 'web-doc/tap.pdf',
        mime: 'application/pdf',
        status: 'ready',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    const storage = new MemoryStorage();
    await storage.put('web-doc/tap.pdf', Buffer.alloc(250), 'application/pdf');
    const usage = await getUsage(userId, { db, now, storage });
    const storageItem = usage.find((item) => item.metric === 'storage');
    expect(storageItem?.used).toBe(350);
    expect(storageItem?.limit).toBe(
      getPlanLimits('free').storage_mb * 1024 * 1024,
    );
    expect(storageItem?.resetsAt).toBeNull();
    const docs = usage.find((item) => item.metric === 'documents');
    expect(docs?.used).toBe(2);
    expect(docs?.resetsAt).toBeNull();
  });

  it('ignores expired, revoked and used invites when counting group members', async () => {
    const db = await createTestDb();
    const owner = await seedUser(db, { planId: 'business' });
    const orgId = crypto.randomUUID();
    const now = new Date('2026-12-22T10:00:00.000Z');
    await db.insert(schema.organizations).values({
      id: orgId,
      ownerId: owner,
      name: 'Al-Noor evening workshop',
      createdAt: now,
      updatedAt: now,
    });
    const limit = getPlanLimits('business').members;
    for (let index = 0; index < limit - 1; index += 1) {
      const member = await seedUser(db);
      await db.insert(schema.organizationMembers).values({
        organizationId: orgId,
        userId: member,
        agreedAt: now,
        agreementVersion: 1,
        joinedAt: now,
      });
    }
    const inviteValues = (state: 'open' | 'expired' | 'revoked' | 'used') => ({
      id: crypto.randomUUID(),
      organizationId: orgId,
      emailNormalized: `${state}@example.com`,
      codeHash: crypto.randomBytes(32).toString('hex'),
      createdBy: owner,
      expiresAt:
        state === 'expired'
          ? new Date(now.getTime() - 60_000)
          : new Date(now.getTime() + 86_400_000),
      usedAt: state === 'used' ? now : null,
      revokedAt: state === 'revoked' ? now : null,
      createdAt: now,
    });
    await db.insert(schema.organizationInvites).values([
      inviteValues('open'),
      inviteValues('expired'),
      inviteValues('revoked'),
      inviteValues('used'),
    ]);
    const usage = await getUsage(owner, { db, now });
    const members = usage.find((item) => item.metric === 'members');
    expect(members?.used).toBe(limit);
    expect(members?.limit).toBe(limit);
  });
});
