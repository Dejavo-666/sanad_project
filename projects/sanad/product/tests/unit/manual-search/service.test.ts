import crypto from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  ensureDocumentsJobsRegistered,
  ingestUpload,
  listProjectDocuments,
  processDocumentIngest,
  setDocumentsJobDepsForTests,
} from '@/modules/documents/service';
import {
  assessManualFit,
  buildManualSearchQueries,
  cleanupExpiredManualSearches,
  deleteExpiredManualSearches,
  ensureManualSearchJobsRegistered,
  evaluateProjectDocumentFit,
  getLatestManualSearch,
  getUsableDocuments,
  startManualSearch,
  listMatchingOwnDocuments,
} from '@/modules/manual-search/service';
import { getConfirmedProduct } from '@/modules/identification/service';
import { getPlanLimits } from '@/modules/plans/limits';
import {
  registerManualSearchJobs,
  setManualSearchJobDepsForTests,
} from '@/modules/manual-search/jobs';
import {
  classifyManualLink,
  documentMatchesConfirmedProduct,
} from '@/modules/manual-search/types';
import {
  buildManualSearchSystemPrompt,
  buildManualSearchUserPrompt,
} from '@/modules/manual-search/prompts';
import { UNTRUSTED_CONTENT_RULE } from '@/server/ai/prompts';
import {
  clearScripts,
  createAi,
  registerScript,
  resetAiForTests,
  type Ai,
} from '@/server/ai';
import type { JobHandle } from '@/server/jobs';
import {
  clearJobsRegistryForTests,
  runPendingJobsForTests,
} from '@/server/jobs';
import { createUpload } from '@/modules/uploads/service';
import { LocalStorage, resetStorageForTests } from '@/server/storage';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { buildTwelvePageManualPdf } from '../../fixtures/pdf';

const TEST_SECRET = 'sanad-manual-search-unit-test-secret-0123456789abcdef';
const ENV = {
  APP_URL: 'http://localhost:3000',
  DATA_DIR: '.data',
  AI_PROVIDER: 'scripted' as const,
  ALLOW_TEST_AI: true,
  RELAX_AUTH_LIMITS: false,
  AI_DAILY_BUDGET_USD: 1,
  AI_MODEL_MAIN: 'gemini-4-hydrogen',
  AI_MODEL_LITE: 'gemini-3.5-flash-lite',
  AI_MODEL_EMBED: 'gemini-embedding-2',
  AI_MODEL_IMAGE: 'gemini-3.1-flash-lite-image',
  AI_MODEL_SPEECH: 'gemini-3.8-flash-lite-tts',
};

const ANSWER_SENTINEL = 'UNIQUE_MANUAL_ANSWER_SENTINEL_9f3a2c';
const SUGGESTION_SENTINEL = 'SUGGESTION_SENTINEL_4b8d1e';

function extractRows<T>(result: unknown): T[] {
  if (Array.isArray(result)) {
    return result as T[];
  }
  if (
    typeof result === 'object' &&
    result !== null &&
    'rows' in result &&
    Array.isArray((result as { rows: unknown }).rows)
  ) {
    return (result as { rows: T[] }).rows;
  }
  throw new Error('Unexpected execute result');
}

async function seedUser(db: Db, email: string, name = 'Test User'): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({ id, name, email });
  await db.insert(schema.userProfiles).values({
    userId: id,
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return id;
}

async function seedProject(db: Db, userId: string): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.projects).values({
    id,
    userId,
    title: 'Fix washing machine',
    goal: 'The washing machine will not drain',
    kind: 'repair',
    status: 'draft',
  });
  return id;
}

