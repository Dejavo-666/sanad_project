import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import { resetEnvForTests } from '@/lib/env';
import {
  readCachedEmbedding,
  writeCachedEmbedding,
} from '@/modules/search/embedding-cache';
import {
  clearSearchEmbeddingCacheForTests,
  search,
  searchEmbeddingCacheSizeForTests,
} from '@/modules/search/service';
import {
  clearScripts,
  createAi,
  registerScript,
  resetAiForTests,
} from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import { basisVector, seedProject, seedUser } from '../../search/helpers';

const ENV_KEYS = [
  'BETTER_AUTH_SECRET',
  'APP_URL',
  'AI_PROVIDER',
  'ALLOW_TEST_AI',
  'GEMINI_API_KEY',
] as const;

type SavedEnv = Record<(typeof ENV_KEYS)[number], string | undefined>;

function saveEnv(): SavedEnv {
  return {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
}

function restoreEnv(saved: SavedEnv): void {
  for (const key of ENV_KEYS) {
    const value = saved[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  resetEnvForTests();
}

describe('senior search meaning and embedding cache edges', () => {
  const savedEnv = saveEnv();
  let db: Db;
  let userA: string;
  let userB: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-senior-meaning-secret-0123456789abcdef';
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    clearSearchEmbeddingCacheForTests();
    db = await createTestDb();
    userA = await seedUser(db, 'en');
    userB = await seedUser(db, 'ar');
  });

  afterEach(() => {
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    clearSearchEmbeddingCacheForTests();
    restoreEnv(savedEnv);
  });

  it('reuses one cached query vector for two different users with the same text', async () => {
    let calls = 0;
    registerScript('search.query', (input) => {
      calls += 1;
      return (input.texts ?? []).map(() => basisVector(0));
    });
    const ai = createAi({ db });
    const now = new Date('2026-12-20T10:00:00.000Z');
    const options = {
      db,
      ai,
      now,
      aiStatusOverride: { available: true, testMode: true },
    };

    const first = await search(userA, 'drain pump filter', {}, options);
    const second = await search(userB, 'drain pump filter', {}, options);
    expect(calls).toBe(1);
    expect(first.meaningUsed).toBe(true);
    expect(second.meaningUsed).toBe(true);
    expect(searchEmbeddingCacheSizeForTests()).toBe(1);
  });

  it('falls back to word search when the embedding has the wrong dimension', async () => {
    const projectId = await seedProject(db, userA, {
      title: 'Drain pump filter cleaning',
      goal: 'My washer shows E18 and the drain pump filter is blocked.',
      categorySlug: 'appliances',
    });
    let calls = 0;
    registerScript('search.query', (input) => {
      calls += 1;
      return (input.texts ?? []).map(() => [1, 2, 3]);
    });
    const ai = createAi({ db });

    const result = await search(
      userA,
      'blocked drain pump filter',
      {},
      {
        db,
        ai,
        aiStatusOverride: { available: true, testMode: true },
      },
    );
    expect(calls).toBe(1);
    expect(result.meaningUsed).toBe(false);
    expect(result.meaningUnavailable).toBe(true);
    expect(
      result.hits.some(
        (hit) => hit.type === 'project' && hit.meta.projectId === projectId,
      ),
    ).toBe(true);
    expect(searchEmbeddingCacheSizeForTests()).toBe(0);
  });

  it('does not call the AI when meaning is disabled for a word-only search', async () => {
    const projectId = await seedProject(db, userA, {
      title: 'Drain pump filter cleaning',
      goal: 'My washer shows E18 and the drain pump filter is blocked.',
      categorySlug: 'appliances',
    });
    let calls = 0;
    registerScript('search.query', (input) => {
      calls += 1;
      return (input.texts ?? []).map(() => basisVector(0));
    });
    const ai = createAi({ db });

    const result = await search(
      userA,
      'blocked drain pump filter',
      {},
      {
        db,
        ai,
        disableMeaning: true,
        aiStatusOverride: { available: true, testMode: true },
      },
    );
    expect(calls).toBe(0);
    expect(result.meaningDisabled).toBe(true);
    expect(result.meaningUsed).toBe(false);
    expect(
      result.hits.some(
        (hit) => hit.type === 'project' && hit.meta.projectId === projectId,
      ),
    ).toBe(true);
  });

  it('caps the embedding cache at 500 entries and expires entries after one hour', () => {
    clearSearchEmbeddingCacheForTests();
    const nowMs = 1_700_000_000_000;
    for (let index = 0; index < 500; index += 1) {
      writeCachedEmbedding(`query-${index}`, basisVector(0), nowMs);
    }
    expect(searchEmbeddingCacheSizeForTests()).toBe(500);

    writeCachedEmbedding('query-500', basisVector(1), nowMs);
    expect(searchEmbeddingCacheSizeForTests()).toBe(500);
    expect(readCachedEmbedding('query-0', nowMs)).toBeNull();
    expect(readCachedEmbedding('query-1', nowMs)).not.toBeNull();

    writeCachedEmbedding('ttl-check', basisVector(0), nowMs);
    expect(readCachedEmbedding('ttl-check', nowMs)).not.toBeNull();
    expect(
      readCachedEmbedding('ttl-check', nowMs + 60 * 60 * 1000),
    ).toBeNull();
  });
});
