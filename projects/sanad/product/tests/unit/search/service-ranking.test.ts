import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { runLessonIndexJob } from '@/modules/search/lesson-index';
import {
  RRF_K,
  SEARCH_WEIGHTS,
  scoreCandidate,
} from '@/modules/search/ranking';
import {
  clearSearchEmbeddingCacheForTests,
  search,
} from '@/modules/search/service';
import { buildWordVariants } from '@/modules/search/word-variants';
import {
  clearScripts,
  createAi,
  registerScript,
  resetAiForTests,
  setScriptFailure,
  unregisterScript,
} from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  basisVector,
  confirmProduct,
  seedDocument,
  seedLesson,
  seedProject,
  seedUser,
} from './helpers';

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

function setScriptedEnv(): void {
  process.env.BETTER_AUTH_SECRET =
    'sanad-search-ranking-test-secret-0123456789abcdef';
  process.env.APP_URL = 'http://localhost:3000';
  process.env.AI_PROVIDER = 'scripted';
  process.env.ALLOW_TEST_AI = '1';
  delete process.env.GEMINI_API_KEY;
  resetEnvForTests();
}

function setAiOffEnv(): void {
  process.env.BETTER_AUTH_SECRET =
    'sanad-search-ranking-test-secret-0123456789abcdef';
  process.env.APP_URL = 'http://localhost:3000';
  process.env.AI_PROVIDER = 'gemini';
  delete process.env.ALLOW_TEST_AI;
  delete process.env.GEMINI_API_KEY;
  resetEnvForTests();
}

