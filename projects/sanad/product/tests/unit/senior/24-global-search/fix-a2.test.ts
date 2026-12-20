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
import {
  seedDocument,
  seedLesson,
  seedProject,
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

const handle = {
  jobId: 'senior-fix-a2-lesson-index',
  userId: '',
  async setProgress() {},
};

describe('senior search fix attempt 2 checks', () => {
  const savedEnv = saveEnv();
  let db: Db;
  let userId: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-senior-fix-a2-secret-0123456789abcdef';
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

  it('finds a decimal number stored as one token in project and document text', async () => {
    const projectId = await seedProject(db, userId, {
      title: 'Rusty bolt head',
      goal: 'The rusty bolt head is 25.4 mm and rounded off.',
      categorySlug: 'appliances',
    });
    const doc = await seedDocument(db, userId, {
      title: 'Washer service manual',
      chunks: [
        {
          text: 'Set the pump clearance to 25.4 mm before tightening the clamp.',
          pageFrom: 3,
        },
      ],
    });

    const result = await search(userId, '25.4', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    const projectFound = result.hits.some(
      (hit) => hit.type === 'project' && hit.meta.projectId === projectId,
    );
    const documentFound = result.hits.some(
      (hit) => hit.type === 'document' && hit.meta.documentId === doc.documentId,
    );
    expect({ project: projectFound, document: documentFound }).toEqual({
      project: true,
      document: true,
    });
  });

  it('finds spaced model codes written with Arabic-Indic digits in documents and lessons', async () => {
    const doc = await seedDocument(db, userId, {
      title: 'Washer service manual',
      models: [],
      chunks: [
        {
          text: 'The rating plate inside the door reads WAN ٢٨٢٨١ GB and shows E18.',
          pageFrom: 7,
        },
      ],
    });
    const lesson = await seedLesson(db, {
      slug: 'washer-rating-plate-arabic-digits',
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
          'The rating plate says WAN ٢٨٢٨١ GB and shows E18 when the drain is blocked.',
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
    const documentFound = result.hits.some(
      (hit) => hit.type === 'document' && hit.meta.documentId === doc.documentId,
    );
    const lessonFound = result.hits.some(
      (hit) => hit.type === 'lesson' && hit.meta.lessonId === lesson.lessonId,
    );
    expect({ document: documentFound, lesson: lessonFound }).toEqual({
      document: true,
      lesson: true,
    });
  });
});
