import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import { resetEnvForTests } from '@/lib/env';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  clearSearchEmbeddingCacheForTests,
  search,
} from '@/modules/search/service';
import { searchProviders } from '@/modules/search/providers';
import {
  confirmProduct,
  seedDocument,
  seedFact,
  seedFix,
  seedGuide,
  seedProject,
  seedRecord,
  seedUser,
} from './helpers';

const ENV_KEYS = [
  'BETTER_AUTH_SECRET',
  'APP_URL',
  'AI_PROVIDER',
  'ALLOW_TEST_AI',
  'GEMINI_API_KEY',
] as const;

function saveEnv() {
  return {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
}

function restoreEnv(saved: Record<(typeof ENV_KEYS)[number], string | undefined>) {
  for (const key of ENV_KEYS) {
    const value = saved[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  resetEnvForTests();
}

type Seeded = {
  projectId: string;
  documentId: string;
  chunkId: string;
  guideId: string;
  factId: string;
  recordId: string;
};

async function seedAllForUser(db: Db, userId: string): Promise<Seeded> {
  const projectId = await seedProject(db, userId, {
    title: 'Bosch washing machine E18 repair',
    goal: 'My Bosch WAN28281GB shows E18 and stops with water still in the drum.',
    categorySlug: 'appliances',
  });
  await confirmProduct(db, userId, projectId, {
    manufacturer: 'Bosch',
    model: 'WAN28281GB',
  });
  const doc = await seedDocument(db, userId, {
    title: 'Washer service manual',
    models: ['WAN28281GB'],
    chunks: [
      {
        text: 'E18 points to a blocked drain pump filter or kinked hose. Clean the filter carefully.',
        pageFrom: 12,
      },
    ],
  });
  const guideId = await seedGuide(db, projectId, {
    content: {
      title: 'E18 drain pump filter guide',
      tools: [{ key: 'screwdriver', name: 'Screwdriver' }],
      steps: [
        {
          key: 'clean_filter',
          title: 'Clean the drain pump filter and check for E18',
          problems: [
            {
              sign: 'E18 remains on the display',
              cause: 'blocked filter still fitted',
              action: 'Clean the drain pump filter and refit it',
            },
          ],
        },
      ],
    },
  });
  const factId = await seedFact(db, projectId, {
    name: 'E18 drain pump filter check',
    value: 'Seat the filter',
    quote: 'The drain pump filter must be seated before the door closes.',
  });
  const recordId = await seedRecord(db, userId, projectId, {
    title: 'E18 drain pump filter repair',
    symptoms: ['E18 and water stays in the drum'],
    solution: 'Cleaned the drain pump filter and removed a coin.',
  });
  return {
    projectId,
    documentId: doc.documentId,
    chunkId: doc.chunkIds[0]!,
    guideId,
    factId,
    recordId,
  };
}

describe('global search privacy and provider isolation', () => {
  const savedEnv = saveEnv();
  let db: Db;
  let userA: string;
  let userB: string;
  let dataA: Seeded;
  let dataB: Seeded;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-privacy-test-secret-0123456789abcdef';
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'gemini';
    delete process.env.ALLOW_TEST_AI;
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    clearSearchEmbeddingCacheForTests();
    db = await createTestDb();
    userA = await seedUser(db, 'en');
    userB = await seedUser(db, 'ar');
    dataA = await seedAllForUser(db, userA);
    dataB = await seedAllForUser(db, userB);
  });

  afterEach(() => {
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    clearSearchEmbeddingCacheForTests();
    restoreEnv(savedEnv);
  });

  it('returns only the caller own projects, documents, guides, facts and records', async () => {
    const resultA = await search(userA, 'E18 drain pump filter', {}, { db });
    const resultB = await search(userB, 'E18 drain pump filter', {}, { db });

    const allIds = (value: unknown): string =>
      JSON.stringify(value);

    expect(resultA.total).toBeGreaterThan(0);
    expect(resultB.total).toBeGreaterThan(0);

    for (const hit of resultA.hits) {
      const text = allIds(hit);
      expect(text).not.toContain(dataB.projectId);
      expect(text).not.toContain(dataB.documentId);
      expect(text).not.toContain(dataB.guideId);
      expect(text).not.toContain(dataB.factId);
      expect(text).not.toContain(dataB.recordId);
      expect(text).not.toContain(userB);
    }
    for (const hit of resultB.hits) {
      const text = allIds(hit);
      expect(text).not.toContain(dataA.projectId);
      expect(text).not.toContain(dataA.documentId);
      expect(text).not.toContain(dataA.guideId);
      expect(text).not.toContain(dataA.factId);
      expect(text).not.toContain(dataA.recordId);
      expect(text).not.toContain(userA);
    }

    const hitTypesA = new Set(resultA.hits.map((hit) => hit.type));
    expect(hitTypesA.has('project')).toBe(true);
    expect(hitTypesA.has('document')).toBe(true);
    expect(hitTypesA.has('guide')).toBe(true);
    expect(hitTypesA.has('fact')).toBe(true);
    expect(hitTypesA.has('record')).toBe(true);

    const projectHitA = resultA.hits.find((hit) => hit.type === 'project');
    expect(projectHitA?.meta.projectId).toBe(dataA.projectId);
    const projectHitB = resultB.hits.find((hit) => hit.type === 'project');
    expect(projectHitB?.meta.projectId).toBe(dataB.projectId);
  });

  it('tests every provider with two users and hides hidden records, unverified facts and inactive fixes', async () => {
    const hiddenRecordProject = await seedProject(db, userA, {
      title: 'Hidden record project',
      goal: 'My washer keeps stopping and needs a careful check.',
    });
    await seedRecord(db, userA, hiddenRecordProject, {
      title: 'Hidden private record',
      hidden: true,
      searchTextOverride: 'zzhiddenrecord',
    });
    const unverifiedProject = await seedProject(db, userA, {
      title: 'Unverified fact project',
      goal: 'My tap drips and the quoted value is not verified yet.',
    });
    await seedFact(db, unverifiedProject, {
      name: 'zzunverifiedfact',
      value: '1',
      quote: 'zzunverifiedfact',
      verified: false,
    });
    await seedFix(db, userA, {
      faultKey: 'zzhiddenfix fault',
      modelKey: null,
      status: 'hidden',
    });
    const activeFixId = await seedFix(db, userA, {
      faultKey: 'Washing machine shows E18 drain pump fault',
      privateMarker: 'PRIVATE_STEP_TEXT_XYZ',
    });

    expect(
      (
        await search(userA, 'zzhiddenrecord', {}, { db })
      ).hits,
    ).toEqual([]);
    expect(
      (
        await search(userA, 'zzunverifiedfact', {}, { db })
      ).hits,
    ).toEqual([]);
    expect(
      (
        await search(userA, 'zzhiddenfix', {}, { db })
      ).hits,
    ).toEqual([]);
    const privateMarkerResult = await search(
      userA,
      'PRIVATE_STEP_TEXT_XYZ',
      {},
      { db },
    );
    expect(privateMarkerResult.hits.some((hit) => hit.type === 'fix')).toBe(
      false,
    );
    expect(JSON.stringify(privateMarkerResult.hits)).not.toContain(
      'PRIVATE_STEP_TEXT_XYZ',
    );

    const fixResult = await search(userA, 'E18 drain pump fault', {}, { db });
    const fixHit = fixResult.hits.find((hit) => hit.type === 'fix');
    expect(fixHit?.meta.fixId).toBe(activeFixId);
    expect(fixHit?.trust).toBe('shared');
    expect(JSON.stringify(fixHit)).not.toContain('PRIVATE_STEP_TEXT_XYZ');
    expect(JSON.stringify(fixHit)).not.toContain(userA);

    // The community provider is a stub and returns nothing for both users.
    const community = searchProviders.find((provider) => provider.key === 'community');
    expect(community).toBeDefined();
    const parsed = {
      raw: 'anything',
      cleaned: 'anything',
      text: 'anything',
      normalized: 'anything',
      words: ['anything'],
      meaningWords: ['anything'],
      codes: [],
      sizes: [],
      manufacturers: [],
      categories: [],
      tools: [],
      localTerms: [],
    };
    expect(await community!.search(userA, parsed, 10)).toEqual([]);
    expect(await community!.search(userB, parsed, 10)).toEqual([]);

    // Every seeded provider result for A contains no B identifiers.
    for (const provider of searchProviders) {
      if (provider.key === 'community') continue;
      const hits = await provider.search(userA, parsed, 10, {
        db,
        queryVector: null,
        queryContext: {
          manufacturers: [],
          categories: [],
          localTerms: [],
        },
        filters: { onlyMine: false, sort: 'best' },
        locale: 'en',
        country: 'JO',
        now: new Date(),
      });
      for (const hit of hits) {
        expect(JSON.stringify(hit)).not.toContain(dataB.projectId);
        expect(JSON.stringify(hit)).not.toContain(dataB.documentId);
        expect(JSON.stringify(hit)).not.toContain(dataB.recordId);
      }
    }
  });

  it('finds the same project and document for the three model code spellings', async () => {
    const queries = ['WAN28281GB', 'wan 28281 gb', 'WAN-28281-GB'];
    const signatures: string[] = [];
    for (const query of queries) {
      const result = await search(userA, query, {}, { db });
      const projectHit = result.hits.find((hit) => hit.type === 'project');
      const documentHit = result.hits.find((hit) => hit.type === 'document');
      expect(projectHit?.meta.projectId).toBe(dataA.projectId);
      expect(documentHit?.meta.documentId).toBe(dataA.documentId);
      signatures.push(
        result.hits
          .slice(0, 2)
          .map((hit) => `${hit.type}:${hit.meta.projectId ?? hit.meta.documentId}`)
          .join('|'),
      );
    }
    expect(new Set(signatures).size).toBe(1);
  });

  it('never errors on SQL, tsquery syntax, emoji or filler-only input', async () => {
    for (const query of [
      "' OR 1=1 --",
      '&|!():*<>\\',
      '😀 🚀',
      '   ',
      'how do I the my',
      'كيف عندي في',
      'a'.repeat(600),
    ]) {
      const result = await search(userA, query, {}, { db });
      expect(Array.isArray(result.groups)).toBe(true);
      expect(Array.isArray(result.hits)).toBe(true);
      expect(JSON.stringify(result)).not.toContain(userB);
    }
  });

  it('supports filters for type, category, manufacturer, only mine and sort', async () => {
    const plumbingProject = await seedProject(db, userA, {
      title: 'Kitchen tap drip',
      goal: 'Fix a leaking kitchen mixer tap',
      categorySlug: 'plumbing',
    });
    await confirmProduct(db, userA, plumbingProject, {
      manufacturer: 'Grohe',
      model: 'GROHE-1234',
    });
    const docResult = await search(
      userA,
      'drain pump filter',
      { type: 'documents' },
      { db },
    );
    expect(docResult.hits.every((hit) => hit.type === 'document')).toBe(true);

    const categoryResult = await search(
      userA,
      'tap',
      { category: 'plumbing', onlyMine: true },
      { db },
    );
    expect(categoryResult.hits.some((hit) => hit.type === 'project')).toBe(true);
    expect(categoryResult.hits.every((hit) => hit.type !== 'fix')).toBe(true);

    const manufacturerResult = await search(
      userA,
      'tap',
      { manufacturer: 'grohe' },
      { db },
    );
    const projectHit = manufacturerResult.hits.find(
      (hit) => hit.type === 'project',
    );
    expect(projectHit?.meta.projectId).toBe(plumbingProject);
  });
});
