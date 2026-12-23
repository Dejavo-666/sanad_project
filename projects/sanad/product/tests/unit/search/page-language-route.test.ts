import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import { resetEnvForTests } from '@/lib/env';
import type { SessionUser } from '@/server/auth';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import { GET as searchGet } from '@/app/api/search/route';
import { seedUser } from './helpers';

const sessionRef = vi.hoisted(() => ({
  current: null as SessionUser | null,
}));

vi.mock('@/server/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/server/auth')>();
  return {
    ...actual,
    getSessionUserFromHeaders: async () => sessionRef.current,
  };
});

function sessionFor(id: string, locale: 'en' | 'ar'): SessionUser {
  return {
    id,
    email: `route-${id.slice(0, 8)}@example.com`,
    name: 'Page Language Tester',
    role: 'user',
    locale,
    profile: {
      userId: id,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale,
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date(),
      onboardedAt: new Date(),
      planId: 'free',
    },
  };
}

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

describe('search API uses the page language', () => {
  const savedEnv = saveEnv();
  let db: Db;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-route-language-secret-0123456789abcdef';
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    clearScripts();
    resetAiForTests();
    clearJobsRegistryForTests();
    db = await createTestDb();
    sessionRef.current = null;
  });

  afterEach(() => {
    sessionRef.current = null;
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    restoreEnv(savedEnv);
  });

  it('answers search and suggestions in the x-locale page language, not the profile language', async () => {
    const englishProfile = await seedUser(db, 'en');
    sessionRef.current = sessionFor(englishProfile, 'en');

    const searchResponse = await searchGet(
      new Request('http://localhost:3000/api/search?q=home+appliances', {
        headers: { 'x-locale': 'ar' },
      }),
    );
    expect(searchResponse.status).toBe(200);
    const searchData = (await searchResponse.json()) as {
      hits: Array<{ type: string; title: string; href: string }>;
    };
    const categoryHit = searchData.hits.find(
      (hit) => hit.type === 'category',
    );
    expect(categoryHit?.title).toBe('الأجهزة المنزلية');
    expect(categoryHit?.href).toContain('/ar/explore/appliances');

    const suggestionResponse = await searchGet(
      new Request(
        'http://localhost:3000/api/search?q=appliances&mode=suggest',
        { headers: { 'x-locale': 'ar' } },
      ),
    );
    expect(suggestionResponse.status).toBe(200);
    const suggestionData = (await suggestionResponse.json()) as {
      suggestions: Array<{ type: string; title: string }>;
    };
    expect(
      suggestionData.suggestions.some(
        (item) =>
          item.type === 'category' && item.title === 'الأجهزة المنزلية',
      ),
    ).toBe(true);
  });

  it('lets an explicit locale query parameter override the header', async () => {
    const arabicProfile = await seedUser(db, 'ar');
    sessionRef.current = sessionFor(arabicProfile, 'ar');
    const response = await searchGet(
      new Request(
        'http://localhost:3000/api/search?q=home+appliances&locale=en',
        { headers: { 'x-locale': 'ar' } },
      ),
    );
    expect(response.status).toBe(200);
    const data = (await response.json()) as {
      hits: Array<{ type: string; title: string; href: string }>;
    };
    const categoryHit = data.hits.find((hit) => hit.type === 'category');
    expect(categoryHit?.title).toBe('Home Appliances');
    expect(categoryHit?.href).toContain('/en/explore/appliances');
  });
});
