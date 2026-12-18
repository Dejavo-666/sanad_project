import { eq } from 'drizzle-orm';
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { saveGuideVersion } from '@/modules/guides/service';
import {
  runSupplierSearchJob,
  setSupplierSearchJobDepsForTests,
  setTranslateGuideJobDepsForTests,
  switchGuideLanguage,
  translateGuide,
} from '@/modules/regions/service';
import type { SessionUser } from '@/server/auth';
import type { Ai } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  makeSessionUser,
  makeTranslationAi,
  minimalGuideContent,
  restoreEnv,
  saveEnv,
  seedProject,
  seedUser,
  setupTestEnv,
  TEST_ORIGIN,
} from './helpers';

const dbRef = vi.hoisted(() => ({ current: null as unknown as Db }));
const sessionRef = vi.hoisted(() => ({
  current: null as SessionUser | null,
}));

vi.mock('@/db/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db/client')>();
  return {
    ...actual,
    getDb: async () => {
      if (!dbRef.current) {
        throw new Error('Test database is not ready.');
      }
      return dbRef.current;
    },
  };
});

vi.mock('@/server/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/server/auth')>();
  return {
    ...actual,
    getSessionUserFromHeaders: async () => sessionRef.current,
  };
});

import * as adminRegionalRoute from '@/app/api/admin/regional/route';
import * as pricesRoute from '@/app/api/prices/route';
import * as regionCountryRoute from '@/app/api/regions/[country]/route';
import * as regionReportRoute from '@/app/api/regions/report/route';
import * as supplierSearchRoute from '@/app/api/suppliers/search/route';
import * as suppliersRoute from '@/app/api/suppliers/route';
import * as translateRoute from '@/app/api/translate/guide/route';

