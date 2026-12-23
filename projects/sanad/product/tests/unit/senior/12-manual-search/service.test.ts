import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import type { DocumentSourceType, DocumentStatus } from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { linkDocument, listProjectDocuments } from '@/modules/documents/service';
import { getConfirmedProduct } from '@/modules/identification/service';
import type { IdentificationAttribute } from '@/modules/identification/types';
import {
  addFoundManual,
  buildManualSearchQueries,
  deleteExpiredManualSearches,
  ensureManualSearchJobsRegistered,
  executeManualSearch,
  getLatestManualSearch,
  getManualSearchById,
  getManualSearchProduct,
  getManualSearchRateLimitKey,
  getUsableDocuments,
  listMatchingOwnDocuments,
  listProjectDocumentsForManualSearch,
  runManualSearchCleanupJob,
  runManualSearchJob,
  startManualSearch,
} from '@/modules/manual-search/service';
import { formatManualSearchQuery } from '@/modules/manual-search/types';
import {
  clearScripts,
  createAi,
  registerScript,
  resetAiForTests,
  setScriptFailure,
  type Ai,
} from '@/server/ai';
import { resetBudgetStateForTests } from '@/server/ai/budget';
import type { JobHandle } from '@/server/jobs';
import { clearJobsRegistryForTests } from '@/server/jobs';

const TEST_SECRET = 'sanad-manual-search-senior-service-secret-0123456789abcdef';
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

const SIMPLE_ANSWER = {
  text: 'ok',
  citations: [],
  suggestionsHtml: [],
  queries: [],
};

async function seedUser(db: Db, email: string): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({ id, name: 'Senior test user', email });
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

type ProductOptions = {
  manufacturer?: string | null;
  model?: string | null;
  serial?: string | null;
  itemType?: string;
};

