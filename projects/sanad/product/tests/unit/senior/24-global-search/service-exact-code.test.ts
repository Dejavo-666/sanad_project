import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { runLessonIndexJob } from '@/modules/search/lesson-index';
import {
  clearSearchEmbeddingCacheForTests,
  search,
} from '@/modules/search/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import { seedDocument, seedLesson, seedProject, seedUser } from '../../search/helpers';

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

const handle = {
  jobId: 'senior-lesson-index',
  userId: '',
  async setProgress() {},
};

describe('senior search exact model codes across providers', () => {
  const savedEnv = saveEnv();
  let db: Db;
  let userId: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-senior-exact-code-secret-0123456789abcdef';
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

  it('finds a project when the goal writes the code with spaces and the query is compact', async () => {
    const projectId = await seedProject(db, userId, {
      title: 'Bosch washer fault',
      goal: 'My Bosch WAN 28281 GB shows E18 and stops with water in the drum.',
      categorySlug: 'appliances',
    });

    const result = await search(userId, 'WAN28281GB', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    expect(
      result.hits.some(
        (hit) => hit.type === 'project' && hit.meta.projectId === projectId,
      ),
    ).toBe(true);
  });

  it('finds an indexed lesson whose text writes the code with spaces and the query is compact', async () => {
    const lesson = await seedLesson(db, {
      slug: 'washer-rating-plate-code',
      title: {
        en: 'Reading the washer rating plate',
        ar: 'قراءة لوحة بيانات الغسالة',
      },
      content: {
        minutes: 10,
        recap: '',
        objectiveBlocks: [],
        intro: 'The rating plate is inside the door.',
        blocks: [
          { type: 'text', heading: 'Label', body: 'Look at the rating plate.' },
        ],
        keyPoints: [
          'The rating plate says WAN 28281 GB and shows E18 when the drain is blocked.',
        ],
        exercise: {
          title: 'Find the code',
          steps: ['Look'],
          doneWhen: 'Found',
          safety: [],
        },
        quiz: [],
      },
    });

    const indexed = await runLessonIndexJob({}, handle, { db });
    expect(indexed.indexed).toBeGreaterThanOrEqual(1);

    const result = await search(userId, 'WAN28281GB', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    expect(
      result.hits.some(
        (hit) => hit.type === 'lesson' && hit.meta.lessonId === lesson.lessonId,
      ),
    ).toBe(true);
  });

  it('finds a document passage whose text writes the code with spaces and the query is compact', async () => {
    const doc = await seedDocument(db, userId, {
      title: 'Washer service manual',
      models: [],
      chunks: [
        {
          text: 'The rating plate inside the door reads WAN 28281 GB and shows E18.',
          pageFrom: 7,
        },
      ],
    });

    const result = await search(userId, 'WAN28281GB', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    expect(
      result.hits.some(
        (hit) =>
          hit.type === 'document' && hit.meta.documentId === doc.documentId,
      ),
    ).toBe(true);
  });
});
