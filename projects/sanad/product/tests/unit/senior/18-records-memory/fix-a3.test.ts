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
import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
import {
  clearJobsRegistryForTests,
  runPendingJobsForTests,
} from '@/server/jobs';
import {
  addGuide,
  seedProject,
  seedUser,
} from '../../records/helpers';

const TEST_SECRET = 'sanad-senior-records-fix-a3-secret-0123456789abcdef';

describe('senior records memory fix checks, attempt 3', () => {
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

  it('keeps a valid Arabic AI summary sentence that contains the letters of a refusal word inside اسفل', async () => {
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
        'يتجمع الماء في اسفل الغسالة.',
        'تنظيف المصفاة حل مشكلة التصريف.',
      ],
      symptoms: ['الماء يبقى في الحلة'],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    expect(record!.summary.sentences).toEqual([
      'يتجمع الماء في اسفل الغسالة.',
      'تنظيف المصفاة حل مشكلة التصريف.',
    ]);
  });

  it('replaces an English refusal written with a typographic apostrophe', async () => {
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
        'I\u2019m unable to help with that.',
        'Check the project details again.',
      ],
      symptoms: [],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    const text = record!.summary.sentences.join(' ');
    expect(text).not.toContain('unable to help');
    expect(text).toContain('Drain filter repair');
  });

  it('replaces an Arabic refusal with an attached conjunction prefix', async () => {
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
        'فأعتذر، لا أملك معلومات كافية عن هذا الطراز.',
        'المشكلة تحتاج إلى فني.',
      ],
      symptoms: [],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    const text = record!.summary.sentences.join(' ');
    expect(text).not.toContain('فأعتذر');
    expect(text).toContain('إصلاح مصفاة الغسالة');
  });

  it('replaces an Arabic refusal that uses an attached pronoun on تقديم', async () => {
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
        'لا أستطيع تقديمه.',
        'المشكلة تحتاج إلى فني.',
      ],
      symptoms: [],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    const text = record!.summary.sentences.join(' ');
    expect(text).not.toContain('لا أستطيع تقديمه');
    expect(text).toContain('إصلاح مصفاة الغسالة');
  });
});