async function setConfirmedProduct(
  db: Db,
  projectId: string,
  options: ProductOptions = {},
): Promise<string> {
  const manufacturer =
    options.manufacturer === undefined ? 'Bosch' : options.manufacturer;
  const model =
    options.model === undefined ? 'WAN28281GB' : options.model;
  const itemType = options.itemType ?? 'Washing machine';
  const serial =
    options.serial === undefined ? 'SN-SECRET-778899' : options.serial;

  const attributes: IdentificationAttribute[] = [];
  if (manufacturer !== null) {
    attributes.push({
      key: 'manufacturer',
      label: 'Manufacturer',
      value: manufacturer,
      confidence: 99,
      basis: 'read_from_label',
      evidence: 'Rating plate',
    });
  }
  if (model !== null) {
    attributes.push({
      key: 'model',
      label: 'Model',
      value: model,
      confidence: 99,
      basis: 'read_from_label',
      evidence: 'Rating plate',
    });
  }
  if (serial !== null) {
    attributes.push({
      key: 'serial',
      label: 'Serial number',
      value: serial,
      confidence: 99,
      basis: 'read_from_label',
      evidence: 'Rating plate',
    });
  }

  const identificationId = crypto.randomUUID();
  await db.insert(schema.identifications).values({
    id: identificationId,
    projectId,
    version: 1,
    result: {
      itemType,
      attributes,
      candidates: [],
      possibleFaults: [],
      needed: [],
      enoughToProceed: true,
      reasonIfNot: null,
      safetyNow: null,
    },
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

async function insertDocument(
  db: Db,
  ownerId: string,
  options: {
    models?: string[];
    title?: string;
    publisher?: string | null;
    sourceType?: DocumentSourceType;
    status?: DocumentStatus;
    sourceUrl?: string | null;
    createdAt?: Date;
    updatedAt?: Date;
  } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  const createdAt = options.createdAt ?? new Date();
  await db.insert(schema.documents).values({
    id,
    ownerId,
    title: options.title ?? 'Manual',
    publisher: options.publisher ?? null,
    sourceType: options.sourceType ?? 'manufacturer',
    status: options.status ?? 'ready',
    models: options.models ?? [],
    sourceUrl: options.sourceUrl ?? null,
    createdAt,
    updatedAt: options.updatedAt ?? createdAt,
  });
  return id;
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

describe('manual search service senior edge cases', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    AI_DAILY_BUDGET_USD: process.env.AI_DAILY_BUDGET_USD,
  };

  let db: Db;
  let userId: string;
  let userB: string;
  let projectId: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    delete process.env.AI_DAILY_BUDGET_USD;
    resetEnvForTests();
    resetAiForTests();
    resetBudgetStateForTests();
    clearScripts();
    clearJobsRegistryForTests();
    db = await createTestDb();
    userId = await seedUser(db, 'senior-manual-a@example.com');
    userB = await seedUser(db, 'senior-manual-b@example.com');
    projectId = await seedProject(db, userId);
    ensureManualSearchJobsRegistered();
  });

  afterEach(() => {
    clearScripts();
    clearJobsRegistryForTests();
    resetAiForTests();
    resetBudgetStateForTests();
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  it('does not spend two of the five daily searches for a double-click on the same product before the job finishes', async () => {
    await setConfirmedProduct(db, projectId, {
      manufacturer: 'Bosch',
      model: 'WAN28281GB',
    });
    const ai = makeAi(db);
    registerScript('manual.search', () => SIMPLE_ANSWER);
    const now = new Date('2026-12-15T10:00:00.000Z');

    const first = await startManualSearch(userId, projectId, { db, ai, now });
    const second = await startManualSearch(userId, projectId, { db, ai, now });
    expect(second.cached).toBe(false);
    expect(second.jobId).toBe(first.jobId);

    for (let i = 0; i < 4; i += 1) {
      await setConfirmedProduct(db, projectId, {
        manufacturer: 'Bosch',
        model: `MODEL-EXTRA-${i}`,
      });
      const next = await startManualSearch(userId, projectId, { db, ai, now });
      expect(next.jobId).toBeTruthy();
    }
  });

  it('marks a wrong-model document linked before the product was confirmed as not fitting and keeps it out of usable documents', async () => {
    const docId = await insertDocument(db, userId, {
      models: ['SMH-9999'],
      title: 'Different model manual',
    });
    await linkDocument(projectId, docId, { userId, db });
    await setConfirmedProduct(db, projectId, {
      manufacturer: 'Bosch',
      model: 'WAN28281GB',
    });

    const usable = await getUsableDocuments(projectId, { db });
    expect(usable.map((doc) => doc.id)).not.toContain(docId);
    const linked = await listProjectDocuments(projectId, { userId, db });
    expect(linked.find((doc) => doc.id === docId)?.fits).toBe(false);
  });

  it('re-checks linked documents when the confirmed product later changes to another model', async () => {
    await setConfirmedProduct(db, projectId, {
      manufacturer: 'Bosch',
      model: 'WAN28281GB',
    });
    const docId = await insertDocument(db, userId, {
      models: ['WAN28281GB'],
      title: 'Washing machine manual',
    });
    await linkDocument(projectId, docId, { userId, db });
    expect((await getUsableDocuments(projectId, { db })).map((doc) => doc.id)).toContain(
      docId,
    );

    await setConfirmedProduct(db, projectId, {
      manufacturer: 'Bosch',
      model: 'SMH-9999',
    });

    const usable = await getUsableDocuments(projectId, { db });
    expect(usable.map((doc) => doc.id)).not.toContain(docId);
    const linked = await listProjectDocuments(projectId, { userId, db });
    expect(linked.find((doc) => doc.id === docId)?.fits).toBe(false);
  });

  it('keeps the product model in queries when the masked serial ends in digits from the model', async () => {
    await setConfirmedProduct(db, projectId, {
      manufacturer: 'Bosch',
      model: 'WAN28281GB',
      serial: 'SN-SECRET-2828',
    });
    const confirmed = await getConfirmedProduct(userId, projectId, { db });
    expect(confirmed).not.toBeNull();

    const queries = buildManualSearchQueries(confirmed!);
    expect(queries.join('\n')).toContain('WAN28281GB');
  });

  it('does not list a wrong-model manual as one of the user documents for the product just because the publisher is the manufacturer', async () => {
    await setConfirmedProduct(db, projectId, {
      manufacturer: 'Bosch',
      model: 'WAN28281GB',
    });
    const wrongDocId = await insertDocument(db, userId, {
      models: ['SMH-9999'],
      publisher: 'Bosch',
      title: 'Bosch different model service manual',
    });
    const rightDocId = await insertDocument(db, userId, {
      models: ['WAN28281GB'],
      publisher: 'Bosch',
      title: 'Bosch matching service manual',
    });

    const matching = await listMatchingOwnDocuments(userId, projectId, { db });
    const ids = matching.map((doc) => doc.id);
    expect(ids).toContain(rightDocId);
    expect(ids).not.toContain(wrongDocId);
  });

  it('rejects another user from reading, starting or running manual search services on an owned project', async () => {
    await setConfirmedProduct(db, projectId);
    const ai = makeAi(db);
    registerScript('manual.search', () => SIMPLE_ANSWER);

    await expect(
      startManualSearch(userB, projectId, { db, ai }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      executeManualSearch(userB, projectId, { db, ai }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      getLatestManualSearch(userB, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      getManualSearchById(userB, projectId, crypto.randomUUID(), { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      getManualSearchProduct(userB, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      listMatchingOwnDocuments(userB, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      listProjectDocumentsForManualSearch(userB, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      runManualSearchJob({ projectId }, makeHandle(userB), { db, ai }),
    ).rejects.toMatchObject({ code: 'bad_request' });

    expect(await db.select().from(schema.aiCalls)).toEqual([]);
    expect(await db.select().from(schema.manualSearches)).toEqual([]);
  });

  it('refuses to add a found manual to another user project', async () => {
    await expect(
      addFoundManual(
        userB,
        projectId,
        'https://example.com/manual.pdf',
        {},
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('links an existing ready manual URL and marks a wrong model as not fitting', async () => {
    await setConfirmedProduct(db, projectId, {
      manufacturer: 'Bosch',
      model: 'WAN28281GB',
    });
    const docId = await insertDocument(db, userId, {
      models: ['SMH-9999'],
      sourceType: 'user',
      status: 'ready',
      sourceUrl: 'https://example.com/wrong.pdf',
    });

    const result = await addFoundManual(
      userId,
      projectId,
      'https://example.com/wrong.pdf',
      {},
      { db },
    );
    expect(result.deduplicated).toBe(true);
    expect(result.document.id).toBe(docId);

    const linked = await listProjectDocuments(projectId, { userId, db });
    expect(linked).toHaveLength(1);
    expect(linked[0]?.fits).toBe(false);
    expect(await getUsableDocuments(projectId, { db })).toEqual([]);
  });

  it('links an existing ready manual for the same model family and keeps it usable', async () => {
    await setConfirmedProduct(db, projectId, {
      manufacturer: 'Bosch',
      model: 'WAN28281GB',
    });
    const docId = await insertDocument(db, userId, {
      models: ['WAN28281GB/08'],
      sourceType: 'user',
      status: 'ready',
      sourceUrl: 'https://example.com/family.pdf',
    });

    const result = await addFoundManual(
      userId,
      projectId,
      'https://example.com/family.pdf',
      {},
      { db },
    );
    expect(result.deduplicated).toBe(true);
    expect(result.document.id).toBe(docId);
    const usable = await getUsableDocuments(projectId, { db });
    expect(usable.map((doc) => doc.id)).toEqual([docId]);
    expect(usable[0]?.fits).toBe(true);
  });

  it('stores no search row when the AI search fails', async () => {
    await setConfirmedProduct(db, projectId);
    const ai = makeAi(db);
    setScriptFailure('manual.search', 'ai_failed');
    const now = new Date('2026-12-15T10:00:00.000Z');

    await expect(
      runManualSearchJob({ projectId }, makeHandle(userId), { db, ai, now }),
    ).rejects.toMatchObject({ code: 'ai_failed' });
    expect(await db.select().from(schema.manualSearches)).toEqual([]);
  });

  it('refuses to start a search when the AI has no key', async () => {
    await setConfirmedProduct(db, projectId);
    process.env.AI_PROVIDER = 'gemini';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    resetBudgetStateForTests();
    const now = new Date('2026-12-15T10:00:00.000Z');

    await expect(
      startManualSearch(userId, projectId, { db, now }),
    ).rejects.toMatchObject({ code: 'ai_unavailable', status: 503 });
    expect(await db.select().from(schema.jobs)).toEqual([]);
    expect(await db.select().from(schema.rateLimits)).toEqual([]);
  });

  it('refuses to start a search when the daily AI budget is used up', async () => {
    await setConfirmedProduct(db, projectId);
    process.env.AI_PROVIDER = 'gemini';
    process.env.GEMINI_API_KEY = 'test-key-for-status-only';
    process.env.AI_DAILY_BUDGET_USD = '0';
    resetEnvForTests();
    resetAiForTests();
    resetBudgetStateForTests();
    const now = new Date('2026-12-15T10:00:00.000Z');

    await expect(
      startManualSearch(userId, projectId, { db, now }),
    ).rejects.toMatchObject({ code: 'budget_reached', status: 429 });
    expect(await db.select().from(schema.jobs)).toEqual([]);
  });

  it('returns a cached result within seven days even when no AI is configured now', async () => {
    await setConfirmedProduct(db, projectId);
    const product = await getConfirmedProduct(userId, projectId, { db });
    expect(product).not.toBeNull();
    const now = new Date('2026-12-15T10:00:00.000Z');
    const storedQuery = formatManualSearchQuery(
      buildManualSearchQueries(product!),
    );
    await db.insert(schema.manualSearches).values({
      id: crypto.randomUUID(),
      userId,
      projectId,
      query: storedQuery,
      answer: {
        text: 'Cached result from earlier',
        citations: [],
        suggestionsHtml: [],
        queries: [],
      },
      expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      createdAt: now,
    });

    process.env.AI_PROVIDER = 'gemini';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();

    const result = await startManualSearch(userId, projectId, { db, now });
    expect(result.cached).toBe(true);
    expect(result.jobId).toBeNull();
    expect(result.search?.answer.text).toBe('Cached result from earlier');
    expect(await db.select().from(schema.jobs)).toEqual([]);
  });

  it('stores a very long answer unchanged and returns only ids and expiry from the job result', async () => {
    await setConfirmedProduct(db, projectId);
    const ai = makeAi(db);
    const longText = `${'نص طويل '.repeat(15_000)}<script>alert("x")</script>`;
    const suggestion =
      '<div><script>window.parent.pwned = true;</script>Suggestion sentinel</div>';
    registerScript('manual.search', () => ({
      text: longText,
      citations: [
        {
          url: 'https://www.bosch-home.com/manual.pdf',
          title: 'Bosch manual',
          start: 0,
          end: 5,
        },
      ],
      suggestionsHtml: [suggestion],
      queries: ['generated query'],
    }));
    const now = new Date('2026-12-15T10:00:00.000Z');

    const result = await runManualSearchJob(
      { projectId },
      makeHandle(userId),
      { db, ai, now },
    );

    expect(Object.keys(result).sort()).toEqual([
      'expiresAt',
      'projectId',
      'searchId',
    ]);
    expect(result.projectId).toBe(projectId);
    expect(result.expiresAt).toBe(
      new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    );

    const rows = await db.select().from(schema.manualSearches);
    expect(rows).toHaveLength(1);
    const row = rows[0]!;
    expect(row.userId).toBe(userId);
    expect(row.projectId).toBe(projectId);
    const stored = row.answer as {
      text?: string;
      suggestionsHtml?: string[];
    };
    expect(stored.text).toBe(longText);
    expect(stored.suggestionsHtml).toEqual([suggestion]);
    expect(
      Math.round(
        (row.expiresAt.getTime() - row.createdAt.getTime()) /
          (24 * 60 * 60 * 1000),
      ),
    ).toBe(90);
  });

  it('deletes expired results at the exact expiry boundary and keeps active rows', async () => {
    await setConfirmedProduct(db, projectId);
    const now = new Date('2026-12-15T10:00:00.000Z');
    await db.insert(schema.manualSearches).values([
      {
        id: crypto.randomUUID(),
        userId,
        projectId,
        query: 'expired now',
        answer: { text: 'expired' },
        expiresAt: now,
        createdAt: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
      },
      {
        id: crypto.randomUUID(),
        userId,
        projectId,
        query: 'active',
        answer: { text: 'active' },
        expiresAt: new Date(now.getTime() + 1000),
        createdAt: now,
      },
    ]);

    expect(await deleteExpiredManualSearches({ db, now })).toBe(1);
    const afterFirst = await db.select().from(schema.manualSearches);
    expect(afterFirst.map((row) => row.query)).toEqual(['active']);

    await db.insert(schema.manualSearches).values({
      id: crypto.randomUUID(),
      userId,
      projectId,
      query: 'expired earlier',
      answer: { text: 'expired earlier' },
      expiresAt: new Date(now.getTime() - 1000),
      createdAt: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
    });
    expect(
      await runManualSearchCleanupJob({}, undefined, { db, now }),
    ).toEqual({ deleted: 1 });
    const afterJob = await db.select().from(schema.manualSearches);
    expect(afterJob.map((row) => row.query)).toEqual(['active']);
  });

  it('returns the latest stored result for the current product and ignores a newer result for another product', async () => {
    await setConfirmedProduct(db, projectId);
    const product = await getConfirmedProduct(userId, projectId, { db });
    expect(product).not.toBeNull();
    const now = new Date('2026-12-15T10:00:00.000Z');
    const storedQuery = formatManualSearchQuery(
      buildManualSearchQueries(product!),
    );
    await db.insert(schema.manualSearches).values([
      {
        id: crypto.randomUUID(),
        userId,
        projectId,
        query: storedQuery,
        answer: { text: 'Same product answer' },
        expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        createdAt: new Date(now.getTime() - 60 * 60 * 1000),
      },
      {
        id: crypto.randomUUID(),
        userId,
        projectId,
        query: 'another product query',
        answer: { text: 'Other product answer' },
        expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
        createdAt: now,
      },
    ]);

    const latest = await getLatestManualSearch(userId, projectId, {
      db,
      now,
    });
    expect(latest?.answer.text).toBe('Same product answer');
    expect(
      await getManualSearchById(userId, projectId, crypto.randomUUID(), { db }),
    ).toBeNull();
  });

  it('enforces the five-per-day limit per user and resets it on the next day', async () => {
    const ai = makeAi(db);
    registerScript('manual.search', () => SIMPLE_ANSWER);
    const now = new Date('2026-12-15T10:00:00.000Z');

    for (let i = 0; i < 5; i += 1) {
      await setConfirmedProduct(db, projectId, {
        manufacturer: 'Bosch',
        model: `LIMIT-MODEL-${i}`,
      });
      const started = await startManualSearch(userId, projectId, {
        db,
        ai,
        now,
      });
      expect(started.jobId).toBeTruthy();
    }
    await setConfirmedProduct(db, projectId, {
      manufacturer: 'Bosch',
      model: 'LIMIT-MODEL-BLOCKED',
    });
    await expect(
      startManualSearch(userId, projectId, { db, ai, now }),
    ).rejects.toMatchObject({ code: 'limit_reached', status: 429 });

    const projectB = await seedProject(db, userB);
    await setConfirmedProduct(db, projectB, {
      manufacturer: 'Bosch',
      model: 'USER-B-MODEL',
    });
    const userBStart = await startManualSearch(userB, projectB, {
      db,
      ai,
      now,
    });
    expect(userBStart.jobId).toBeTruthy();

    const nextDay = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    await setConfirmedProduct(db, projectId, {
      manufacturer: 'Bosch',
      model: 'NEXT-DAY-MODEL',
    });
    const nextDayStart = await startManualSearch(userId, projectId, {
      db,
      ai,
      now: nextDay,
    });
    expect(nextDayStart.jobId).toBeTruthy();
  });

  it('returns usable documents only for linked ready fitting documents, best source first', async () => {
    await setConfirmedProduct(db, projectId);
    const now = new Date('2026-12-15T10:00:00.000Z');
    const manufacturerId = await insertDocument(db, userId, {
      models: ['WAN28281GB'],
      sourceType: 'manufacturer',
      createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
    });
    const standardId = await insertDocument(db, userId, {
      models: ['WAN28281GB'],
      sourceType: 'standard',
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
    });
    const professionalId = await insertDocument(db, userId, {
      models: ['WAN28281GB'],
      sourceType: 'professional',
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
    });
    const userIdDoc = await insertDocument(db, userId, {
      models: ['WAN28281GB'],
      sourceType: 'user',
      createdAt: now,
    });
    const wrongFitId = await insertDocument(db, userId, {
      models: ['WAN28281GB'],
      sourceType: 'manufacturer',
    });
    const processingId = await insertDocument(db, userId, {
      models: ['WAN28281GB'],
      sourceType: 'manufacturer',
      status: 'processing',
    });
    const unlinkedId = await insertDocument(db, userId, {
      models: ['WAN28281GB'],
      sourceType: 'manufacturer',
    });

    await db.insert(schema.projectDocuments).values([
      {
        id: crypto.randomUUID(),
        projectId,
        documentId: manufacturerId,
        fits: true,
      },
      { id: crypto.randomUUID(), projectId, documentId: standardId, fits: true },
      {
        id: crypto.randomUUID(),
        projectId,
        documentId: professionalId,
        fits: true,
      },
      { id: crypto.randomUUID(), projectId, documentId: userIdDoc, fits: true },
      {
        id: crypto.randomUUID(),
        projectId,
        documentId: wrongFitId,
        fits: false,
      },
      {
        id: crypto.randomUUID(),
        projectId,
        documentId: processingId,
        fits: true,
      },
    ]);

    const usable = await getUsableDocuments(projectId, { db });
    expect(usable.map((doc) => doc.id)).toEqual([
      manufacturerId,
      standardId,
      professionalId,
      userIdDoc,
    ]);
    expect(usable.every((doc) => doc.fits)).toBe(true);
    expect(usable.map((doc) => doc.id)).not.toContain(wrongFitId);
    expect(usable.map((doc) => doc.id)).not.toContain(processingId);
    expect(usable.map((doc) => doc.id)).not.toContain(unlinkedId);
  });

  it('lists only the current user documents that match the product', async () => {
    await setConfirmedProduct(db, projectId);
    const ownDocId = await insertDocument(db, userId, {
      models: ['WAN28281GB'],
      title: 'My matching manual',
    });
    const otherDocId = await insertDocument(db, userB, {
      models: ['WAN28281GB'],
      title: 'Other user manual',
    });

    const matching = await listMatchingOwnDocuments(userId, projectId, { db });
    const ids = matching.map((doc) => doc.id);
    expect(ids).toContain(ownDocId);
    expect(ids).not.toContain(otherDocId);
  });

  it('hashes the user id in the rate limit key and separates users', () => {
    const keyA = getManualSearchRateLimitKey(userId);
    const keyB = getManualSearchRateLimitKey(userB);
    expect(keyA).toMatch(/^manual-search:[0-9a-f]{64}$/);
    expect(keyA).not.toContain(userId);
    expect(keyA).not.toBe(keyB);
  });

  it('rejects a search when the confirmed product has no usable details and consumes no quota', async () => {
    await setConfirmedProduct(db, projectId, {
      manufacturer: null,
      model: null,
      serial: null,
      itemType: '',
    });
    const ai = makeAi(db);
    registerScript('manual.search', () => SIMPLE_ANSWER);
    const now = new Date('2026-12-15T10:00:00.000Z');

    await expect(
      startManualSearch(userId, projectId, { db, ai, now }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'no_product_details' },
    });
    await expect(
      executeManualSearch(userId, projectId, { db, ai, now }),
    ).rejects.toMatchObject({
      code: 'bad_request',
      status: 400,
      details: { detail: 'no_product_details' },
    });
    expect(await db.select().from(schema.jobs)).toEqual([]);
    expect(await db.select().from(schema.rateLimits)).toEqual([]);
    expect(await db.select().from(schema.manualSearches)).toEqual([]);
  });
});
