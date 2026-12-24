import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { createDocumentsSearchPostRoute } from '@/modules/documents/http';
import { createProjectSuggestPostRoute } from '@/modules/projects/http';
import { createRecordsSimilarPostRoute } from '@/modules/records/http';
import { similarProviders } from '@/modules/records/service';
import { createProjectRiskPostRoute } from '@/modules/safety/http';
import {
  clearSearchEmbeddingCacheForTests,
  search,
} from '@/modules/search/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import {
  applyTestEnv,
  countRateLimitRows,
  makeJsonRequest,
  makeSessionUser,
  makeStubAi,
  seedProjectRow,
  seedUserRow,
} from './helpers';

function recordSummary(projectId: string): Record<string, unknown> {
  return {
    title: 'Kitchen mixer tap dripped at the spout base',
    goal: 'Stop the hot tap dripping on the worktop',
    categorySlug: 'plumbing',
    manufacturer: 'Hansgrohe',
    model: 'Focus M41',
    itemType: 'Kitchen mixer tap',
    symptoms: ['Water drips from the spout base after closing the lever'],
    solution: 'Replaced the cartridge seal and cleaned the seat',
    outcome: 'solved',
    outcomeLabel: 'Solved',
    projectId,
    date: '2026-12-18T09:30:00.000Z',
    minutes: 35,
    rating: 4,
    photos: [],
    tools: [],
    parts: [],
    steps: [],
    problems: [],
    notes: null,
    editedFields: [],
    hidden: false,
  };
}

describe('user-callable AI features consume a per-user rate limit', () => {
  let db: Db;
  let restoreEnv: () => void = () => {};
  const originalProviders = [...similarProviders];

  beforeEach(async () => {
    restoreEnv = applyTestEnv({
      AI_PROVIDER: 'scripted',
      ALLOW_TEST_AI: '1',
    });
    resetAiForTests();
    clearScripts();
    clearSearchEmbeddingCacheForTests();
    similarProviders.length = 0;
    db = await createTestDb();
  });

  afterEach(() => {
    similarProviders.length = 0;
    similarProviders.push(...originalProviders);
    clearScripts();
    resetAiForTests();
    clearSearchEmbeddingCacheForTests();
    restoreEnv();
  });

  it('rate-limits project category suggestions', async () => {
    const userId = await seedUserRow(db);
    const session = makeSessionUser(userId);
    const route = createProjectSuggestPostRoute({
      db,
      getSession: async () => session,
    });
    const before = await countRateLimitRows(db);
    const response = await route(
      makeJsonRequest('POST', '/api/projects/suggest-category', {
        goal: 'The kitchen tap drips and the pipe under the sink is wet',
      }),
    );
    const text = await response.text();
    expect(response.status, text).toBe(200);
    expect(
      await countRateLimitRows(db),
      'project category suggestions call the AI with no rate limit',
    ).toBeGreaterThan(before);
  });

  it('rate-limits AI risk assessments', async () => {
    const userId = await seedUserRow(db);
    const projectId = await seedProjectRow(db, userId, {
      goal: 'The hot kitchen tap drips at the spout base onto the worktop',
    });
    const { ai, stats } = makeStubAi({
      generate: async () => ({
        level: 'low',
        hazards: [],
        missingInformation: [],
        ruleIds: [],
      }),
    });
    const route = createProjectRiskPostRoute({
      db,
      ai,
      getSession: async () => makeSessionUser(userId),
    });
    const before = await countRateLimitRows(db);
    const response = await route(
      makeJsonRequest('POST', `/api/projects/${projectId}/risk`, {
        text: 'The hot kitchen tap drips at the spout base onto the worktop',
      }),
      { params: Promise.resolve({ id: projectId }) },
    );
    const text = await response.text();
    expect(response.status, text).toBe(200);
    expect(stats.generateCalls).toBeGreaterThan(0);
    expect(
      await countRateLimitRows(db),
      'risk assessment calls the safety AI with no rate limit',
    ).toBeGreaterThan(before);
  });

  it('rate-limits similar-record searches', async () => {
    const userId = await seedUserRow(db);
    const projectId = await seedProjectRow(db, userId);
    const now = new Date('2026-12-20T00:00:00.000Z');
    await db.insert(schema.projectRecords).values({
      id: crypto.randomUUID(),
      projectId,
      userId,
      summary: recordSummary(projectId),
      hidden: false,
      createdAt: now,
      updatedAt: now,
    });
    const { ai, stats } = makeStubAi();
    const route = createRecordsSimilarPostRoute({
      db,
      ai,
      getSession: async () => makeSessionUser(userId),
    });
    const before = await countRateLimitRows(db);
    const response = await route(
      makeJsonRequest('POST', '/api/records/similar', {
        text: 'Kitchen mixer tap drips at the spout base',
        categorySlug: 'plumbing',
      }),
    );
    const text = await response.text();
    expect(response.status, text).toBe(200);
    expect(stats.embedCalls).toBeGreaterThan(0);
    expect(
      await countRateLimitRows(db),
      'similar-record search embeds the query with no rate limit',
    ).toBeGreaterThan(before);
  });

  it('rate-limits document passage searches', async () => {
    const userId = await seedUserRow(db);
    const documentId = crypto.randomUUID();
    const now = new Date('2026-12-20T00:00:00.000Z');
    await db.insert(schema.documents).values({
      id: documentId,
      ownerId: userId,
      title: 'Washing machine service manual',
      sourceType: 'user',
      status: 'ready',
      language: 'en',
      pages: 1,
      models: [],
      createdAt: now,
      updatedAt: now,
    });
    const { ai, stats } = makeStubAi();
    const route = createDocumentsSearchPostRoute({
      db,
      ai,
      getSession: async () => makeSessionUser(userId),
    });
    const before = await countRateLimitRows(db);
    const response = await route(
      makeJsonRequest('POST', '/api/documents/search', {
        query: 'drain pump filter cleaning',
      }),
    );
    const text = await response.text();
    expect(response.status, text).toBe(200);
    expect(stats.embedCalls).toBeGreaterThan(0);
    expect(
      await countRateLimitRows(db),
      'document passage search embeds the query with no rate limit',
    ).toBeGreaterThan(before);
  });

  it('rate-limits global search meaning embeddings', async () => {
    const userId = await seedUserRow(db);
    const { ai, stats } = makeStubAi();
    const before = await countRateLimitRows(db);
    const result = await search(
      { id: userId, locale: 'en' },
      'washing machine drain pump filter',
      {},
      { db, ai, now: new Date('2026-12-20T00:00:00.000Z') },
    );
    expect(result.aiAvailable).toBe(true);
    expect(stats.embedCalls).toBeGreaterThan(0);
    expect(
      await countRateLimitRows(db),
      'global search embeds the query with no rate limit',
    ).toBeGreaterThan(before);
  });
});
