import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { deleteProject } from '@/modules/projects/service';
import {
  clearSearchEmbeddingCacheForTests,
  search,
  suggestSearchForUser,
} from '@/modules/search/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  seedDocument,
  seedFact,
  seedFix,
  seedGuide,
  seedProject,
  seedRecord,
  seedUser,
} from '../../search/helpers';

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

const AI_OFF = {
  available: false,
  reason: 'no_key' as const,
  testMode: false,
};

describe('senior search service boundaries', () => {
  const savedEnv = saveEnv();
  let db: Db;
  let userId: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-senior-boundaries-secret-0123456789abcdef';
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
    await db.delete(schema.lessonContents);
    await db.delete(schema.lessonSearch);
    userId = await seedUser(db, 'en');
  });

  afterEach(() => {
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    clearSearchEmbeddingCacheForTests();
    restoreEnv(savedEnv);
  });

  it('matches 25 only as a whole number in project titles and goals', async () => {
    const exact = await seedProject(db, userId, {
      title: 'Garden hose 25 mm replacement',
      goal: 'My garden hose is 25 mm across and it leaks at the tap.',
      categorySlug: 'plumbing',
    });
    const larger = await seedProject(db, userId, {
      title: 'Pressure washer pump pulsing',
      goal: 'My pressure washer pulses and the gauge reads 250 bar at the lance.',
      categorySlug: 'appliances',
    });
    const decimal = await seedProject(db, userId, {
      title: 'Rusty bolt head',
      goal: 'The rusty bolt head is 25.4 mm and rounded off.',
      categorySlug: 'appliances',
    });

    const result = await search(userId, '25', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    const projectIds = result.hits
      .filter((hit) => hit.type === 'project')
      .map((hit) => hit.meta.projectId);

    expect(projectIds).toContain(exact);
    expect(projectIds).not.toContain(larger);
    expect(projectIds).not.toContain(decimal);
  });

  it('does not match 250 in documents, guides, facts, records or fixes when searching 25', async () => {
    const projectId = await seedProject(db, userId, {
      title: 'Garden hose 25 mm replacement',
      goal: 'My garden hose is 25 mm across and it leaks at the tap.',
      categorySlug: 'plumbing',
    });
    await seedDocument(db, userId, {
      title: 'Pressure washer service manual',
      chunks: [
        {
          text: 'Set the pressure to 250 bar and check the nozzle.',
          pageFrom: 4,
        },
      ],
    });
    await seedGuide(db, projectId, {
      content: {
        title: 'Garden hose repair',
        tools: [{ key: 'wrench', name: 'Adjustable wrench' }],
        steps: [
          {
            key: 'tighten',
            title: 'Tighten the clamp to 250 Nm',
            problems: [],
          },
        ],
      },
    });
    await seedFact(db, projectId, {
      name: 'Working pressure',
      value: '250',
      unit: 'bar',
      quote: 'The pump runs at 250 bar.',
    });
    await seedRecord(db, userId, projectId, {
      title: 'Washer pressure test',
      searchTextOverride: 'Pressure holds at 250 bar after the washer swap.',
    });
    await seedFix(db, userId, {
      faultKey: 'Valve holds at 250 bar after closing',
      symptoms: ['Gauge reads 250 bar'],
      overview: { goal: 'Inspect the valve.', finalResult: 'Valve holds.' },
    });

    const result = await search(userId, '25', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    for (const type of ['document', 'guide', 'fact', 'record', 'fix']) {
      expect(
        result.hits.filter((hit) => hit.type === type),
        `unexpected ${type} hit for a longer number`,
      ).toEqual([]);
    }
  });

  it('finds a shared fix by words in its summary', async () => {
    await seedFix(db, userId, {
      faultKey: 'Washing machine stops with water in the drum',
      symptoms: ['Cycle ends early and water stays'],
      overview: {
        goal: 'Clear the blocked drain pump filter and check the kinked hose.',
        finalResult: 'The machine drains without standing water.',
      },
    });

    const result = await search(userId, 'blocked drain pump filter', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    const fixHit = result.hits.find((hit) => hit.type === 'fix');
    expect(fixHit).toBeDefined();
    expect(fixHit?.title).toContain('Washing machine');
  });

  it('resolves fact tokens in guide titles and snippets', async () => {
    const projectId = await seedProject(db, userId, {
      title: 'Kitchen tap repair',
      goal: 'The kitchen tap drips under the sink and the spout O-ring is worn.',
      categorySlug: 'plumbing',
    });
    const factId = await seedFact(db, projectId, {
      name: 'Spout O-ring size',
      value: '22',
      unit: 'mm',
      quote: 'The spout O-ring is 22 mm.',
    });
    await seedGuide(db, projectId, {
      content: {
        title: `Tap repair with {{fact:${factId}}}`,
        tools: [{ key: 'wrench', name: 'Adjustable wrench' }],
        steps: [
          {
            key: 'fit',
            title: `Fit the {{fact:${factId}}} O-ring`,
            problems: [],
          },
        ],
      },
    });

    const result = await search(userId, 'fit', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    const guideHit = result.hits.find((hit) => hit.type === 'guide');
    expect(guideHit).toBeDefined();
    expect(guideHit?.title).not.toContain('{{');
    expect(guideHit?.snippet).not.toContain('{{');
    expect(guideHit?.title).toContain('22 mm');
    expect(guideHit?.snippet).toContain('22 mm');
    expect(JSON.stringify(guideHit)).not.toContain('{{fact');
  });

  it('returns a document passage with its page, trust label and snippet', async () => {
    const doc = await seedDocument(db, userId, {
      title: 'Washer service manual',
      sourceType: 'manufacturer',
      chunks: [
        {
          text: 'E18 points to a blocked drain pump filter. Clean the filter carefully.',
          pageFrom: 12,
        },
      ],
    });

    const result = await search(userId, 'blocked drain pump filter', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    const hit = result.hits.find((entry) => entry.type === 'document');
    expect(hit?.meta.documentId).toBe(doc.documentId);
    expect(hit?.meta.page).toBe(12);
    expect(hit?.href).toContain('#page=12');
    expect(hit?.trust).toBe('manufacturer');
    expect(hit?.snippet).toContain('blocked drain pump filter');
  });

  it('uses the caller country regional local terms in word search', async () => {
    const jordanUser = await seedUser(db, 'ar', 'JO');
    const projectId = await seedProject(db, jordanUser, {
      title: 'Kitchen sink leak',
      goal: 'My kitchen tap drips under the sink and needs a new washer.',
      categorySlug: 'plumbing',
    });

    const found = await search(jordanUser, 'الحنفية بتنقّط', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    expect(
      found.hits.some(
        (hit) => hit.type === 'project' && hit.meta.projectId === projectId,
      ),
    ).toBe(true);

    const otherUser = await seedUser(db, 'ar', 'US');
    const notFound = await search(otherUser, 'الحنفية بتنقّط', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    expect(notFound.hits.filter((hit) => hit.type === 'project')).toEqual([]);
  });

  it('returns normal results for SQL, HTML, emoji, whitespace and very long text', async () => {
    for (const input of [
      "' OR 1=1 --",
      '<script>alert("x")</script>',
      '😀'.repeat(20),
      'a'.repeat(100_000),
      '   ',
    ]) {
      const result = await search(userId, input, {}, {
        db,
        aiStatusOverride: AI_OFF,
      });
      expect(Array.isArray(result.hits)).toBe(true);
      expect(Array.isArray(result.groups)).toBe(true);
    }
  });

  it('removes a deleted project, its guide, fact and record from search', async () => {
    const projectId = await seedProject(db, userId, {
      title: 'zzseniorgone washing machine repair',
      goal: 'zzseniorgone fault with water left in the drum',
      categorySlug: 'appliances',
    });
    await seedGuide(db, projectId, {
      content: {
        title: 'zzseniorgone repair guide',
        tools: [],
        steps: [{ key: 'step', title: 'zzseniorgone step', problems: [] }],
      },
    });
    await seedFact(db, projectId, {
      name: 'zzseniorgone fact',
      value: '1',
      quote: 'zzseniorgone quote',
    });
    await seedRecord(db, userId, projectId, {
      title: 'zzseniorgone record',
      searchTextOverride: 'zzseniorgone record text',
    });

    const before = await search(userId, 'zzseniorgone', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    expect(before.hits.length).toBeGreaterThan(0);

    await deleteProject(userId, projectId, { db });
    const after = await search(userId, 'zzseniorgone', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    expect(after.hits).toEqual([]);
  });

  it('suggests only the caller own project and document titles', async () => {
    const otherUser = await seedUser(db, 'en');
    await seedProject(db, userId, {
      title: 'Secret kitchen tap project',
      goal: 'My kitchen tap drips under the sink.',
      categorySlug: 'plumbing',
    });
    await seedDocument(db, userId, {
      title: 'Secret washer manual',
      chunks: [{ text: 'Drain pump filter service.', pageFrom: 1 }],
    });

    const own = await suggestSearchForUser(userId, 'secret', { db });
    expect(
      own.some(
        (item) =>
          item.type === 'project' && item.title === 'Secret kitchen tap project',
      ),
    ).toBe(true);
    const other = await suggestSearchForUser(otherUser, 'secret', { db });
    expect(other.some((item) => item.title.includes('Secret'))).toBe(false);
  });
});
