import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  addPriceNote,
  addSupplier,
  amountStringToMinor,
  deleteExpiredSupplierSearches,
  exportRegionalData,
  getLatestSupplierSearch,
  listPriceNotes,
  listSuppliers,
  reviewRegionalItem,
  runSupplierSearchJob,
  setSupplierSearchJobDepsForTests,
  startSupplierSearch,
  submitRegionReport,
} from '@/modules/regions/service';
import type { Ai } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import { seedUser } from './helpers';

describe('senior regional supplier and price services', () => {
  let db: Db;

  beforeEach(async () => {
    clearJobsRegistryForTests();
    setSupplierSearchJobDepsForTests(null);
    db = await createTestDb();
  });

  it('normalises a supplier phone, categories and optional blank fields', async () => {
    const userId = await seedUser(db, { country: 'JO' });
    const added = await addSupplier(
      userId,
      {
        name: '  محل النور للأدوات  ',
        city: '  عمان  ',
        categories: ' plumbing، plumbing, tools; plumbing ',
        url: '   ',
        phone: '  +٩٦٢ ٦ ١٢٣ ٤٥٦٧  ',
      },
      { db },
    );
    expect(added.name).toBe('محل النور للأدوات');
    expect(added.city).toBe('عمان');
    expect(added.categories).toEqual(['plumbing', 'tools']);
    expect(added.url).toBeNull();
    expect(added.phone).toBe('+962 6 123 4567');
    expect(added.status).toBe('pending');
    expect(added.waitingForApproval).toBe(true);
  });

  it('finds a supplier city filter regardless of Arabic diacritics', async () => {
    const userId = await seedUser(db, { country: 'JO', city: 'عمّان' });
    await addSupplier(
      userId,
      {
        name: 'Al Noor Hardware',
        city: 'عمّان',
        categories: 'tools',
        url: 'https://example.com/noor',
      },
      { db },
    );
    const matches = await listSuppliers(
      userId,
      { country: 'JO', city: 'عمان' },
      { db },
    );
    expect(matches.map((supplier) => supplier.name)).toContain(
      'Al Noor Hardware',
    );
  });

  it('converts decimal strings to minor units, including Arabic digits and separators', () => {
    expect(amountStringToMinor('12.500', 'JOD')).toBe(12500);
    expect(amountStringToMinor('١٢٫٥', 'JOD')).toBe(12500);
    expect(amountStringToMinor('۱۲٫۵۰۰', 'JOD')).toBe(12500);
    expect(amountStringToMinor('12,5', 'JOD')).toBe(12500);
    expect(amountStringToMinor('1,000', 'USD')).toBe(100000);
    expect(amountStringToMinor('0.01', 'USD')).toBe(1);

    for (const [amount, currency] of [
      ['12.5000', 'JOD'],
      ['0', 'JOD'],
      ['-5', 'JOD'],
      ['abc', 'USD'],
      ['12.5', 'ZZZ'],
      ['99999999999999999', 'USD'],
    ] as const) {
      let caught: unknown;
      try {
        amountStringToMinor(amount, currency);
      } catch (error) {
        caught = error;
      }
      expect(caught, amount).toMatchObject({
        code: 'bad_request',
        status: 400,
      });
    }
  });

  it('keeps pending price notes private, normalises Arabic item matching and hides others pending notes', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const other = await seedUser(db, { country: 'JO' });
    const admin = await seedUser(db, { country: 'JO', role: 'admin' });
    const own = await addPriceNote(
      owner,
      {
        item: 'حنفية المطبخ',
        amount: '12.500',
        currency: 'JOD',
        shop: 'Al Noor Hardware',
        notedOn: '2026-12-10',
      },
      { db },
    );
    const otherNote = await addPriceNote(
      other,
      {
        item: 'Replacement tap cartridge',
        amount: '15.00',
        currency: 'JOD',
      },
      { db },
    );
    await reviewRegionalItem(
      admin,
      { kind: 'price', id: otherNote.id, status: 'approved' },
      { db },
    );

    const ownerNotes = await listPriceNotes(owner, { country: 'JO' }, { db });
    expect(ownerNotes.map((note) => note.id)).toContain(own.id);
    expect(ownerNotes.map((note) => note.id)).toContain(otherNote.id);
    expect(ownerNotes.find((note) => note.id === own.id)?.isOwn).toBe(true);

    const normalized = await listPriceNotes(
      owner,
      { country: 'JO', item: 'حنفيه المطبخ' },
      { db },
    );
    expect(normalized.map((note) => note.id)).toEqual([own.id]);

    const othersView = await listPriceNotes(other, { country: 'JO' }, { db });
    expect(othersView.map((note) => note.id)).not.toContain(own.id);
    expect(
      othersView.find((note) => note.id === otherNote.id)?.isOwn,
    ).toBe(true);
  });

  it('handles review of missing items and two concurrent reviews with one winner', async () => {
    const userId = await seedUser(db, { country: 'JO' });
    const admin = await seedUser(db, { country: 'JO', role: 'admin' });
    await expect(
      reviewRegionalItem(
        admin,
        { kind: 'supplier', id: crypto.randomUUID(), status: 'approved' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const supplier = await addSupplier(
      userId,
      { name: 'Al Noor Hardware', city: 'Amman', url: 'https://example.com/noor' },
      { db },
    );
    const results = await Promise.allSettled([
      reviewRegionalItem(
        admin,
        { kind: 'supplier', id: supplier.id, status: 'approved' },
        { db },
      ),
      reviewRegionalItem(
        admin,
        { kind: 'supplier', id: supplier.id, status: 'rejected' },
        { db },
      ),
    ]);
    const fulfilled = results.filter((result) => result.status === 'fulfilled');
    const rejectedResult = results.find(
      (result): result is PromiseRejectedResult => result.status === 'rejected',
    );
    expect(fulfilled).toHaveLength(1);
    expect(rejectedResult?.reason).toMatchObject({
      code: 'conflict',
      status: 409,
    });
    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.target, supplier.id));
    expect(audits).toHaveLength(1);
  });

  it('stores region reports and exports only the person own regional data', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const other = await seedUser(db, { country: 'JO' });
    const supplier = await addSupplier(
      owner,
      { name: 'Owner Shop', city: 'Amman', url: 'https://example.com/owner' },
      { db },
    );
    const price = await addPriceNote(
      owner,
      { item: 'PTFE tape', amount: '1.250', currency: 'JOD' },
      { db },
    );
    const report = await submitRegionReport(
      owner,
      {
        country: 'JO',
        statementKey: 'climate[0]',
        message: '  The summer note is too general for Aqaba.  ',
      },
      { db },
    );
    expect(report.message).toBe('The summer note is too general for Aqaba.');
    expect(report.country).toBe('JO');
    const otherSupplier = await addSupplier(
      other,
      { name: 'Other Shop', city: 'Irbid', url: 'https://example.com/other' },
      { db },
    );
    const otherReport = await submitRegionReport(
      other,
      { country: 'JO', statementKey: 'water[0]', message: 'Water note check' },
      { db },
    );

    const fakeAi = {
      search: async () => ({
        text: 'Al Noor Hardware (example) sells tap parts in Amman.',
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
    const saved = await runSupplierSearchJob(
      {
        item: 'tap cartridge',
        city: 'Amman',
        country: 'JO',
      },
      { jobId: 'job-export', userId: owner, setProgress: async () => {} },
      { db, ai: fakeAi, now: new Date('2026-12-18T10:00:00.000Z') },
    );
    // A separate row belongs to the other user and must not appear in the export.
    await db.insert(schema.supplierSearches).values({
      id: crypto.randomUUID(),
      userId: other,
      country: 'JO',
      city: 'Irbid',
      item: 'gasket',
      query: 'Find gasket shops',
      answer: { text: 'Other user search', citations: [], suggestionsHtml: [], queries: [] },
      expiresAt: new Date('2027-03-18T10:00:00.000Z'),
      createdAt: new Date('2026-12-18T10:00:00.000Z'),
    });

    const ownerExport = await exportRegionalData(owner, { db });
    const ownerJson = JSON.stringify(ownerExport);
    expect(ownerJson).toContain(supplier.id);
    expect(ownerJson).toContain(price.id);
    expect(ownerJson).toContain(report.id);
    expect(ownerJson).toContain(saved.searchId);
    expect(ownerJson).not.toContain(otherSupplier.id);
    expect(ownerJson).not.toContain(otherReport.id);
    expect(ownerJson).not.toContain('Other user search');

    const otherExport = await exportRegionalData(other, { db });
    expect(JSON.stringify(otherExport)).toContain(otherSupplier.id);
    expect(JSON.stringify(otherExport)).toContain(otherReport.id);
    expect(JSON.stringify(otherExport)).not.toContain(supplier.id);
  });

  it('runs supplier search with the right query, expiry, isolation and cleanup', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const other = await seedUser(db, { country: 'JO' });
    let capturedContext: unknown;
    let capturedPrompt = '';
    const now = new Date('2026-12-18T10:00:00.000Z');
    const fakeAi = {
      search: async (ctx: unknown, request: { prompt: string }) => {
        capturedContext = ctx;
        capturedPrompt = request.prompt;
        return {
          text: 'Al Noor Hardware (example) may sell replacement tap cartridges.',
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
        };
      },
    } as unknown as Ai;
    const saved = await runSupplierSearchJob(
      { item: 'replacement tap cartridge', city: 'Amman', country: 'JO' },
      { jobId: 'job-search', userId: owner, setProgress: async () => {} },
      { db, ai: fakeAi, now },
    );
    expect(capturedContext).toMatchObject({
      userId: owner,
      purpose: 'regions.suppliers',
    });
    expect(capturedPrompt).toContain('replacement tap cartridge');
    expect(capturedPrompt).toContain('Amman');
    expect(capturedPrompt).toContain('JO');
    expect(capturedPrompt).toContain('Jordan');

    const [row] = await db
      .select()
      .from(schema.supplierSearches)
      .where(eq(schema.supplierSearches.id, saved.searchId));
    expect(row?.query).toContain('replacement tap cartridge');
    expect(row?.expiresAt.toISOString()).toBe(
      new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    );

    const latest = await getLatestSupplierSearch(
      owner,
      { country: 'JO', city: 'Amman', item: 'replacement tap cartridge' },
      { db, now: new Date('2026-12-18T11:00:00.000Z') },
    );
    expect(latest?.answer.text).toContain('Al Noor Hardware');
    expect(latest?.links[0]?.url).toBe('https://example.com/shops/al-noor');
    expect(latest?.links.every((link) => !link.isOfficial)).toBe(true);
    expect(
      await getLatestSupplierSearch(
        other,
        { country: 'JO' },
        { db, now: new Date('2026-12-18T11:00:00.000Z') },
      ),
    ).toBeNull();

    expect(
      await deleteExpiredSupplierSearches(
        { db },
        new Date(now.getTime() + 89 * 24 * 60 * 60 * 1000),
      ),
    ).toBe(0);
    expect(
      await deleteExpiredSupplierSearches(
        { db },
        new Date(now.getTime() + 91 * 24 * 60 * 60 * 1000),
      ),
    ).toBe(1);
    expect(
      await getLatestSupplierSearch(owner, { country: 'JO' }, { db, now }),
    ).toBeNull();
  });

  it('limits supplier searches to five per day and requires a country', async () => {
    const userId = await seedUser(db, { country: 'JO' });
    const fakeAi = {
      search: async () => ({
        text: '',
        citations: [],
        suggestionsHtml: [],
        queries: [],
      }),
    } as unknown as Ai;
    const jobIds: string[] = [];
    for (let index = 0; index < 5; index += 1) {
      const result = await startSupplierSearch(
        userId,
        { item: 'tap cartridge', city: 'Amman', country: 'JO' },
        { db, ai: fakeAi, now: new Date('2026-12-18T10:00:00.000Z') },
      );
      jobIds.push(result.jobId);
    }
    expect(new Set(jobIds).size).toBe(1);
    await expect(
      startSupplierSearch(
        userId,
        { item: 'tap cartridge', city: 'Amman', country: 'JO' },
        { db, ai: fakeAi, now: new Date('2026-12-18T10:00:00.000Z') },
      ),
    ).rejects.toMatchObject({ code: 'rate_limited', status: 429 });

    const noCountry = await seedUser(db, { country: null });
    await expect(
      startSupplierSearch(
        noCountry,
        { item: 'tap cartridge' },
        { db, ai: fakeAi },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
  });

  it('removes personal regional rows when the account user row is deleted', async () => {
    const userId = await seedUser(db, { country: 'JO' });
    const supplier = await addSupplier(
      userId,
      { name: 'Ephemeral Shop', city: 'Amman', url: 'https://example.com/temp' },
      { db },
    );
    await addPriceNote(
      userId,
      { item: 'Ephemeral item', amount: '2.500', currency: 'JOD' },
      { db },
    );
    await submitRegionReport(
      userId,
      { country: 'JO', statementKey: 'electricity', message: 'Check the plug list' },
      { db },
    );
    const fakeAi = {
      search: async () => ({
        text: 'Temporary search',
        citations: [],
        suggestionsHtml: [],
        queries: [],
      }),
    } as unknown as Ai;
    await runSupplierSearchJob(
      { item: 'tap', city: 'Amman', country: 'JO' },
      { jobId: 'job-delete', userId, setProgress: async () => {} },
      { db, ai: fakeAi },
    );
    await db.delete(schema.user).where(eq(schema.user.id, userId));

    expect(
      await db
        .select()
        .from(schema.supplierSearches)
        .where(eq(schema.supplierSearches.userId, userId)),
    ).toEqual([]);
    expect(
      await db
        .select()
        .from(schema.regionReports)
        .where(eq(schema.regionReports.userId, userId)),
    ).toEqual([]);
    expect(
      await db
        .select()
        .from(schema.priceNotes)
        .where(eq(schema.priceNotes.userId, userId)),
    ).toEqual([]);
    const [remainingSupplier] = await db
      .select()
      .from(schema.suppliers)
      .where(eq(schema.suppliers.id, supplier.id));
    expect(remainingSupplier?.addedBy).toBeNull();
  });
});
