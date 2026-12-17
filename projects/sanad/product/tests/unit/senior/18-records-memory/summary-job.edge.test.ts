import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  completeProject,
  getRecord,
  hideRecord,
  registerRecordJobs,
  runRecordSummaryJob,
  setRecordsJobDepsForTests,
  updateRecord,
} from '@/modules/records/service';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
  setScriptFailure,
} from '@/server/ai';
import {
  clearJobsRegistryForTests,
  runPendingJobsForTests,
} from '@/server/jobs';
import {
  addGuide,
  seedProject,
  seedUser,
} from '../../records/helpers';

const TEST_SECRET = 'sanad-senior-records-summary-job-secret-0123456789abcdef';

describe('senior record summary job edge cases', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;

  beforeAll(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    db = await createTestDb();
  });

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    setRecordsJobDepsForTests(null);
    registerRecordJobs();
    await db.delete(schema.jobs);
  });

  afterEach(() => {
    setRecordsJobDepsForTests(null);
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
  });

  afterAll(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  async function createCompletedProject(input: {
    locale?: 'en' | 'ar';
    title?: string;
    goal?: string;
    notes?: string;
    problems?: string[];
  } = {}): Promise<{ userId: string; projectId: string }> {
    const userId = await seedUser(db, input.locale ?? 'en');
    const projectId = await seedProject(db, userId, {
      goal: input.goal ?? 'The washing machine will not drain water.',
      title: input.title,
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(
      userId,
      projectId,
      {
        outcome: 'solved',
        notes: input.notes ?? 'Cleaned the drain filter.',
        problems: input.problems ?? ['Water stays in the drum'],
      },
      { db },
    );
    return { userId, projectId };
  }

  function directHandle(userId: string) {
    return {
      jobId: 'direct',
      userId,
      setProgress: async () => {},
    };
  }

  it('saves the two sentences and symptoms written by the lite model', async () => {
    const { userId, projectId } = await createCompletedProject();
    registerScript('records.summarise', () => ({
      sentences: [
        'The washing machine did not drain the water.',
        'Cleaning the filter solved the problem.',
      ],
      symptoms: ['Water stays in the drum'],
    }));

    const processed = await runPendingJobsForTests({ db });
    expect(processed).toBe(1);
    const record = await getRecord(userId, projectId, { db });
    expect(record?.summary.sentences).toEqual([
      'The washing machine did not drain the water.',
      'Cleaning the filter solved the problem.',
    ]);
    expect(record?.summary.symptoms).toEqual(['Water stays in the drum']);
  });

  it('falls back to code-built sentences when the AI returns malformed JSON', async () => {
    const { userId, projectId } = await createCompletedProject({
      title: 'Drain filter repair',
    });
    registerScript('records.summarise', () => '{ not valid json at all');

    const processed = await runPendingJobsForTests({ db });
    expect(processed).toBe(1);
    const record = await getRecord(userId, projectId, { db });
    expect(record).not.toBeNull();
    expect(record!.summary.sentences).toHaveLength(2);
    expect(record!.summary.sentences[0]).toContain('Drain filter repair');
  });

  it('falls back when the AI returns an empty object or missing fields', async () => {
    const { userId, projectId } = await createCompletedProject();
    registerScript('records.summarise', () => ({}));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    expect(record!.summary.sentences).toHaveLength(2);
    expect(record!.summary.sentences.every((sentence) => sentence.length > 0)).toBe(
      true,
    );
    expect(record!.summary.symptoms).toContain('Water stays in the drum');
  });

  it('falls back when the AI returns an over-long sentence', async () => {
    const { userId, projectId } = await createCompletedProject();
    registerScript('records.summarise', () => ({
      sentences: ['a'.repeat(900)],
      symptoms: ['Water stays in the drum'],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    expect(record!.summary.sentences).toHaveLength(2);
    expect(record!.summary.sentences.every((sentence) => sentence.length <= 600)).toBe(
      true,
    );
  });

  it('falls back when the AI is unavailable without failing the job', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'The washing machine will not drain water.',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });

    const result = await runRecordSummaryJob(
      { projectId },
      directHandle(userId),
      {
        db,
        aiStatusOverride: { available: false, reason: 'no_key', testMode: false },
      },
    );

    expect(result).not.toBeNull();
    expect(result!.summary.sentences).toHaveLength(2);
    expect(result!.summary.sentences[0]).toContain('The washing machine');
  });

  it('falls back when the daily AI budget is used up', async () => {
    const { userId, projectId } = await createCompletedProject();
    setScriptFailure('records.summarise', 'budget_reached');

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    expect(record).not.toBeNull();
    expect(record!.summary.sentences).toHaveLength(2);
    expect(record!.summary.sentences[0]).toContain('The washing machine');
  });

  it('does not accept an invented torque value from the AI summary', async () => {
    const { userId, projectId } = await createCompletedProject({
      title: 'Drain filter repair',
      goal: 'Clean the blocked drain filter.',
    });
    registerScript('records.summarise', () => ({
      sentences: [
        'Tighten the filter cap to 12 Nm.',
        'The machine drains correctly.',
      ],
      symptoms: ['Water stays in the drum'],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    expect(record!.summary.sentences.join(' ')).not.toContain('12 Nm');
  });

  it('does not store an AI refusal as the record summary', async () => {
    const { userId, projectId } = await createCompletedProject({
      title: 'Drain filter repair',
    });
    registerScript('records.summarise', () => ({
      sentences: ['I am sorry, but I cannot help with that.'],
      symptoms: [],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    const text = record!.summary.sentences.join(' ');
    expect(text).not.toMatch(/sorry|cannot|can't/i);
    expect(text).toContain('Drain filter repair');
  });

  it('does not store an English AI summary for an Arabic record', async () => {
    const { userId, projectId } = await createCompletedProject({
      locale: 'ar',
      title: 'إصلاح مصفاة الغسالة',
      goal: 'الغسالة لا تصرف الماء.',
      notes: 'نظفت المصفاة.',
      problems: ['الماء يبقى في الحلة'],
    });
    registerScript('records.summarise', () => ({
      sentences: [
        'The washing machine drain was fixed.',
        'No more water remains in the drum.',
      ],
      symptoms: ['Water remains in the drum'],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    const text = record!.summary.sentences.join(' ');
    expect(text).not.toContain('The washing machine drain was fixed');
    expect(text).toMatch(/[\u0600-\u06FF]/);
  });

  it('keeps user-edited fields and symptoms after the summary job runs', async () => {
    const { userId, projectId } = await createCompletedProject();
    await updateRecord(
      userId,
      projectId,
      {
        title: 'Edited record title',
        cause: 'Edited cause',
        solution: 'Edited solution',
        notes: 'Edited notes',
        symptoms: ['Edited symptom'],
      },
      { db },
    );
    registerScript('records.summarise', () => ({
      sentences: ['AI first sentence.', 'AI second sentence.'],
      symptoms: ['AI invented symptom'],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    expect(record!.summary.title).toBe('Edited record title');
    expect(record!.summary.cause).toBe('Edited cause');
    expect(record!.summary.solution).toBe('Edited solution');
    expect(record!.summary.notes).toBe('Edited notes');
    expect(record!.summary.symptoms).toEqual(['Edited symptom']);
  });

  it('keeps a hidden record hidden when the summary job runs', async () => {
    const { userId, projectId } = await createCompletedProject();
    await hideRecord(userId, projectId, true, { db });
    registerScript('records.summarise', () => ({
      sentences: ['First sentence.', 'Second sentence.'],
      symptoms: ['Water stays in the drum'],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    expect(record?.hidden).toBe(true);
    expect(record?.summary.hidden).toBe(true);
  });

  it('returns null and leaves the record alone when a different user runs the job', async () => {
    const { userId, projectId } = await createCompletedProject({ title: 'Original title' });
    const otherUserId = await seedUser(db, 'en');

    const result = await runRecordSummaryJob(
      { projectId },
      directHandle(otherUserId),
      { db },
    );

    expect(result).toBeNull();
    expect((await getRecord(userId, projectId, { db }))?.summary.title).toBe(
      'Original title',
    );
  });
});
