import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { loadAcademyContent } from '@/modules/academy/loader';
import { resolveProductPath } from '@/db/migrate';
import { runLessonIndexJob } from '@/modules/search/lesson-index';
import {
  ensureSearchJobsRegistered,
  setSearchJobDepsForTests,
} from '@/modules/search/jobs';
import { search } from '@/modules/search/service';
import {
  clearScripts,
  createAi,
  registerScript,
  resetAiForTests,
} from '@/server/ai';
import {
  clearJobsRegistryForTests,
} from '@/server/jobs';
import {
  basisVector,
  seedLesson,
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

function setAiOff(): void {
  process.env.AI_PROVIDER = 'gemini';
  delete process.env.ALLOW_TEST_AI;
  delete process.env.GEMINI_API_KEY;
  resetEnvForTests();
  resetAiForTests();
}

function setScripted(): void {
  process.env.AI_PROVIDER = 'scripted';
  process.env.ALLOW_TEST_AI = '1';
  delete process.env.GEMINI_API_KEY;
  resetEnvForTests();
  resetAiForTests();
}

const handle = {
  jobId: 'lesson-index-job',
  userId: '',
  async setProgress() {},
};

describe('search.index-lessons job and academy loader trigger', () => {
  const savedEnv = saveEnv();
  let db: Db;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-lesson-index-test-secret-0123456789abcdef';
    process.env.APP_URL = 'http://localhost:3000';
    setAiOff();
    clearScripts();
    clearJobsRegistryForTests();
    setSearchJobDepsForTests(null);
    db = await createTestDb();
    await db.delete(schema.lessonContents);
    ensureSearchJobsRegistered();
  });

  afterEach(() => {
    clearJobsRegistryForTests();
    setSearchJobDepsForTests(null);
    clearScripts();
    resetAiForTests();
    restoreEnv(savedEnv);
  });

  it('upserts published lesson rows, searches by words with AI off, and reindexes changed versions', async () => {
    const lesson = await seedLesson(db, {
      slug: 'drain-pump-basics',
      title: { en: 'Drain pump basics', ar: 'أساسيات مضخة التصريف' },
      objectives: [
        { en: 'Identify the drain pump filter', ar: 'تحديد فلتر مضخة التصريف' },
      ],
      content: {
        minutes: 10,
        recap: '',
        objectiveBlocks: [],
        intro: 'Intro',
        blocks: [{ type: 'text', heading: 'H', body: 'Body' }],
        keyPoints: ['Listen for the drain pump hum before opening the filter.'],
        exercise: { title: 'Check', steps: ['Look'], doneWhen: 'Checked', safety: [] },
        quiz: [],
      },
    });

    const first = await runLessonIndexJob({}, handle, { db });
    expect(first).toEqual({ indexed: 1, embedded: 0, aiAvailable: false });
    const rows = await db
      .select()
      .from(schema.lessonSearch)
      .where(eq(schema.lessonSearch.lessonId, lesson.lessonId));
    expect(rows).toHaveLength(1);
    expect(rows[0]?.contentVersion).toBe(1);
    expect(rows[0]?.text).toContain('Drain pump basics');
    expect(rows[0]?.text).toContain('Identify the drain pump filter');
    expect(rows[0]?.text).toContain('Listen for the drain pump hum');
    expect(rows[0]?.embedding).toBeNull();

    const user = await seedUser(db, 'en');
    const wordResult = await search(user, 'drain pump filter', {}, { db });
    expect(
      wordResult.hits.some(
        (hit) =>
          hit.type === 'lesson' &&
          hit.href.includes('/en/academy/lesson/drain-pump-basics'),
      ),
    ).toBe(true);

    const unchanged = await runLessonIndexJob({}, handle, { db });
    expect(unchanged.indexed).toBe(0);
    expect(unchanged.embedded).toBe(0);

    // A new published version changes the indexed text and clears the embedding.
    const now = new Date();
    await db.insert(schema.lessonContents).values({
      id: crypto.randomUUID(),
      lessonId: lesson.lessonId,
      locale: 'en',
      version: 2,
      content: {
        minutes: 10,
        recap: '',
        objectiveBlocks: [],
        intro: 'Updated intro',
        blocks: [{ type: 'text', heading: 'H', body: 'Body' }],
        keyPoints: ['Reset the drain pump impeller by hand and remove lint.'],
        exercise: { title: 'Check', steps: ['Look'], doneWhen: 'Checked', safety: [] },
        quiz: [],
      },
      trust: 'general_ai',
      status: 'published',
      source: 'file',
      createdAt: now,
      updatedAt: now,
    });

    setScripted();
    const ai = createAi({ db });
    const embedInputs: Array<{
      texts: string[];
      titles: (string | null | undefined)[];
      kind: string | undefined;
    }> = [];
    registerScript('search.index-lessons', (input) => {
      embedInputs.push({
        texts: input.texts ?? [],
        titles: input.titles ?? [],
        kind: input.embedKind,
      });
      return (input.texts ?? []).map((_, index) => basisVector(index % 3));
    });

    const second = await runLessonIndexJob({}, handle, { db, ai });
    expect(second.indexed).toBe(1);
    expect(second.embedded).toBe(1);
    expect(second.aiAvailable).toBe(true);
    expect(embedInputs).toHaveLength(1);
    expect(embedInputs[0]?.kind).toBe('document');
    expect(embedInputs[0]?.titles[0]).toBe('Drain pump basics');

    const updatedRows = await db
      .select()
      .from(schema.lessonSearch)
      .where(
        and(
          eq(schema.lessonSearch.lessonId, lesson.lessonId),
          eq(schema.lessonSearch.locale, 'en'),
        ),
      );
    expect(updatedRows[0]?.contentVersion).toBe(2);
    expect(updatedRows[0]?.text).toContain('Reset the drain pump impeller');
    expect(updatedRows[0]?.embedding).not.toBeNull();

    const again = await runLessonIndexJob({}, handle, { db, ai });
    expect(again.indexed).toBe(0);
    expect(again.embedded).toBe(0);
  });

  it('is enqueued once by the academy loader with a stable dedupe key', async () => {
    ensureSearchJobsRegistered();
    await db.delete(schema.jobs);
    await loadAcademyContent(db, {
      coursesFile: resolveProductPath('content', 'academy', 'courses.json'),
      syllabusFiles: [],
      lessonFiles: [],
    });
    const jobs = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.type, 'search.index-lessons'));
    expect(jobs).toHaveLength(1);
    expect(jobs[0]?.dedupeKey).toBe('search.index-lessons');
    expect(jobs[0]?.userId).toBeNull();

    await loadAcademyContent(db, {
      coursesFile: resolveProductPath('content', 'academy', 'courses.json'),
      syllabusFiles: [],
      lessonFiles: [],
    });
    const jobsAfter = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.type, 'search.index-lessons'));
    expect(jobsAfter).toHaveLength(1);
  });
});
