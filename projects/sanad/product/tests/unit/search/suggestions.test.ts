import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { suggestSearchForUser } from '@/modules/search/service';
import {
  clearScripts,
  resetAiForTests,
} from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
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

function restoreEnv(saved: SavedEnv): void {
  for (const key of ENV_KEYS) {
    const value = saved[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  resetEnvForTests();
}

describe('search suggestions', () => {
  const savedEnv = saveEnv();
  let db: Db;
  let userId: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-suggestions-test-secret-0123456789abcdef';
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    db = await createTestDb();
    userId = await seedUser(db, 'en');
  });

  afterEach(() => {
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    restoreEnv(savedEnv);
  });

  it('suggests own projects, document titles and models without calling AI', async () => {
    const projectTitle = 'My Bosch washer WAN28281GB shows E18 and will not drain';
    await seedProject(db, userId, {
      title: projectTitle,
      goal: 'My Bosch WAN28281GB shows E18 and stops with water in the drum.',
      categorySlug: 'appliances',
    });
    await seedDocument(db, userId, {
      title: 'Washer service manual',
      models: ['WAN28281GB', 'WAU28'],
      chunks: [{ text: 'Drain pump filter service.', pageFrom: 3 }],
    });
    await seedLesson(db, {
      slug: 'washer-drain-pump-maintenance',
      title: {
        en: 'Washer drain pump maintenance',
        ar: 'صيانة مضخة تصريف الغسالة',
      },
    });

    const codeSuggestions = await suggestSearchForUser(userId, 'WAN 28281', {
      db,
    });
    expect(codeSuggestions.length).toBeGreaterThan(0);
    expect(codeSuggestions.length).toBeLessThanOrEqual(8);
    expect(
      codeSuggestions.some((item) => item.type === 'project' && item.title === projectTitle),
    ).toBe(true);
    expect(
      codeSuggestions.some((item) => item.type === 'model' && item.title === 'WAN28281GB'),
    ).toBe(true);

    const washerSuggestions = await suggestSearchForUser(userId, 'washer', { db });
    expect(washerSuggestions.some((item) => item.type === 'document')).toBe(true);
    expect(washerSuggestions.some((item) => item.type === 'lesson')).toBe(true);
    expect(
      washerSuggestions.some((item) => item.type === 'project' && item.title === projectTitle),
    ).toBe(true);

    expect(await suggestSearchForUser(userId, 'w', { db })).toEqual([]);
    expect(await suggestSearchForUser(userId, 'nothinglikeit', { db })).toEqual([]);
    const aiCalls = await db.select().from(schema.aiCalls);
    expect(aiCalls).toHaveLength(0);
  });

  it('includes lessons and categories and caps the list at eight', async () => {
    for (let index = 1; index <= 12; index += 1) {
      await seedProject(db, userId, {
        title: `Kitchen leak number ${index}`,
        goal: `The kitchen tap leak number ${index} drips under the sink.`,
        categorySlug: 'plumbing',
      });
    }
    const leakSuggestions = await suggestSearchForUser(userId, 'kitchen leak', { db });
    expect(leakSuggestions).toHaveLength(8);
    expect(leakSuggestions.every((item) => item.type === 'project')).toBe(true);

    const categorySuggestions = await suggestSearchForUser(userId, 'appliances', { db });
    expect(categorySuggestions.some((item) => item.type === 'category')).toBe(true);
    const arabicUser = await seedUser(db, 'ar');
    const arabicCategory = await suggestSearchForUser(arabicUser, 'الأجهزة', {
      db,
    });
    expect(
      arabicCategory.some(
        (item) => item.type === 'category' && item.title === 'الأجهزة المنزلية',
      ),
    ).toBe(true);
  });

  it('uses the page locale for suggestions when it differs from the profile', async () => {
    const englishProfile = await seedUser(db, 'en');
    const suggestions = await suggestSearchForUser(
      englishProfile,
      'home appliances',
      { db, locale: 'ar' },
    );
    const category = suggestions.find((item) => item.type === 'category');
    expect(category?.title).toBe('الأجهزة المنزلية');
  });

  it('keeps a field whose name matches the typed word when more than eight lessons match', async () => {
    // A crowded case built here, so it holds however many real lessons the
    // academy has: ten lessons whose titles start with the typed word sort
    // before the field "Home Appliances" and would fill all eight places.
    for (let index = 1; index <= 10; index += 1) {
      await seedLesson(db, {
        slug: `appliances-crowd-${index}`,
        title: {
          en: `Appliances check ${index}: door seal and filter`,
          ar: `الأجهزة: فحص ${index} لجلدة الباب والفلتر`,
        },
        categorySlug: 'appliances',
      });
    }

    const english = await suggestSearchForUser(userId, 'appliances', { db });
    expect(english).toHaveLength(8);
    expect(
      english.some((item) => item.type === 'category' && item.title === 'Home Appliances'),
    ).toBe(true);
    expect(english.some((item) => item.type === 'lesson')).toBe(true);

    const arabicUser = await seedUser(db, 'ar');
    const arabic = await suggestSearchForUser(arabicUser, 'الأجهزة', { db });
    expect(arabic).toHaveLength(8);
    expect(
      arabic.some(
        (item) => item.type === 'category' && item.title === 'الأجهزة المنزلية',
      ),
    ).toBe(true);
    expect(arabic.some((item) => item.type === 'lesson')).toBe(true);
  });
});