function jsonRequest(
  method: 'GET' | 'POST' | 'PATCH',
  requestPath: string,
  body?: unknown,
  options: { origin?: string | null; locale?: 'en' | 'ar' } = {},
): Request {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-locale': options.locale ?? 'en',
  };
  if (options.origin !== null) {
    headers.Origin = options.origin ?? TEST_ORIGIN;
  }
  return new Request(`${TEST_ORIGIN}${requestPath}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function context(params: Record<string, string> = {}) {
  return { params: Promise.resolve(params) };
}

describe('senior regional HTTP routes', () => {
  const originalEnv = saveEnv();
  let db: Db;

  beforeAll(() => {
    setupTestEnv();
  });

  afterAll(() => {
    restoreEnv(originalEnv);
  });

  beforeEach(async () => {
    db = await createTestDb();
    dbRef.current = db;
    sessionRef.current = null;
    clearJobsRegistryForTests();
    setSupplierSearchJobDepsForTests(null);
    setTranslateGuideJobDepsForTests(null);
  });

  afterEach(() => {
    sessionRef.current = null;
    dbRef.current = null as unknown as Db;
    setSupplierSearchJobDepsForTests(null);
    setTranslateGuideJobDepsForTests(null);
    clearJobsRegistryForTests();
  });

  it('requires sign-in on new regional routes and rejects cross-origin writes', async () => {
    const userId = await seedUser(db, { country: 'JO' });
    const project = await seedProject(db, userId);

    const unauthenticated = await Promise.all([
      suppliersRoute.GET(jsonRequest('GET', '/api/suppliers')),
      suppliersRoute.POST(
        jsonRequest('POST', '/api/suppliers', {
          name: 'Shop',
          url: 'https://example.com',
        }),
      ),
      supplierSearchRoute.POST(
        jsonRequest('POST', '/api/suppliers/search', {
          item: 'tap',
          country: 'JO',
        }),
      ),
      pricesRoute.GET(jsonRequest('GET', '/api/prices')),
      pricesRoute.POST(
        jsonRequest('POST', '/api/prices', {
          item: 'Tape',
          amount: '1.00',
          currency: 'JOD',
        }),
      ),
      translateRoute.POST(
        jsonRequest('POST', '/api/translate/guide', {
          projectId: project.id,
          targetLocale: 'ar',
        }),
      ),
      regionReportRoute.POST(
        jsonRequest('POST', '/api/regions/report', {
          statementKey: 'electricity',
          message: 'Check it',
        }),
      ),
      adminRegionalRoute.GET(jsonRequest('GET', '/api/admin/regional')),
    ]);
    for (const response of unauthenticated) {
      expect(response.status).toBe(401);
    }

    sessionRef.current = makeSessionUser(userId);
    const wrongOrigin = await suppliersRoute.POST(
      jsonRequest(
        'POST',
        '/api/suppliers',
        { name: 'Shop', url: 'https://example.com' },
        { origin: 'http://evil.example' },
      ),
    );
    expect(wrongOrigin.status).toBe(403);
    const missingOrigin = await regionReportRoute.POST(
      jsonRequest(
        'POST',
        '/api/regions/report',
        { statementKey: 'electricity', message: 'Check it' },
        { origin: null },
      ),
    );
    expect(missingOrigin.status).toBe(403);

    const adminForbidden = await adminRegionalRoute.GET(
      jsonRequest('GET', '/api/admin/regional'),
    );
    expect(adminForbidden.status).toBe(403);
    const adminPatchForbidden = await adminRegionalRoute.PATCH(
      jsonRequest('PATCH', '/api/admin/regional', {
        kind: 'supplier',
        id: 'missing',
        status: 'approved',
      }),
    );
    expect(adminPatchForbidden.status).toBe(403);

    sessionRef.current = makeSessionUser(userId, 'reviewer');
    expect(
      (
        await adminRegionalRoute.GET(
          jsonRequest('GET', '/api/admin/regional'),
        )
      ).status,
    ).toBe(403);
  });

  it('shows a pending supplier only to its author until admin approval', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const other = await seedUser(db, { country: 'JO' });
    const admin = await seedUser(db, { country: 'JO', role: 'admin' });

    sessionRef.current = makeSessionUser(owner);
    const createdResponse = await suppliersRoute.POST(
      jsonRequest('POST', '/api/suppliers', {
        name: 'Al Noor Hardware',
        city: 'Amman',
        categories: 'plumbing, tools',
        url: 'https://example.com/noor',
        phone: '+962 6 123 4567',
      }),
    );
    expect(createdResponse.status).toBe(201);
    const created = (await createdResponse.json()) as {
      supplier: { id: string; status: string; waitingForApproval: boolean };
    };
    const supplierId = created.supplier.id;
    expect(created.supplier.status).toBe('pending');
    expect(created.supplier.waitingForApproval).toBe(true);

    const ownerList = (await (
      await suppliersRoute.GET(
        jsonRequest('GET', '/api/suppliers?country=JO'),
      )
    ).json()) as { suppliers: Array<{ id: string }> };
    expect(ownerList.suppliers.map((item) => item.id)).toContain(supplierId);

    sessionRef.current = makeSessionUser(other);
    const otherList = (await (
      await suppliersRoute.GET(
        jsonRequest('GET', '/api/suppliers?country=JO'),
      )
    ).json()) as { suppliers: Array<{ id: string }> };
    expect(otherList.suppliers.map((item) => item.id)).not.toContain(
      supplierId,
    );

    sessionRef.current = makeSessionUser(admin, 'admin');
    const pendingResponse = await adminRegionalRoute.GET(
      jsonRequest('GET', '/api/admin/regional'),
    );
    expect(pendingResponse.status).toBe(200);
    const pending = (await pendingResponse.json()) as {
      suppliers: Array<{ id: string }>;
      priceNotes: Array<{ id: string }>;
    };
    expect(pending.suppliers.map((item) => item.id)).toContain(supplierId);
    expect(Array.isArray(pending.priceNotes)).toBe(true);

    const approveResponse = await adminRegionalRoute.PATCH(
      jsonRequest('PATCH', '/api/admin/regional', {
        kind: 'supplier',
        id: supplierId,
        status: 'approved',
      }),
    );
    expect(approveResponse.status).toBe(200);
    expect(await approveResponse.json()).toMatchObject({
      ok: true,
      kind: 'supplier',
      id: supplierId,
      status: 'approved',
    });
    const rejectAgain = await adminRegionalRoute.PATCH(
      jsonRequest('PATCH', '/api/admin/regional', {
        kind: 'supplier',
        id: supplierId,
        status: 'rejected',
      }),
    );
    expect(rejectAgain.status).toBe(409);

    sessionRef.current = makeSessionUser(other);
    const afterApproval = (await (
      await suppliersRoute.GET(
        jsonRequest('GET', '/api/suppliers?country=JO'),
      )
    ).json()) as {
      suppliers: Array<{
        id: string;
        isOwn: boolean;
        waitingForApproval: boolean;
      }>;
    };
    const approved = afterApproval.suppliers.find(
      (item) => item.id === supplierId,
    );
    expect(approved?.isOwn).toBe(false);
    expect(approved?.waitingForApproval).toBe(false);

    const audits = await db
      .select()
      .from(schema.auditLog)
      .where(eq(schema.auditLog.target, supplierId));
    expect(audits).toHaveLength(1);
    expect(audits[0]?.actorId).toBe(admin);
  });

  it('validates prices, keeps pending notes private and exposes approved ones', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const other = await seedUser(db, { country: 'JO' });
    const admin = await seedUser(db, { country: 'JO', role: 'admin' });
    sessionRef.current = makeSessionUser(owner);

    const createdResponse = await pricesRoute.POST(
      jsonRequest('POST', '/api/prices', {
        item: 'Replacement tap cartridge',
        amount: '12.500',
        currency: 'JOD',
        shop: 'Al Noor Hardware',
        notedOn: '2026-12-10',
      }),
    );
    expect(createdResponse.status).toBe(201);
    const created = (await createdResponse.json()) as {
      priceNote: {
        id: string;
        amountMinor: number;
        shop: string;
        status: string;
      };
    };
    expect(created.priceNote.amountMinor).toBe(12500);
    expect(created.priceNote.shop).toBe('Al Noor Hardware');
    expect(created.priceNote.status).toBe('pending');
    const noteId = created.priceNote.id;

    for (const amount of ['12.5000', '-5', '0', '0.000']) {
      const bad = await pricesRoute.POST(
        jsonRequest('POST', '/api/prices', {
          item: 'Bad price',
          amount,
          currency: 'JOD',
        }),
      );
      expect(bad.status).toBe(400);
    }

    sessionRef.current = makeSessionUser(other);
    const otherBefore = (await (
      await pricesRoute.GET(jsonRequest('GET', '/api/prices?country=JO'))
    ).json()) as { priceNotes: Array<{ id: string }> };
    expect(otherBefore.priceNotes.map((note) => note.id)).not.toContain(noteId);

    sessionRef.current = makeSessionUser(admin, 'admin');
    const approve = await adminRegionalRoute.PATCH(
      jsonRequest('PATCH', '/api/admin/regional', {
        kind: 'price',
        id: noteId,
        status: 'approved',
      }),
    );
    expect(approve.status).toBe(200);

    sessionRef.current = makeSessionUser(other);
    const otherAfter = (await (
      await pricesRoute.GET(
        jsonRequest('GET', '/api/prices?country=JO&item=replacement%20tap%20cartridge'),
      )
    ).json()) as {
      priceNotes: Array<{ id: string; isOwn: boolean; amountMinor: number }>;
    };
    const noteForOther = otherAfter.priceNotes.find((note) => note.id === noteId);
    expect(noteForOther?.isOwn).toBe(false);
    expect(noteForOther?.amountMinor).toBe(12500);

    sessionRef.current = makeSessionUser(owner);
    const ownerList = (await (
      await pricesRoute.GET(jsonRequest('GET', '/api/prices?country=JO'))
    ).json()) as { priceNotes: Array<{ id: string; isOwn: boolean }> };
    expect(ownerList.priceNotes.find((note) => note.id === noteId)?.isOwn).toBe(
      true,
    );
  });

  it('handles active, queued, switched and unauthorised guide translation requests', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const other = await seedUser(db, { country: 'JO' });
    const project = await seedProject(db, owner);
    const guide = await saveGuideVersion(
      project.id,
      minimalGuideContent(),
      'first',
      { db },
    );
    sessionRef.current = makeSessionUser(owner);

    const activeResponse = await translateRoute.POST(
      jsonRequest('POST', '/api/translate/guide', {
        projectId: project.id,
        targetLocale: 'en',
      }),
    );
    expect(activeResponse.status).toBe(200);
    expect(await activeResponse.json()).toEqual({ status: 'active' });

    sessionRef.current = makeSessionUser(other);
    const forbidden = await translateRoute.POST(
      jsonRequest('POST', '/api/translate/guide', {
        projectId: project.id,
        targetLocale: 'ar',
      }),
    );
    expect(forbidden.status).toBe(404);

    sessionRef.current = makeSessionUser(owner);
    const queuedResponse = await translateRoute.POST(
      jsonRequest('POST', '/api/translate/guide', {
        projectId: project.id,
        targetLocale: 'ar',
      }),
    );
    expect(queuedResponse.status).toBe(202);
    const queued = (await queuedResponse.json()) as { jobId?: string };
    expect(queued.jobId).toBeTruthy();
    const jobs = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.type, 'regions.translate-guide'));
    expect(jobs).toHaveLength(1);
    expect(jobs[0]?.id).toBe(queued.jobId);
    expect(jobs[0]?.dedupeKey).toBe(`${project.id}:1:ar`);
    expect(jobs[0]?.payload).toMatchObject({
      projectId: project.id,
      targetLocale: 'ar',
      sourceGuideId: guide.id,
    });

    const invalid = await translateRoute.POST(
      jsonRequest('POST', '/api/translate/guide', {
        projectId: project.id,
        targetLocale: 'fr',
      }),
    );
    expect(invalid.status).toBe(400);

    await translateGuide(owner, project.id, 'ar', {
      db,
      ai: makeTranslationAi(),
    });
    await switchGuideLanguage(owner, project.id, 'en', { db });
    const switchedResponse = await translateRoute.POST(
      jsonRequest('POST', '/api/translate/guide', {
        projectId: project.id,
        targetLocale: 'ar',
      }),
    );
    expect(switchedResponse.status).toBe(200);
    expect(await switchedResponse.json()).toEqual({ status: 'switched' });
  });

  it('serves region packs publicly and stores reports from both region routes', async () => {
    const jordanResponse = await regionCountryRoute.GET(
      jsonRequest('GET', '/api/regions/JO'),
      context({ country: 'JO' }),
    );
    expect(jordanResponse.status).toBe(200);
    const jordan = (await jordanResponse.json()) as {
      known: boolean;
      code: string;
      electricity: { voltage: number };
    };
    expect(jordan.known).toBe(true);
    expect(jordan.code).toBe('JO');
    expect(jordan.electricity.voltage).toBe(230);

    const unknownResponse = await regionCountryRoute.GET(
      jsonRequest('GET', '/api/regions/ZZ'),
      context({ country: 'ZZ' }),
    );
    expect(unknownResponse.status).toBe(200);
    const unknown = (await unknownResponse.json()) as {
      known: boolean;
      notice: { en: string };
    };
    expect(unknown.known).toBe(false);
    expect(unknown.notice.en).toContain('ZZ');

    const userId = await seedUser(db, { country: 'JO' });
    sessionRef.current = makeSessionUser(userId);
    const countryReport = await regionCountryRoute.POST(
      jsonRequest('POST', '/api/regions/JO', {
        statementKey: 'climate[0]',
        message: 'The summer note is too general for Aqaba.',
      }),
      context({ country: 'jo' }),
    );
    expect(countryReport.status).toBe(200);
    const countryBody = (await countryReport.json()) as {
      ok: boolean;
      report: { id: string; country: string };
    };
    expect(countryBody.ok).toBe(true);
    expect(countryBody.report.country).toBe('JO');

    const reportResponse = await regionReportRoute.POST(
      jsonRequest('POST', '/api/regions/report', {
        statementKey: 'water[0]',
        message: 'Water supply hours differ by district.',
      }),
    );
    expect(reportResponse.status).toBe(200);
    const reportBody = (await reportResponse.json()) as {
      ok: boolean;
      report: { id: string; country: string };
    };
    expect(reportBody.report.country).toBe('JO');

    const blank = await regionReportRoute.POST(
      jsonRequest('POST', '/api/regions/report', {
        statementKey: 'water[0]',
        message: '   ',
      }),
    );
    expect(blank.status).toBe(400);

    const rows = await db
      .select()
      .from(schema.regionReports)
      .where(eq(schema.regionReports.userId, userId));
    expect(rows).toHaveLength(2);
    expect(rows.map((row) => row.statementKey).sort()).toEqual([
      'climate[0]',
      'water[0]',
    ]);
  });

  it('starts a supplier search job and returns only the caller latest saved search', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const other = await seedUser(db, { country: 'JO' });
    sessionRef.current = makeSessionUser(owner);

    const startedResponse = await supplierSearchRoute.POST(
      jsonRequest('POST', '/api/suppliers/search', {
        item: 'replacement tap cartridge',
        city: 'Amman',
        country: 'JO',
      }),
    );
    expect(startedResponse.status).toBe(202);
    const started = (await startedResponse.json()) as { jobId?: string };
    expect(started.jobId).toBeTruthy();
    const jobs = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.type, 'regions.supplier-search'));
    expect(jobs).toHaveLength(1);
    expect(jobs[0]?.id).toBe(started.jobId);

    const before = (await (
      await supplierSearchRoute.GET(
        jsonRequest(
          'GET',
          '/api/suppliers/search?country=JO&city=Amman&item=replacement%20tap%20cartridge',
        ),
      )
    ).json()) as { search: unknown };
    expect(before.search).toBeNull();

    const fakeAi = {
      search: async () => ({
        text: 'Al Noor Hardware (example) sells replacement tap cartridges.',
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
    await runSupplierSearchJob(
      {
        item: 'replacement tap cartridge',
        city: 'Amman',
        country: 'JO',
      },
      { jobId: 'job-route-search', userId: owner, setProgress: async () => {} },
      { db, ai: fakeAi, now: new Date('2026-12-18T10:00:00.000Z') },
    );

    const after = (await (
      await supplierSearchRoute.GET(
        jsonRequest(
          'GET',
          '/api/suppliers/search?country=JO&city=Amman&item=replacement%20tap%20cartridge',
        ),
      )
    ).json()) as {
      search: { answer: { text: string }; links: Array<{ isOfficial: boolean }> };
    };
    expect(after.search.answer.text).toContain('Al Noor Hardware');
    expect(after.search.links.every((link) => !link.isOfficial)).toBe(true);

    sessionRef.current = makeSessionUser(other);
    const otherView = (await (
      await supplierSearchRoute.GET(
        jsonRequest('GET', '/api/suppliers/search?country=JO'),
      )
    ).json()) as { search: unknown };
    expect(otherView.search).toBeNull();

    sessionRef.current = makeSessionUser(owner);
    const missingItem = await supplierSearchRoute.POST(
      jsonRequest('POST', '/api/suppliers/search', {
        item: '',
        country: 'JO',
      }),
    );
    expect(missingItem.status).toBe(400);
  });

  it('returns 404 and 400 from admin regional review endpoints appropriately', async () => {
    const admin = await seedUser(db, { country: 'JO', role: 'admin' });
    sessionRef.current = makeSessionUser(admin, 'admin');

    const missing = await adminRegionalRoute.PATCH(
      jsonRequest('PATCH', '/api/admin/regional', {
        kind: 'price',
        id: '00000000-0000-0000-0000-000000000000',
        status: 'approved',
      }),
    );
    expect(missing.status).toBe(404);

    const badKind = await adminRegionalRoute.PATCH(
      jsonRequest('PATCH', '/api/admin/regional', {
        kind: 'user',
        id: 'x',
        status: 'approved',
      }),
    );
    expect(badKind.status).toBe(400);

    const badStatus = await adminRegionalRoute.PATCH(
      jsonRequest('PATCH', '/api/admin/regional', {
        kind: 'price',
        id: 'x',
        status: 'pending',
      }),
    );
    expect(badStatus.status).toBe(400);
  });
});
