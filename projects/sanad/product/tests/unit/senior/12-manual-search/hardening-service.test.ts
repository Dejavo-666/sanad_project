import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  ensureManualSearchJobsRegistered,
  startManualSearch,
} from '@/modules/manual-search/service';
import {
  clearScripts,
  createAi,
  registerScript,
  resetAiForTests,
} from '@/server/ai';
import { resetBudgetStateForTests } from '@/server/ai/budget';
import { clearJobsRegistryForTests } from '@/server/jobs';

const TEST_SECRET =
  'sanad-manual-search-senior-hardening-secret-0123456789abcdef';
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
  await db.insert(schema.user).values({ id, name: 'Senior hardening user', email });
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

async function confirmProduct(db: Db, projectId: string): Promise<string> {
  const identificationId = crypto.randomUUID();
  await db.insert(schema.identifications).values({
    id: identificationId,
    projectId,
    version: 1,
    result: {
      itemType: 'Washing machine',
      attributes: [
        {
          key: 'manufacturer',
          label: 'Manufacturer',
          value: 'Bosch',
          confidence: 99,
          basis: 'read_from_label',
          evidence: 'Label',
        },
        {
          key: 'model',
          label: 'Model',
          value: 'WAN28281GB',
          confidence: 99,
          basis: 'read_from_label',
          evidence: 'Label',
        },
      ],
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

async function setProductModel(
  db: Db,
  identificationId: string,
  model: string,
): Promise<void> {
  const [row] = await db
    .select()
    .from(schema.identifications)
    .where(eq(schema.identifications.id, identificationId))
    .limit(1);
  if (!row) {
    throw new Error('Identification row is missing');
  }
  const result = row.result as unknown as {
    attributes: Array<{ key: string; value: string }>;
  };
  const attributes = result.attributes.map((attribute) =>
    attribute.key === 'model' ? { ...attribute, value: model } : attribute,
  );
  await db
    .update(schema.identifications)
    .set({
      result: { ...result, attributes },
      updatedAt: new Date(),
    })
    .where(eq(schema.identifications.id, identificationId));
}

describe('manual search concurrent quota hardening', () => {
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
    userId = await seedUser(db, 'senior-hardening@example.com');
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

  it('spends only one of the five daily searches when two requests for the same product arrive at the same time', async () => {
    const identificationId = await confirmProduct(db, projectId);
    const ai = createAi({ db, env: ENV });
    registerScript('manual.search', () => SIMPLE_ANSWER);
    const now = new Date('2026-12-15T10:00:00.000Z');

    const [first, second] = await Promise.all([
      startManualSearch(userId, projectId, { db, ai, now }),
      startManualSearch(userId, projectId, { db, ai, now }),
    ]);
    expect(first.cached).toBe(false);
    expect(second.cached).toBe(false);
    expect(first.jobId).toBeTruthy();
    expect(second.jobId).toBe(first.jobId);

    for (let i = 0; i < 4; i += 1) {
      await setProductModel(db, identificationId, `MODEL-EXTRA-${i}`);
      const next = await startManualSearch(userId, projectId, { db, ai, now });
      expect(next.jobId).toBeTruthy();
    }
  });
});