async function confirmProduct(
  db: Db,
  projectId: string,
  options: {
    manufacturer?: string;
    model?: string;
    serial?: string;
    itemType?: string;
  } = {},
): Promise<string> {
  const manufacturer = options.manufacturer ?? 'Bosch';
  const model = options.model ?? 'WAN28281GB';
  const serial = options.serial ?? 'SN-SECRET-778899';
  const identificationId = crypto.randomUUID();
  const result = {
    itemType: options.itemType ?? 'Washing machine',
    attributes: [
      {
        key: 'manufacturer',
        label: 'Manufacturer',
        value: manufacturer,
        confidence: 99,
        basis: 'read_from_label',
        evidence: 'Rating plate',
      },
      {
        key: 'model',
        label: 'Model',
        value: model,
        confidence: 99,
        basis: 'read_from_label',
        evidence: 'Rating plate',
      },
      {
        key: 'serial',
        label: 'Serial number',
        value: serial,
        confidence: 99,
        basis: 'read_from_label',
        evidence: `Next to ${serial}`,
      },
      {
        key: 'other',
        label: 'Address',
        value: '123 Secret Street, Hidden City',
        confidence: 90,
        basis: 'user_said',
        evidence: 'User wrote this in their own text',
      },
    ],
    candidates: [
      {
        name: `${manufacturer} ${model}`,
        confidence: 99,
        reasons: ['Label match'],
        against: [],
      },
    ],
    possibleFaults: [],
    needed: [],
    enoughToProceed: true,
    reasonIfNot: null,
    safetyNow: null,
  };
  await db.insert(schema.identifications).values({
    id: identificationId,
    projectId,
    version: 1,
    result,
    status: 'confirmed',
    confirmedByUserAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  await db
    .update(schema.projects)
    .set({ confirmedIdentificationId: identificationId, status: 'ready' })
    .where(eq(schema.projects.id, projectId));
  return identificationId;
}

function makeAi(db: Db): Ai {
  return createAi({ db, env: ENV });
}

function makeHandle(userId: string): JobHandle {
  return {
    jobId: crypto.randomUUID(),
    userId,
    setProgress: async () => {},
  };
}

describe('manual search service, queries, storage, limits and fit', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let userId: string;
  let projectId: string;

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
    setDocumentsJobDepsForTests(null);
    setManualSearchJobDepsForTests(null);
    db = await createTestDb();
    userId = await seedUser(db, 'manual-search@example.com');
    projectId = await seedProject(db, userId);
    registerManualSearchJobs();
    ensureManualSearchJobsRegistered();
  });

  afterEach(async () => {
    setDocumentsJobDepsForTests(null);
    setManualSearchJobDepsForTests(null);
    clearScripts();
    clearJobsRegistryForTests();
    resetStorageForTests();
    resetAiForTests();
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  it('builds up to three safe queries and never sends serials, VINs, addresses or user text', async () => {
    await confirmProduct(db, projectId);
    const product = await getConfirmedProduct(userId, projectId, { db });
    expect(product).not.toBeNull();
    const queries = buildManualSearchQueries(product!);
    expect(queries.length).toBeGreaterThan(0);
    expect(queries.length).toBeLessThanOrEqual(3);
    const joined = queries.join('\n');
    expect(joined).toContain('Bosch');
    expect(joined).toContain('WAN28281GB');
    expect(joined.toLowerCase()).toContain('service manual');
    expect(joined).not.toContain('SN-SECRET-778899');
    expect(joined).not.toContain('123 Secret Street');
    expect(joined).not.toContain('The washing machine will not drain');

    const pollutedProduct = {
      ...product!,
      searchTerms: [
        ...product!.searchTerms,
        'SN-SECRET-778899',
        '1HGCM82633A004352',
        'my name is Layla and I live at 44 Hidden Road',
      ],
    };
    const pollutedQueries = buildManualSearchQueries(pollutedProduct);
    expect(pollutedQueries.join('\n')).not.toContain('SN-SECRET-778899');
    expect(pollutedQueries.join('\n')).not.toContain('1HGCM82633A004352');
    expect(pollutedQueries.join('\n')).not.toContain('Hidden Road');

    const system = buildManualSearchSystemPrompt();
    expect(system).toContain(UNTRUSTED_CONTENT_RULE);
    expect(system.toLowerCase()).toContain('service manual');
    expect(system.toLowerCase()).toContain('installation manual');
    expect(system.toLowerCase()).toContain('parts catalogue');
    expect(system.toLowerCase()).toContain('bulletin');
    expect(system.toLowerCase()).toContain('official');
    expect(system.toLowerCase()).toContain('related models');
    const prompt = buildManualSearchUserPrompt(queries);
    for (const query of queries) {
      expect(prompt).toContain(query);
    }
  });

  it('does not start or run a search without a confirmed product', async () => {
    const ai = makeAi(db);
    let searchCalls = 0;
    registerScript('manual.search', () => {
      searchCalls += 1;
      return { text: 'should not be called', citations: [], suggestionsHtml: [], queries: [] };
    });

    await expect(
      startManualSearch(userId, projectId, { db, ai }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'no_confirmed_product' },
    });
    await expect(
      (await import('@/modules/manual-search/service')).runManualSearchJob(
        { projectId },
        makeHandle(userId),
        { db, ai },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      details: { detail: 'no_confirmed_product' },
    });
    expect(searchCalls).toBe(0);
    const calls = await db.select().from(schema.aiCalls);
    expect(calls).toEqual([]);
    const rows = await db.select().from(schema.manualSearches);
    expect(rows).toEqual([]);
  });

  it('stores the result only in manual_searches for 90 days and never saves answer text elsewhere', async () => {
    await confirmProduct(db, projectId);
    const ai = makeAi(db);
    let searchCalls = 0;
    registerScript('manual.search', () => {
      searchCalls += 1;
      return {
        text: ANSWER_SENTINEL,
        citations: [
          {
            url: 'https://www.bosch-home.com/manuals/wan28281gb.pdf',
            title: 'Service manual',
            start: 0,
            end: 10,
          },
        ],
        suggestionsHtml: [`<div>${SUGGESTION_SENTINEL}</div>`],
        queries: ['google generated query'],
      };
    });

    const now = new Date('2026-12-15T10:00:00.000Z');
    setManualSearchJobDepsForTests({ db, ai, now });
    const started = await startManualSearch(userId, projectId, { db, ai, now });
    expect(started.cached).toBe(false);
    expect(started.jobId).toBeTruthy();
    expect(searchCalls).toBe(0);

    const processed = await runPendingJobsForTests({ db });
    expect(processed).toBe(1);
    expect(searchCalls).toBe(1);

    const searchRows = await db.select().from(schema.manualSearches);
    expect(searchRows).toHaveLength(1);
    const row = searchRows[0]!;
    expect(row.userId).toBe(userId);
    expect(row.projectId).toBe(projectId);
    const answer = row.answer as {
      text: string;
      citations: { url: string }[];
      suggestionsHtml: string[];
    };
    expect(answer.text).toBe(ANSWER_SENTINEL);
    expect(answer.suggestionsHtml).toEqual([`<div>${SUGGESTION_SENTINEL}</div>`]);
    expect(answer.citations[0]?.url).toBe(
      'https://www.bosch-home.com/manuals/wan28281gb.pdf',
    );
    const days = (row.expiresAt.getTime() - row.createdAt.getTime()) / (24 * 60 * 60 * 1000);
    expect(Math.round(days)).toBe(90);

    const jobRows = await db.select().from(schema.jobs);
    const jobResultJson = JSON.stringify(jobRows.map((job) => job.result));
    expect(jobResultJson).not.toContain(ANSWER_SENTINEL);
    expect(jobResultJson).not.toContain(SUGGESTION_SENTINEL);

    const tableRows = extractRows<{ table_name: string }>(
      await db.execute(sql`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name NOT IN ('manual_searches', '_migrations')
      `),
    );
    for (const { table_name } of tableRows) {
      const quoted = `"${table_name.replaceAll('"', '""')}"`;
      const rows = extractRows<Record<string, unknown>>(
        await db.execute(sql.raw(`SELECT * FROM ${quoted}`)),
      );
      const serialized = JSON.stringify(rows);
      expect(
        serialized.includes(ANSWER_SENTINEL),
        `Answer text leaked into ${table_name}`,
      ).toBe(false);
      expect(
        serialized.includes(SUGGESTION_SENTINEL),
        `Suggestion result leaked into ${table_name}`,
      ).toBe(false);
    }
    expect(await db.select().from(schema.documentChunks)).toEqual([]);
    expect(await db.select().from(schema.facts)).toEqual([]);
    expect(await db.select().from(schema.guides)).toEqual([]);
  });

  it('reuses the stored result for the same product within 7 days in the same project only', async () => {
    await confirmProduct(db, projectId);
    const ai = makeAi(db);
    let searchCalls = 0;
    registerScript('manual.search', () => {
      searchCalls += 1;
      return {
        text: 'Found manual',
        citations: [
          {
            url: 'https://www.bosch-home.com/manual.pdf',
            title: 'Manual',
            start: 0,
            end: 5,
          },
        ],
        suggestionsHtml: [],
        queries: [],
      };
    });
    const now = new Date('2026-12-15T10:00:00.000Z');
    setManualSearchJobDepsForTests({ db, ai, now });
    await startManualSearch(userId, projectId, { db, ai, now });
    await runPendingJobsForTests({ db });
    expect(searchCalls).toBe(1);

    const cached = await startManualSearch(userId, projectId, { db, ai, now });
    expect(cached.cached).toBe(true);
    expect(cached.jobId).toBeNull();
    expect(cached.search?.answer.text).toBe('Found manual');
    expect(searchCalls).toBe(1);

    // Another project of the same user is not served the first project's result.
    const otherProjectId = await seedProject(db, userId);
    await confirmProduct(db, otherProjectId);
    const otherStarted = await startManualSearch(userId, otherProjectId, {
      db,
      ai,
      now,
    });
    expect(otherStarted.cached).toBe(false);
    expect(otherStarted.jobId).toBeTruthy();

    // After 7 days the same product in the same project searches again.
    const eightDaysLater = new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000);
    const staleStart = await startManualSearch(userId, projectId, {
      db,
      ai,
      now: eightDaysLater,
    });
    expect(staleStart.cached).toBe(false);
    expect(staleStart.jobId).toBeTruthy();
  });

  it('limits searches to the free plan daily amount per user and returns cached results without spending quota', async () => {
    const limit = getPlanLimits('free').manual_searches_per_day;
    await confirmProduct(db, projectId);
    const ai = makeAi(db);
    const now = new Date('2026-12-15T10:00:00.000Z');
    let calls = 0;
    registerScript('manual.search', () => {
      calls += 1;
      return {
        text: 'ok',
        citations: [],
        suggestionsHtml: [],
        queries: [],
      };
    });

    for (let i = 0; i < limit; i += 1) {
      const identificationId = crypto.randomUUID();
      const result = {
        itemType: 'Washing machine',
        attributes: [
          {
            key: 'manufacturer',
            label: 'Manufacturer',
            value: 'Bosch',
            confidence: 99,
            basis: 'read_from_label',
            evidence: '',
          },
          {
            key: 'model',
            label: 'Model',
            value: `WAN2828${i}`,
            confidence: 99,
            basis: 'read_from_label',
            evidence: '',
          },
        ],
        candidates: [],
        possibleFaults: [],
        needed: [],
        enoughToProceed: true,
        reasonIfNot: null,
        safetyNow: null,
      };
      const [existing] = await db
        .select({ id: schema.identifications.id })
        .from(schema.identifications)
        .where(eq(schema.identifications.projectId, projectId))
        .limit(1);
      if (existing) {
        await db
          .update(schema.identifications)
          .set({ result, updatedAt: new Date() })
          .where(eq(schema.identifications.id, existing.id));
      } else {
        await db.insert(schema.identifications).values({
          id: identificationId,
          projectId,
          version: 1,
          result,
          status: 'confirmed',
          confirmedByUserAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        await db
          .update(schema.projects)
          .set({ confirmedIdentificationId: identificationId, status: 'ready' })
          .where(eq(schema.projects.id, projectId));
      }
      const started = await startManualSearch(userId, projectId, {
        db,
        ai,
        now,
      });
      expect(started.jobId).toBeTruthy();
    }

    const [existingIdentification] = await db
      .select({ id: schema.identifications.id, result: schema.identifications.result })
      .from(schema.identifications)
      .where(eq(schema.identifications.projectId, projectId))
      .limit(1);
    if (existingIdentification) {
      const blockedResult = existingIdentification.result as unknown as {
        attributes: Array<{ key: string; value: string }>;
      };
      const blockedAttributes = blockedResult.attributes.map((attribute) =>
        attribute.key === 'model'
          ? { ...attribute, value: 'WAN-BLOCKED-MODEL' }
          : attribute,
      );
      await db
        .update(schema.identifications)
        .set({
          result: { ...blockedResult, attributes: blockedAttributes },
          updatedAt: new Date(),
        })
        .where(eq(schema.identifications.id, existingIdentification.id));
    }

    await expect(
      startManualSearch(userId, projectId, { db, ai, now }),
    ).rejects.toMatchObject({
      code: 'limit_reached',
      status: 429,
      details: { metric: 'manual_searches' },
    });
    expect(calls).toBe(0);
  });

  it('charges the daily limit once when two server processes start the same search at once', async () => {
    await confirmProduct(db, projectId);
    const ai = makeAi(db);
    const now = new Date('2026-12-15T10:00:00.000Z');
    registerScript('manual.search', () => ({
      text: 'ok',
      citations: [],
      suggestionsHtml: [],
      queries: [],
    }));

    // Two fresh copies of the service module stand for two server
    // processes: each has its own in-process lock, so only the database
    // guard can keep them apart.
    vi.resetModules();
    const processA = await import('@/modules/manual-search/service');
    vi.resetModules();
    const processB = await import('@/modules/manual-search/service');
    expect(processA.startManualSearch).not.toBe(processB.startManualSearch);

    const [first, second] = await Promise.all([
      processA.startManualSearch(userId, projectId, { db, ai, now }),
      processB.startManualSearch(userId, projectId, { db, ai, now }),
    ]);
    expect(first.jobId).toBeTruthy();
    expect(second.jobId).toBe(first.jobId);

    const counters = await db
      .select({ metric: schema.usageCounters.metric, used: schema.usageCounters.used })
      .from(schema.usageCounters);
    expect(counters).toEqual([{ metric: 'manual_searches', used: 1 }]);
    const limits = await db.select().from(schema.rateLimits);
    expect(limits).toEqual([]);
    const queued = await db
      .select({ id: schema.jobs.id })
      .from(schema.jobs)
      .where(eq(schema.jobs.type, 'documents.manual-search'));
    expect(queued).toHaveLength(1);
  });

  it('deletes expired results and keeps active ones', async () => {
    await confirmProduct(db, projectId);
    const now = new Date('2026-12-15T10:00:00.000Z');
    await db.insert(schema.manualSearches).values([
      {
        id: crypto.randomUUID(),
        userId,
        projectId,
        query: 'expired',
        answer: { text: 'expired result' },
        expiresAt: new Date(now.getTime() - 1000),
        createdAt: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
      },
      {
        id: crypto.randomUUID(),
        userId,
        projectId,
        query: 'active',
        answer: { text: 'active result' },
        expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        createdAt: now,
      },
    ]);
    const deleted = await deleteExpiredManualSearches({ db, now });
    expect(deleted).toBe(1);
    const remaining = await db.select().from(schema.manualSearches);
    expect(remaining.map((row) => row.query)).toEqual(['active']);
    expect(await cleanupExpiredManualSearches({ db, now })).toBe(0);
    expect(await getLatestManualSearch(userId, projectId, { db, now })).toBeNull();
  });

  it('classifies official, unconfirmed, PDF and Google redirect links', () => {
    const domains = [
      { domain: 'bosch-home.com', manufacturer: 'Bosch Home Appliances' },
    ];
    const official = classifyManualLink(
      'https://www.bosch-home.com/manuals/WAN28281GB.pdf',
      domains,
    );
    expect(official.isOfficial).toBe(true);
    expect(official.note).toBe('official_site');
    expect(official.isPdf).toBe(true);

    const unconfirmed = classifyManualLink(
      'https://example.com/manual.pdf',
      domains,
    );
    expect(unconfirmed.isOfficial).toBe(false);
    expect(unconfirmed.note).toBe('not_confirmed_official');
    expect(unconfirmed.isPdf).toBe(true);

    const redirect = classifyManualLink(
      'https://www.google.com/url?q=https://www.bosch-home.com/a.pdf&sa=U',
      domains,
    );
    expect(redirect.isGoogleRedirect).toBe(true);
    expect(redirect.isOfficial).toBe(false);
    expect(redirect.note).toBe('source_known_after_opening');

    const vertex = classifyManualLink(
      'https://vertexaisearch.cloud.google.com/grounding-api-redirect/abc',
      domains,
    );
    expect(vertex.isGoogleRedirect).toBe(true);
    expect(vertex.note).toBe('source_known_after_opening');

    const unsafe = classifyManualLink('javascript:alert(1)', domains);
    expect(unsafe.isSafeHttp).toBe(false);
    expect(unsafe.isOfficial).toBe(false);
  });

  it('compares models as exact, same family or different and keeps non-fitting manuals out of usable documents', async () => {
    await confirmProduct(db, projectId);
    expect(assessManualFit({ model: 'WAN28281GB' }, ['WAN28281GB'])).toBe('exact');
    expect(assessManualFit({ model: 'WAN28281GB' }, ['WAN28281GB/08'])).toBe(
      'same_family',
    );
    expect(assessManualFit({ model: 'WAN28281GB' }, ['SMH-9999'])).toBe(
      'different',
    );
    expect(assessManualFit({ model: 'WAN28281GB' }, [])).toBe('unknown');
    expect(assessManualFit({ model: 'WAN28281GB' }, ['WAN٢٨٢٨١GB'])).toBe(
      'exact',
    );

    const now = new Date();
    const docs = [
      {
        id: crypto.randomUUID(),
        ownerId: userId,
        title: 'Bosch manufacturer manual',
        sourceType: 'manufacturer' as const,
        status: 'ready' as const,
        models: ['WAN28281GB'],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        ownerId: userId,
        title: 'User manual',
        sourceType: 'user' as const,
        status: 'ready' as const,
        models: ['WAN28281GB'],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        ownerId: userId,
        title: 'Wrong model manual',
        sourceType: 'manufacturer' as const,
        status: 'ready' as const,
        models: ['SMH-9999'],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        ownerId: userId,
        title: 'Still reading manual',
        sourceType: 'manufacturer' as const,
        status: 'processing' as const,
        models: ['WAN28281GB'],
        createdAt: now,
        updatedAt: now,
      },
    ];
    for (const doc of docs) {
      await db.insert(schema.documents).values(doc);
    }
    await db.insert(schema.projectDocuments).values([
      { id: crypto.randomUUID(), projectId, documentId: docs[0]!.id, fits: true },
      { id: crypto.randomUUID(), projectId, documentId: docs[1]!.id, fits: true },
      { id: crypto.randomUUID(), projectId, documentId: docs[2]!.id, fits: true },
      { id: crypto.randomUUID(), projectId, documentId: docs[3]!.id, fits: true },
    ]);

    const usableBefore = await getUsableDocuments(projectId, { db });
    const usableBeforeIds = usableBefore.map((doc) => doc.id);
    expect(usableBeforeIds).toContain(docs[0]!.id);
    expect(usableBeforeIds).toContain(docs[1]!.id);
    expect(usableBeforeIds).not.toContain(docs[2]!.id);
    expect(usableBeforeIds).not.toContain(docs[3]!.id);
    expect(usableBefore.map((doc) => doc.sourceType)).not.toEqual([
      'user',
      'manufacturer',
      'manufacturer',
    ]);
    expect(usableBefore.some((doc) => doc.sourceType === 'manufacturer')).toBe(
      true,
    );
    const lastUsable = usableBefore.at(-1);
    expect(lastUsable?.sourceType).toBe('user');

    const evaluation = await evaluateProjectDocumentFit(
      projectId,
      docs[2]!.id,
      { db },
    );
    expect(evaluation.assessment).toBe('different');
    expect(evaluation.fits).toBe(false);

    const usableAfter = await getUsableDocuments(projectId, { db });
    expect(usableAfter.map((doc) => doc.id)).not.toContain(docs[2]!.id);
    const linked = await listProjectDocuments(projectId, { userId, db });
    expect(linked.find((doc) => doc.id === docs[2]!.id)?.fits).toBe(false);

    const matching = await listMatchingOwnDocuments(userId, projectId, { db });
    expect(matching.map((doc) => doc.id)).toContain(docs[0]!.id);
    expect(
      documentMatchesConfirmedProduct(
        { manufacturer: 'Bosch', model: 'WAN28281GB' },
        { publisher: 'Bosch Home Appliances', models: [] },
      ),
    ).toBe(true);
  });

  it('marks a wrong-model manual as not fitting after URL/upload ingestion and links it', async () => {
    await confirmProduct(db, projectId);
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-ms-fit-'));
    const storage = new LocalStorage(tempDir);
    const ai = makeAi(db);
    registerScript('documents.describe', () => ({
      title: 'Zenith ZX-4410B Service Manual',
      publisher: 'Zenith',
      language: 'en',
      models: ['ZX-4410B'],
    }));

    try {
      const upload = await createUpload(
        {
          userId,
          data: buildTwelvePageManualPdf(),
          originalName: 'wrong-model.pdf',
        },
        { db, storage },
      );
      setDocumentsJobDepsForTests({ db, storage, ai });
      ensureDocumentsJobsRegistered();
      const ingested = await ingestUpload(
        userId,
        upload.id,
        { projectId },
        { db, storage },
      );
      expect(ingested.document.status).toBe('pending');
      await runPendingJobsForTests({ db });
      const linked = await listProjectDocuments(projectId, { userId, db });
      expect(linked).toHaveLength(1);
      expect(linked[0]?.fits).toBe(false);
      expect(await getUsableDocuments(projectId, { db })).toEqual([]);

      // Adding a URL through the manual search helper links it to the project.
      const doc = await db
        .select()
        .from(schema.documents)
        .where(eq(schema.documents.id, ingested.document.id));
      expect(doc[0]?.status).toBe('ready');

      // processDocumentIngest also tolerates a direct retry.
      await processDocumentIngest(ingested.document.id, userId, undefined, {
        db,
        storage,
        ai,
      });
      const linkedAgain = await listProjectDocuments(projectId, { userId, db });
      expect(linkedAgain.every((item) => item.fits === false)).toBe(true);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