function restoreEnv(saved: SavedEnv): void {
  for (const key of ENV_KEYS) {
    const value = saved[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  resetEnvForTests();
}

const handle = {
  jobId: 'job-1',
  userId: '',
  async setProgress() {},
};

describe('search ranking, caching and meaning search', () => {
  const savedEnv = saveEnv();
  let db: Db;
  let userId: string;

  beforeEach(async () => {
    setScriptedEnv();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    clearSearchEmbeddingCacheForTests();
    db = await createTestDb();
    userId = await seedUser(db, 'en');
  });

  afterEach(() => {
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    clearSearchEmbeddingCacheForTests();
    restoreEnv(savedEnv);
  });

  it('uses the fixed weights, RRF formula and exact-code score', () => {
    expect(SEARCH_WEIGHTS).toMatchObject({
      projects: 1.2,
      documents: 1.15,
      guides: 1.0,
      fixes: 0.97,
      lessons: 0.95,
      categories: 0.8,
      community: 0.9,
    });
    expect(RRF_K).toBe(60);
    expect(
      scoreCandidate({ wordRank: 1, meaningRank: 1 }, 1),
    ).toBeCloseTo(1 / 61 + 1 / 61, 10);
    expect(
      scoreCandidate({ wordRank: 1, meaningRank: null }, 1.2),
    ).toBeCloseTo((1 / 61) * 1.2, 10);
    expect(scoreCandidate({ exact: true }, 1.15)).toBe(1150);
  });

  it('puts exact code hits before ordinary word hits', async () => {
    const exactProject = await seedProject(db, userId, {
      title: 'Bosch WAN28281GB E18 washer',
      goal: 'My Bosch WAN28281GB shows E18 and stops with water in the drum.',
      categorySlug: 'appliances',
    });
    await confirmProduct(db, userId, exactProject, {
      manufacturer: 'Bosch',
      model: 'WAN28281GB',
    });
    await seedDocument(db, userId, {
      title: 'Bosch washer service manual',
      models: ['WAN28281GB'],
      chunks: [{ text: 'Blocked drain pump filter causes E18.', pageFrom: 4 }],
    });
    const wordProject = await seedProject(db, userId, {
      title: 'Washer will not drain',
      goal: 'The washing machine shows E18 with water left inside.',
      categorySlug: 'appliances',
    });
    void wordProject;

    const result = await search(userId, 'WAN28281GB', {}, { db });
    expect(result.hits.length).toBeGreaterThanOrEqual(2);
    const firstTwo = result.hits.slice(0, 2);
    expect(firstTwo.every((hit) => hit.score >= 1000)).toBe(true);
    expect(result.hits[0]?.meta.projectId).toBe(exactProject);
    expect(result.hits[0]?.score).toBeCloseTo(1200, 6);
  });

  it('embeds once per search, caches by normalised text for one hour and falls back on failure', async () => {
    setScriptedEnv();
    resetAiForTests();
    clearSearchEmbeddingCacheForTests();
    const ai = createAi({ db });
    let calls = 0;
    const vector = basisVector(0);
    registerScript('search.query', (input) => {
      calls += 1;
      const texts = input.texts ?? [];
      return texts.map(() => vector);
    });

    const now = new Date('2026-12-20T10:00:00.000Z');
    const first = await search(
      userId,
      'drain pump filter',
      {},
      { db, ai, now, aiStatusOverride: { available: true, testMode: true } },
    );
    expect(first.meaningUsed).toBe(true);
    expect(calls).toBe(1);
    await search(
      userId,
      'drain   pump filter',
      {},
      { db, ai, now: new Date(now.getTime() + 30 * 60 * 1000), aiStatusOverride: { available: true, testMode: true } },
    );
    expect(calls).toBe(1);
    await search(
      userId,
      'drain pump filter',
      {},
      { db, ai, now: new Date(now.getTime() + 61 * 60 * 1000), aiStatusOverride: { available: true, testMode: true } },
    );
    expect(calls).toBe(2);
    await search(
      userId,
      'drain pump filter',
      {},
      { db, ai, now: new Date(now.getTime() + 62 * 60 * 1000), aiStatusOverride: { available: true, testMode: true } },
    );
    expect(calls).toBe(2);

    await search(
      userId,
      'tap washer',
      {},
      { db, ai, now, aiStatusOverride: { available: true, testMode: true } },
    );
    expect(calls).toBe(3);

    setScriptFailure('search.query', 'ai_failed');
    unregisterScript('search.query');
    const failed = await search(
      userId,
      'garden hose',
      {},
      { db, ai, now, aiStatusOverride: { available: true, testMode: true } },
    );
    expect(failed.meaningUsed).toBe(false);
    expect(failed.meaningUnavailable).toBe(true);
    setScriptFailure('search.query', null);
  });

  it('works by words alone when AI is off and reports it', async () => {
    setAiOffEnv();
    resetAiForTests();
    const projectId = await seedProject(db, userId, {
      title: 'Leaking kitchen tap',
      goal: 'The kitchen mixer tap drips under the sink.',
      categorySlug: 'plumbing',
    });
    const result = await search(userId, 'tap drips', {}, { db });
    expect(result.aiAvailable).toBe(false);
    expect(result.meaningUsed).toBe(false);
    expect(result.meaningUnavailable).toBe(true);
    expect(result.hits.some((hit) => hit.meta.projectId === projectId)).toBe(true);
    const aiCalls = await db.select().from(schema.aiCalls);
    expect(aiCalls).toHaveLength(0);
  });

  it('finds an English lesson from an Arabic question through meaning and tags fallback language', async () => {
    setScriptedEnv();
    resetAiForTests();
    clearSearchEmbeddingCacheForTests();
    const targetVector = basisVector(0);
    const farVector = basisVector(1);
    await db.delete(schema.lessonContents);
    const tyreLesson = await seedLesson(db, {
      slug: 'tyre-wear-replacement',
      title: {
        en: 'Tyre wear and when to replace tyres',
        ar: 'تآكل الإطارات ومتى تستبدلها',
      },
      objectives: [
        {
          en: 'Read tyre tread wear indicators and sidewall markings',
          ar: 'قراءة علامات تآكل المداس وكتابات جدار الإطار',
        },
      ],
      content: {
        minutes: 10,
        recap: '',
        objectiveBlocks: [],
        intro: 'Tyres wear gradually.',
        blocks: [{ type: 'text', heading: 'Tread', body: 'Tread depth matters.' }],
        keyPoints: ['Check tread wear indicators and uneven tyre wear signs.'],
        exercise: { title: 'Check', steps: ['Look'], doneWhen: 'Checked', safety: [] },
        quiz: [],
      },
    });
    await seedLesson(db, {
      slug: 'solar-inverter-voltage',
      title: {
        en: 'Solar inverter DC voltage basics',
        ar: 'أساسيات جهد العاكس الشمسي',
      },
      content: {
        minutes: 10,
        recap: '',
        objectiveBlocks: [],
        intro: 'Inverter voltage.',
        blocks: [{ type: 'text', heading: 'Voltage', body: 'DC voltage safety.' }],
        keyPoints: ['Measure DC voltage safely before opening covers.'],
        exercise: { title: 'Check', steps: ['Look'], doneWhen: 'Checked', safety: [] },
        quiz: [],
      },
    });

    const ai = createAi({ db });
    const embedCalls: Array<{ kind: string | undefined; titles: (string | null | undefined)[] }> = [];
    registerScript('search.index-lessons', (input) => {
      const texts = input.texts ?? [];
      const titles = input.titles ?? [];
      embedCalls.push({ kind: input.embedKind, titles });
      return texts.map((text, index) => {
        const combined = `${titles[index] ?? ''} ${text}`;
        return /tyre|tread|إطار/i.test(combined) ? targetVector : farVector;
      });
    });
    registerScript('search.query', (input) => {
      const texts = input.texts ?? [];
      return texts.map(() => targetVector);
    });

    const indexResult = await runLessonIndexJob({}, handle, { db, ai });
    expect(indexResult.indexed).toBeGreaterThanOrEqual(2);
    expect(indexResult.embedded).toBe(indexResult.indexed);
    expect(embedCalls[0]?.kind).toBe('document');
    expect(embedCalls[0]?.titles.length).toBeGreaterThan(0);

    const stored = await db
      .select({
        lessonId: schema.lessonSearch.lessonId,
        embedding: schema.lessonSearch.embedding,
      })
      .from(schema.lessonSearch)
      .where(eq(schema.lessonSearch.lessonId, tyreLesson.lessonId));
    expect(stored.length).toBeGreaterThan(0);

    const arabicQuestion = 'كيف أعرف إذا كان إطار السيارة يحتاج تغيير؟';
    const result = await search(userId, arabicQuestion, {}, {
      db,
      ai,
      aiStatusOverride: { available: true, testMode: true },
    });
    const lessonHit = result.hits.find((hit) => hit.type === 'lesson');
    expect(lessonHit?.title).toContain('Tyre wear');
    expect(lessonHit?.href).toContain('/en/academy/lesson/tyre-wear-replacement');
    expect(lessonHit?.meta.languageTag ?? null).toBeNull();
    expect(result.hits.some((hit) => hit.title.includes('Solar inverter'))).toBe(false);

    const arabicUser = await seedUser(db, 'ar');
    const fallback = await search(arabicUser, 'tyre wear', {}, {
      db,
      ai,
      aiStatusOverride: { available: true, testMode: true },
    });
    const fallbackHit = fallback.hits.find((hit) => hit.type === 'lesson');
    expect(fallbackHit?.meta.languageTag).toBe('en');
    expect(fallbackHit?.href).toContain('/ar/academy/lesson/tyre-wear-replacement');
  });

  it('returns categories in the user language and applies the category weight', async () => {
    const result = await search(userId, 'home appliances', {}, { db });
    const categoryHit = result.hits.find((hit) => hit.type === 'category');
    expect(categoryHit?.title).toBe('Home Appliances');
    expect(categoryHit?.trust).toBe('catalog');
    expect(categoryHit?.href).toContain('/en/explore/appliances');

    const arabicUser = await seedUser(db, 'ar');
    const arabic = await search(arabicUser, 'الأجهزة المنزلية', {}, { db });
    const arabicHit = arabic.hits.find((hit) => hit.type === 'category');
    expect(arabicHit?.title).toBe('الأجهزة المنزلية');
    expect(arabicHit?.href).toContain('/ar/explore/appliances');
  });

  it('uses the page language when it differs from the saved profile language', async () => {
    const englishProfile = await seedUser(db, 'en');
    const pageArabic = await search(englishProfile, 'home appliances', {}, {
      db,
      locale: 'ar',
    });
    const arabicCategory = pageArabic.hits.find(
      (hit) => hit.type === 'category',
    );
    expect(arabicCategory?.title).toBe('الأجهزة المنزلية');
    expect(arabicCategory?.href).toContain('/ar/explore/appliances');

    const arabicProfile = await seedUser(db, 'ar');
    const pageEnglish = await search(arabicProfile, 'home appliances', {}, {
      db,
      locale: 'en',
    });
    const englishCategory = pageEnglish.hits.find(
      (hit) => hit.type === 'category',
    );
    expect(englishCategory?.title).toBe('Home Appliances');
    expect(englishCategory?.href).toContain('/en/explore/appliances');
  });

  it('matches Arabic forms with prefix, plural and pronoun variants without substring matching', () => {
    const variants = buildWordVariants('حنفية');
    expect(variants).toContain('والحنفيه');
    expect(variants).toContain('بالحنفيه');
    expect(variants).toContain('حنفيات');
    const brake = buildWordVariants('فراملها');
    expect(brake).toContain('فرامل');
    expect(brake).not.toContain('فراملشيء');
  });
});
