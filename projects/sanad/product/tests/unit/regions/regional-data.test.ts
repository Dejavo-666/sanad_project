import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { createProject } from '@/modules/projects/service';
import { assessRisk } from '@/modules/safety/service';
import {
  addPriceNote,
  addSupplier,
  exportRegionalData,
  getLatestSupplierSearch,
  listPriceNotes,
  listSuppliers,
  reviewRegionalItem,
  runSupplierSearchJob,
  submitRegionReport,
} from '@/modules/regions/service';
import type { Ai } from '@/server/ai';
import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';

const TEST_SECRET = 'sanad-regional-unit-test-secret-0123456789abcdef';

async function seedUser(db: Db, email: string, country: string | null = 'JO'): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({ id, name: email, email });
  await db.insert(schema.userProfiles).values({
    userId: id,
    country,
    city: country === 'JO' ? 'Amman' : null,
    currency: country === 'JO' ? 'JOD' : 'USD',
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return id;
}

describe('regional data, prices, reports and licensing', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;
  let userA: string;
  let userB: string;
  let admin: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    db = await createTestDb();
    userA = await seedUser(db, 'regional-a@example.com');
    userB = await seedUser(db, 'regional-b@example.com');
    admin = await seedUser(db, 'regional-admin@example.com');
  });

  afterEach(() => {
    clearScripts();
    clearJobsRegistryForTests();
    resetAiForTests();
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  it('keeps a pending shop invisible to another user until admin approval', async () => {
    const added = await addSupplier(
      userA,
      {
        name: 'Al Noor Hardware',
        city: 'Amman',
        categories: 'plumbing, tools',
        url: 'https://example.com/noor',
        phone: '+962 6 123 4567',
      },
      { db },
    );
    expect(added.status).toBe('pending');
    expect(added.waitingForApproval).toBe(true);
    expect(added.categories).toEqual(['plumbing', 'tools']);

    const own = await listSuppliers(userA, { country: 'JO' }, { db });
    expect(own.map((item) => item.id)).toContain(added.id);
    expect(own.find((item) => item.id === added.id)?.waitingForApproval).toBe(
      true,
    );

    const other = await listSuppliers(userB, { country: 'JO' }, { db });
    expect(other.map((item) => item.id)).not.toContain(added.id);

    await reviewRegionalItem(
      admin,
      { kind: 'supplier', id: added.id, status: 'approved' },
      { db },
    );
    const otherAfter = await listSuppliers(userB, { country: 'JO' }, { db });
    expect(otherAfter.map((item) => item.id)).toContain(added.id);
    expect(
      otherAfter.find((item) => item.id === added.id)?.waitingForApproval,
    ).toBe(false);

    const auditRows = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.target, added.id));
    expect(auditRows.length).toBe(1);

    await expect(
      reviewRegionalItem(
        admin,
        { kind: 'supplier', id: added.id, status: 'rejected' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
  });

  it('rejects unsafe supplier links and phones', async () => {
    const base = {
      name: 'Bad Shop',
      city: 'Amman',
      categories: 'tools',
    };
    for (const url of [
      'http://example.com',
      'javascript:alert(1)',
      'https://www.google.com/url?q=https://example.com&sa=U',
      `https://example.com/${'a'.repeat(2100)}`,
    ]) {
      await expect(
        addSupplier(userA, { ...base, url }, { db }),
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    }
    await expect(
      addSupplier(userA, { ...base, phone: 'call me' }, { db }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
  });

  it('converts price decimals to minor units, refuses too many decimals and keeps pending prices private', async () => {
    const jod = await addPriceNote(
      userA,
      {
        item: 'Replacement tap cartridge',
        amount: '12.500',
        currency: 'JOD',
        shop: 'Al Noor Hardware',
        notedOn: '2026-12-10',
      },
      { db },
    );
    expect(jod.amount).toBe(12500);
    expect(jod.shop).toBe('Al Noor Hardware');
    expect(jod.status).toBe('pending');

    const usd = await addPriceNote(
      userA,
      {
        item: 'PTFE tape',
        amount: '12.50',
        currency: 'USD',
      },
      { db },
    );
    expect(usd.amount).toBe(1250);

    for (const amount of ['12.5000', '-5', '0', '0.000']) {
      await expect(
        addPriceNote(
          userA,
          { item: 'Bad price', amount, currency: 'JOD' },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    }

    expect(
      (await listPriceNotes(userA, { country: 'JO' }, { db })).map(
        (note) => note.id,
      ),
    ).toContain(jod.id);
    expect(
      (await listPriceNotes(userB, { country: 'JO' }, { db })).map(
        (note) => note.id,
      ),
    ).not.toContain(jod.id);

    await reviewRegionalItem(
      admin,
      { kind: 'price', id: jod.id, status: 'approved' },
      { db },
    );
    const otherAfter = await listPriceNotes(
      userB,
      { country: 'JO', item: 'replacement tap cartridge' },
      { db },
    );
    expect(otherAfter.map((note) => note.id)).toContain(jod.id);
    expect(otherAfter[0]?.isOwn).toBe(false);
  });

  it('exports the person regional data and stores reports', async () => {
    const supplier = await addSupplier(
      userA,
      { name: 'Export Shop', city: 'Amman', url: 'https://example.com/export' },
      { db },
    );
    const price = await addPriceNote(
      userA,
      { item: 'Valve', amount: '3.5', currency: 'JOD' },
      { db },
    );
    const report = await submitRegionReport(
      userA,
      {
        country: 'JO',
        statementKey: 'electricity',
        message: 'The plug list may be missing type B.',
      },
      { db },
    );
    expect(report.message).toContain('type B');
    const reportRows = await db.select().from(schema.regionReports);
    expect(reportRows).toHaveLength(1);

    const exported = await exportRegionalData(userA, { db });
    expect(JSON.stringify(exported.suppliers)).toContain(supplier.id);
    expect(JSON.stringify(exported.priceNotes)).toContain(price.id);
    expect(JSON.stringify(exported.regionReports)).toContain(report.id);

    const fakeAi = {
      search: async () => ({
        text: 'Al Noor Hardware (example) sells tap parts.',
        citations: [
          {
            url: 'https://example.com/shops/al-noor',
            title: 'Al Noor Hardware (example)',
            start: 0,
            end: 24,
          },
        ],
        suggestionsHtml: [],
        queries: [],
      }),
    } as unknown as Ai;
    const handle = {
      jobId: 'job-1',
      userId: userA,
      setProgress: async () => {},
    };
    const saved = await runSupplierSearchJob(
      {
        item: 'tap cartridge',
        city: 'Amman',
        country: 'JO',
      },
      handle,
      { db, ai: fakeAi, now: new Date('2026-12-18T10:00:00.000Z') },
    );
    expect(saved.searchId).toBeTruthy();
    const latest = await getLatestSupplierSearch(
      userA,
      { country: 'JO', city: 'Amman', item: 'tap cartridge' },
      { db, now: new Date('2026-12-18T11:00:00.000Z') },
    );
    expect(latest?.answer.text).toContain('Al Noor Hardware');
    expect(latest?.links[0]?.url).toBe('https://example.com/shops/al-noor');
    expect(
      await getLatestSupplierSearch(
        userB,
        { country: 'JO' },
        { db, now: new Date('2026-12-18T11:00:00.000Z') },
      ),
    ).toBeNull();

    const exportedWithSearch = await exportRegionalData(userA, { db });
    expect(JSON.stringify(exportedWithSearch.supplierSearches)).toContain(
      saved.searchId,
    );
  });

  it('adds the local licensing reason for a gas job in both languages but not for a tap job', async () => {
    registerScript('safety.assess', () => ({
      level: 'low',
      hazards: [],
      missingInformation: [],
      ruleIds: [],
    }));
    const gasProject = await createProject(
      userA,
      { goal: 'Repair a leaking gas pipe under the kitchen sink', kind: 'repair' },
      { db },
    );
    const gasRisk = await assessRisk(gasProject, null, null, { db });
    const gasReason = gasRisk.reasons.find(
      (reason) => reason.code === 'local_licensing',
    );
    expect(gasReason).toBeDefined();
    expect(gasReason?.ruleId).toBeNull();
    expect(gasReason?.source).toBe('rule');
    expect(gasReason?.text.en).toMatch(/licensed professional/i);
    expect(gasReason?.text.ar).toMatch(/مرخّص/);

    const tapProject = await createProject(
      userA,
      {
        goal: 'Replace the leaking kitchen tap cartridge under the sink',
        kind: 'repair',
      },
      { db },
    );
    const tapRisk = await assessRisk(tapProject, null, null, { db });
    expect(
      tapRisk.reasons.some((reason) => reason.code === 'local_licensing'),
    ).toBe(false);
  });
});
