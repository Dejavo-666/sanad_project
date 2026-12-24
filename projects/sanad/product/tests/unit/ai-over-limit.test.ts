import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { toSearchVector } from '@/db/text';
import {
  DOCUMENT_SEARCH_RATE_LIMIT,
  DOCUMENT_SEARCH_RATE_WINDOW_SECONDS,
  getDocumentSearchRateLimitKey,
  searchPassages,
} from '@/modules/documents/search';
import { requestFarmPlan } from '@/modules/farm/service';
import { startIdentification } from '@/modules/identification/service';
import { MANUAL_SEARCH_RATE_LIMIT } from '@/modules/manual-search/types';
import {
  getProjectSuggestRateLimitKey,
  suggestProjectCategory,
} from '@/modules/projects/service';
import {
  PROJECT_SUGGEST_RATE_LIMIT,
  PROJECT_SUGGEST_RATE_WINDOW_SECONDS,
} from '@/modules/projects/types';
import { similarProviders } from '@/modules/records/service';
import {
  findSimilar,
  getRecordsSimilarRateLimitKey,
  SIMILAR_RATE_LIMIT,
} from '@/modules/records/similar';
import {
  assessRisk,
  getSafetyAssessRateLimitKey,
  SAFETY_ASSESS_RATE_LIMIT,
  SAFETY_ASSESS_RATE_WINDOW_SECONDS,
} from '@/modules/safety/service';
import { getSearchQueryRateLimitKey } from '@/modules/search/rate-limit';
import {
  clearSearchEmbeddingCacheForTests,
  search,
} from '@/modules/search/service';
import {
  SEARCH_QUERY_RATE_LIMIT,
  SEARCH_QUERY_RATE_WINDOW_SECONDS,
} from '@/modules/search/types';
import { clearScripts, resetAiForTests } from '@/server/ai';
import {
  applyTestEnv,
  countRateLimitRows,
  makeStubAi,
  seedProjectRow,
  seedUserRow,
} from './senior/28-hardening/helpers';

const HOUR = 60 * 60;

