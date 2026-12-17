import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  completeProject,
  completionListeners,
  getRecord,
  registerRecordJobs,
  setRecordsJobDepsForTests,
  similarProviders,
} from '@/modules/records/service';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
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

const TEST_SECRET = 'sanad-senior-records-fix-a4-secret-0123456789abcdef';

describe('senior records memory fix checks, attempt 4', () => {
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
    completionListeners.length = 0;
    similarProviders.length = 0;
    registerRecordJobs();
    await db.delete(schema.jobs);
  });

  afterEach(() => {
    completionListeners.length = 0;
    similarProviders.length = 0;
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

  it('replaces an English refusal using can’t with a typographic apostrophe', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'The washing machine will not drain water.',
      title: 'Drain filter repair',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(
      userId,
      projectId,
      {
        outcome: 'solved',
        notes: 'Cleaned the drain filter.',
        problems: ['Water stays in the drum'],
      },
      { db },
    );
    registerScript('records.summarise', () => ({
      sentences: [
        'I can\u2019t help with that.',
        'Check the project details again.',
      ],
      symptoms: [],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    const text = record!.summary.sentences.join(' ');
    expect(text).not.toContain('can\u2019t');
    expect(text).toContain('Drain filter repair');
  });

  it('replaces an Arabic refusal with an attached waw prefix and آسف', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: 'الغسالة لا تصرف الماء.',
      title: 'إصلاح مصفاة الغسالة',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(
      userId,
      projectId,
      {
        outcome: 'solved',
        notes: 'نظفت المصفاة.',
        problems: ['الماء يبقى في الحلة'],
      },
      { db },
    );
    registerScript('records.summarise', () => ({
      sentences: [
        'وآسف، لا أملك معلومات كافية عن هذا الطراز.',
        'المشكلة تحتاج إلى فني.',
      ],
      symptoms: [],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    const text = record!.summary.sentences.join(' ');
    expect(text).not.toContain('وآسف');
    expect(text).toContain('إصلاح مصفاة الغسالة');
  });

  it('replaces an Arabic refusal with an attached pronoun on مساعدة', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: 'الغسالة لا تصرف الماء.',
      title: 'إصلاح مصفاة الغسالة',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(
      userId,
      projectId,
      {
        outcome: 'solved',
        notes: 'نظفت المصفاة.',
        problems: ['الماء يبقى في الحلة'],
      },
      { db },
    );
    registerScript('records.summarise', () => ({
      sentences: [
        'لا أستطيع مساعدته.',
        'المشكلة تحتاج إلى فني.',
      ],
      symptoms: [],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    const text = record!.summary.sentences.join(' ');
    expect(text).not.toContain('لا أستطيع مساعدته');
    expect(text).toContain('إصلاح مصفاة الغسالة');
  });
});
