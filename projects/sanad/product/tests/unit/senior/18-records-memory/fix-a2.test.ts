import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { getProject } from '@/modules/projects/service';
import {
  completeProject,
  completionListeners,
  getRecord,
  hideRecord,
  listMaintenanceReminders,
  registerRecordJobs,
  setMaintenanceReminder,
  setRecordsJobDepsForTests,
  similarProviders,
  updateRecord,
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
  loadGuideFixture,
  seedProject,
  seedUser,
} from '../../records/helpers';

const TEST_SECRET = 'sanad-senior-records-fix-a2-secret-0123456789abcdef';

describe('senior records memory fix checks, attempt 2', () => {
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

  function highRiskContent() {
    const content = structuredClone(loadGuideFixture('appliances.en.json'));
    content.finalCheck.checklist = [{ key: 'dry', text: 'The filter door is dry.' }];
    content.finalCheck.tests = ['Run a rinse cycle and check for leaks.'];
    content.finalCheck.expected = ['No water appears under the machine.'];
    return content;
  }

  it('rejects a high-risk solve when a checklist item has no answer field', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter safely',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, {
      content: highRiskContent(),
      riskLevel: 'high',
    });

    await expect(
      completeProject(
        userId,
        projectId,
        {
          outcome: 'solved',
          finalCheck: {
            checklist: [{ key: 'dry' }],
            tests: [{ index: 0, status: 'passed' }],
          },
        },
        { db },
      ),
    ).rejects.toMatchObject({
      status: 409,
      details: expect.objectContaining({ code: 'final_check_incomplete' }),
    });
    expect(await getRecord(userId, projectId, { db })).toBeNull();
  });

  it('leaves the record and project unchanged when editing outcome to solved is rejected after a failed test', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(
      userId,
      projectId,
      {
        outcome: 'partly',
        notes: 'Original note.',
        finalCheck: {
          tests: [{ index: 0, status: 'failed' }],
        },
      },
      { db },
    );

    await expect(
      updateRecord(
        userId,
        projectId,
        { outcome: 'solved', notes: 'Changed note.' },
        { db },
      ),
    ).rejects.toMatchObject({
      status: 409,
      details: expect.objectContaining({ code: 'failed_final_test' }),
    });

    const record = await getRecord(userId, projectId, { db });
    expect(record?.summary.outcome).toBe('partly');
    expect(record?.summary.notes).toBe('Original note.');
    const project = await getProject(userId, projectId, { db });
    expect(project.outcome).toBe('partly');
    expect(project.outcomeNotes).toBe('Original note.');
  });

  it('keeps the hidden flag and other reminders in the summary when one reminder is cleared', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(
      userId,
      projectId,
      {
        outcome: 'solved',
        maintenanceReminders: [
          {
            itemKey: 'maintenance-0',
            text: 'Clean the filter every two months.',
            dueDate: '2026-01-15',
          },
          {
            itemKey: 'maintenance-1',
            text: 'Check the hose every six months.',
            dueDate: '2026-06-15',
          },
        ],
      },
      { db },
    );
    await hideRecord(userId, projectId, true, { db });

    await setMaintenanceReminder(
      userId,
      projectId,
      {
        itemKey: 'maintenance-0',
        text: 'Clean the filter every two months.',
        dueDate: null,
      },
      { db, now: new Date('2026-02-01T00:00:00.000Z') },
    );

    const record = await getRecord(userId, projectId, { db });
    expect(record?.hidden).toBe(true);
    expect(record?.summary.hidden).toBe(true);
    expect(record?.summary.maintenanceReminders).toEqual([
      {
        itemKey: 'maintenance-1',
        text: 'Check the hose every six months.',
        dueDate: '2026-06-15',
      },
    ]);
    expect(
      await listMaintenanceReminders(userId, projectId, { db }),
    ).toEqual([
      {
        itemKey: 'maintenance-1',
        text: 'Check the hose every six months.',
        dueDate: '2026-06-15',
      },
    ]);
  });

  it('rejects an Arabic AI refusal and keeps the Arabic fallback summary', async () => {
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
      sentences: ['عذرًا، لا أستطيع المساعدة في ذلك.'],
      symptoms: [],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    const text = record!.summary.sentences.join(' ');
    expect(text).not.toContain('عذرًا');
    expect(text).not.toContain('أستطيع المساعدة');
    expect(text).toContain('إصلاح مصفاة الغسالة');
  });

  it('keeps a valid English AI summary sentence that uses cannot provide without being a refusal', async () => {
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
        'The damaged seal cannot provide a watertight fit.',
        'Cleaning the filter solved the draining problem.',
      ],
      symptoms: ['Water stays in the drum'],
    }));

    await runPendingJobsForTests({ db });
    const record = await getRecord(userId, projectId, { db });
    expect(record!.summary.sentences).toEqual([
      'The damaged seal cannot provide a watertight fit.',
      'Cleaning the filter solved the draining problem.',
    ]);
  });
});
