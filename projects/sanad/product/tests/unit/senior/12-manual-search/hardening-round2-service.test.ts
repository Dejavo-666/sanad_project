import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { getLatestManualSearch } from '@/modules/manual-search/service';
import {
  buildManualSearchQueries,
  formatManualSearchQuery,
} from '@/modules/manual-search/types';
import {
  clearScripts,
  resetAiForTests,
} from '@/server/ai';
import { resetBudgetStateForTests } from '@/server/ai/budget';
import { clearJobsRegistryForTests } from '@/server/jobs';

const TEST_SECRET =
  'sanad-manual-search-senior-round2-secret-0123456789abcdef';

async function seedUser(db: Db, email: string): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({ id, name: 'Senior round 2 user', email });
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

async function confirmProduct(db: Db, projectId: string): Promise<void> {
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
}

describe('manual search round 2 service hardening', () => {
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
    userId = await seedUser(db, 'senior-round2-service@example.com');
    projectId = await seedProject(db, userId);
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

  it('returns the stored result for the current product even when 21 newer results exist for other products', async () => {
    await confirmProduct(db, projectId);
    const now = new Date('2026-12-15T10:00:00.000Z');
    const storedQuery = formatManualSearchQuery(
      buildManualSearchQueries({
        itemType: 'Washing machine',
        manufacturer: 'Bosch',
        model: 'WAN28281GB',
        engineCode: null,
        attributes: [],
        searchTerms: [],
      }),
    );
    const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    await db.insert(schema.manualSearches).values({
      id: crypto.randomUUID(),
      userId,
      projectId,
      query: storedQuery,
      answer: {
        text: 'Matching product result',
        citations: [],
        suggestionsHtml: [],
        queries: [],
      },
      expiresAt,
      createdAt: new Date(now.getTime() - 60 * 60 * 1000),
    });

    await db.insert(schema.manualSearches).values(
      Array.from({ length: 21 }, (_, index) => ({
        id: crypto.randomUUID(),
        userId,
        projectId,
        query: `other product ${index}`,
        answer: {
          text: `Other product result ${index}`,
          citations: [],
          suggestionsHtml: [],
          queries: [],
        },
        expiresAt,
        createdAt: new Date(now.getTime() - 1000 + index),
      })),
    );

    const latest = await getLatestManualSearch(userId, projectId, {
      db,
      now,
    });
    expect(latest?.answer.text).toBe('Matching product result');
  });
});