describe('over the hourly AI limit the app keeps working without the AI', () => {
  let db: Db;
  let userId: string;
  let restoreEnv: () => void = () => {};
  const originalProviders = [...similarProviders];

  beforeEach(async () => {
    restoreEnv = applyTestEnv({ AI_PROVIDER: 'scripted', ALLOW_TEST_AI: '1' });
    resetAiForTests();
    clearScripts();
    clearSearchEmbeddingCacheForTests();
    similarProviders.length = 0;
    db = await createTestDb();
    userId = await seedUserRow(db);
  });

  afterEach(() => {
    similarProviders.length = 0;
    similarProviders.push(...originalProviders);
    clearScripts();
    resetAiForTests();
    clearSearchEmbeddingCacheForTests();
    restoreEnv();
  });

  /** Uses up this window and the next one, so a test cannot fall between two. */
  async function useUp(key: string, limit: number, windowSeconds: number): Promise<void> {
    const windowMs = windowSeconds * 1000;
    const start = Math.floor(Date.now() / windowMs) * windowMs;
    for (const windowStart of [start, start + windowMs]) {
      await db
        .insert(schema.rateLimits)
        .values({ key, windowStart: new Date(windowStart), count: limit });
    }
  }

  it('safety information is still given, by the fixed rules', async () => {
    const projectId = await seedProjectRow(db, userId, {
      goal: 'There is a gas leak from the gas pipe under the kitchen sink.',
    });
    await useUp(
      getSafetyAssessRateLimitKey(userId),
      SAFETY_ASSESS_RATE_LIMIT,
      SAFETY_ASSESS_RATE_WINDOW_SECONDS,
    );
    const { ai, stats } = makeStubAi({
      generate: async () => ({ level: 'low', hazards: [], missingInformation: [], ruleIds: [] }),
    });
    const risk = await assessRisk({ id: projectId }, null, null, { db, ai });
    expect(stats.generateCalls).toBe(0);
    expect(risk.level).toBe('professional_only');
    expect(risk.hazards.length).toBeGreaterThan(0);
  });

  it('a harmless job is not called low risk while the AI could not look at it', async () => {
    const projectId = await seedProjectRow(db, userId, {
      title: 'Paint a shelf',
      goal: 'Paint a small wooden shelf with water-based paint',
      categorySlug: 'plumbing',
    });
    await useUp(
      getSafetyAssessRateLimitKey(userId),
      SAFETY_ASSESS_RATE_LIMIT,
      SAFETY_ASSESS_RATE_WINDOW_SECONDS,
    );
    const { ai } = makeStubAi();
    const risk = await assessRisk({ id: projectId }, null, null, { db, ai });
    expect(risk.level).toBe('caution');
  });

  it('manuals are still searched by words', async () => {
    const documentId = crypto.randomUUID();
    await db.insert(schema.documents).values({
      id: documentId,
      ownerId: userId,
      title: 'Washing machine service manual',
      sourceType: 'user',
      status: 'ready',
      language: 'en',
      pages: 1,
      models: [],
    });
    const text = 'Clean the drain pump filter every two months.';
    await db.insert(schema.documentChunks).values({
      id: crypto.randomUUID(),
      documentId,
      pageFrom: 1,
      pageTo: 1,
      text,
      search: toSearchVector(text) as unknown as string,
    });
    await useUp(
      getDocumentSearchRateLimitKey(userId),
      DOCUMENT_SEARCH_RATE_LIMIT,
      DOCUMENT_SEARCH_RATE_WINDOW_SECONDS,
    );
    const { ai, stats } = makeStubAi();
    const passages = await searchPassages(userId, { query: 'drain pump filter' }, { db, ai });
    expect(stats.embedCalls).toBe(0);
    expect(passages.map((passage) => passage.text).join(' ')).toContain('drain pump filter');
  });

  it("a person's own records are still compared by words", async () => {
    const projectId = await seedProjectRow(db, userId);
    await db.insert(schema.projectRecords).values({
      id: crypto.randomUUID(),
      projectId,
      userId,
      summary: {
        title: 'Kitchen mixer tap dripped at the spout base',
        goal: 'Stop the kitchen mixer tap dripping at the spout base',
        categorySlug: 'plumbing',
        itemType: 'Kitchen mixer tap',
        symptoms: ['Kitchen mixer tap drips at the spout base'],
        solution: 'Replaced the cartridge seal',
        outcome: 'solved',
        outcomeLabel: 'Solved',
        projectId,
        date: '2026-12-18T09:30:00.000Z',
        photos: [],
        tools: [],
        parts: [],
        steps: [],
        problems: [],
        notes: null,
        editedFields: [],
        hidden: false,
      },
      hidden: false,
    });
    await useUp(getRecordsSimilarRateLimitKey(userId), SIMILAR_RATE_LIMIT, HOUR);
    const { ai, stats } = makeStubAi();
    const similar = await findSimilar(
      userId,
      { text: 'Kitchen mixer tap drips at the spout base', categorySlug: 'plumbing' },
      { db, ai },
    );
    expect(stats.embedCalls).toBe(0);
    expect(similar.own.map((match) => match.projectId)).toEqual([projectId]);
  });

  it('the search page still finds pages by words and says that meaning search is off', async () => {
    await useUp(
      getSearchQueryRateLimitKey(userId),
      SEARCH_QUERY_RATE_LIMIT,
      SEARCH_QUERY_RATE_WINDOW_SECONDS,
    );
    const { ai, stats } = makeStubAi();
    const result = await search({ id: userId, locale: 'en' }, 'home appliances', {}, { db, ai });
    expect(stats.embedCalls).toBe(0);
    expect(result.hits.some((hit) => hit.type === 'category')).toBe(true);
    expect(result.meaningUnavailable).toBe(true);
  });

  it('a project can still be described: only the suggested field is left out', async () => {
    await useUp(
      getProjectSuggestRateLimitKey(userId),
      PROJECT_SUGGEST_RATE_LIMIT,
      PROJECT_SUGGEST_RATE_WINDOW_SECONDS,
    );
    const { ai, stats } = makeStubAi();
    const result = await suggestProjectCategory(
      userId,
      { goal: 'My kitchen tap drips', locale: 'en' },
      { db, ai },
    );
    expect(result).toEqual({ suggestion: null, reason: 'ai_unavailable' });
    expect(stats.generateCalls).toBe(0);
  });

  it('a request refused because the AI is off does not use up the limit', async () => {
    const projectId = await seedProjectRow(db, userId);
    const off = { available: false, reason: 'no_key', testMode: false } as const;
    await expect(
      startIdentification(userId, projectId, {}, { db, aiStatusOverride: off }),
    ).rejects.toMatchObject({ code: 'ai_unavailable' });
    await expect(
      requestFarmPlan(userId, projectId, {}, { db, aiStatusOverride: off }),
    ).rejects.toMatchObject({ code: 'ai_unavailable' });
    expect(await countRateLimitRows(db)).toBe(0);
  });

  it('the safety net for manual searches lies above what every plan promises', () => {
    const plans = fs.readFileSync(
      path.join(process.cwd(), 'content', 'plans.json'),
      'utf8',
    );
    const amounts = [...plans.matchAll(/"manual_searches_per_day":\s*(\d+)/g)].map(
      (match) => Number(match[1]),
    );
    expect(amounts.length).toBeGreaterThan(3);
    expect(MANUAL_SEARCH_RATE_LIMIT).toBeGreaterThan(Math.max(...amounts));
  });
});
