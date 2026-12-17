import crypto from 'node:crypto';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { getProject } from '@/modules/projects/service';
import {
  completeProject,
  completionListeners,
  deleteRecord,
  getRecord,
  hideRecord,
  listDueMaintenanceReminders,
  listMaintenanceReminders,
  registerRecordJobs,
  setMaintenanceReminder,
  setRecordsJobDepsForTests,
  similarProviders,
  unhideRecord,
  updateRecord,
} from '@/modules/records/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  addGuide,
  loadGuideFixture,
  seedConfirmedProduct,
  seedProject,
  seedUser,
} from '../../records/helpers';

const TEST_SECRET = 'sanad-senior-records-completion-secret-0123456789abcdef';

describe('senior record completion edge cases', () => {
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

  it('builds the structured summary in code from stored data and excludes the serial number', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'The washing machine will not drain water and leaves a puddle.',
      title: 'Drain filter repair',
      categorySlug: 'appliances',
    });
    await seedConfirmedProduct(db, userId, projectId, {
      manufacturer: 'Bosch',
      model: 'WAU28',
      engineCode: 'B36',
      component: 'Drain pump filter',
      serial: 'SN-SECRET-998877',
    });
    const guide = await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    const now = new Date('2026-12-17T10:00:00.000Z');
    await db.insert(schema.guideProgress).values({
      id: crypto.randomUUID(),
      projectId,
      guideId: guide.id,
      stepKey: guide.content.steps[0]!.key,
      status: 'done',
      note: 'Unplugged and drained with the tray.',
      completedAt: now,
      updatedAt: now,
    });
    await db.insert(schema.projectEvents).values([
      {
        id: crypto.randomUUID(),
        projectId,
        type: 'step_done',
        data: {
          stepKey: guide.content.steps[1]!.key,
          stepTitle: guide.content.steps[1]!.title,
        },
        createdAt: new Date('2026-12-17T09:00:00.000Z'),
      },
      {
        id: crypto.randomUUID(),
        projectId,
        type: 'problem',
        data: { text: 'Water stays in the drum', cause: 'Blocked drain filter' },
        createdAt: new Date('2026-12-17T09:10:00.000Z'),
      },
      {
        id: crypto.randomUUID(),
        projectId,
        type: 'solution',
        data: { text: 'Cleaned the filter housing' },
        createdAt: new Date('2026-12-17T09:20:00.000Z'),
      },
    ]);

    const result = await completeProject(
      userId,
      projectId,
      {
        outcome: 'solved',
        rating: 4,
        notes: 'Replaced the drain filter and tested the machine.',
        problems: ['Standing water in the drum'],
        partsUsed: [
          {
            name: 'Drain filter',
            quantity: 2,
            unit: 'pcs',
            spec: '40 mm mesh',
          },
        ],
        toolsUsed: ['Old towel'],
      },
      { db, now },
    );

    expect(result.project.status).toBe('completed');
    const record = await getRecord(userId, projectId, { db });
    expect(record).not.toBeNull();
    const summary = record!.summary;
    expect(summary.categorySlug).toBe('appliances');
    expect(summary.manufacturer).toBe('Bosch');
    expect(summary.model).toBe('WAU28');
    expect(summary.engineCode).toBe('B36');
    expect(summary.components).toContain('Drain pump filter');
    expect(summary.cause).toBe('Blocked drain filter');
    expect(summary.solution).toBe('Cleaned the filter housing');
    expect(summary.problems).toEqual(['Standing water in the drum']);
    expect(summary.symptoms).toContain('Water stays in the drum');
    expect(summary.parts[0]).toMatchObject({
      name: 'Drain filter',
      quantity: '2',
      unit: 'pcs',
      spec: '40 mm mesh',
    });
    expect(summary.tools[0]?.name).toBe('Old towel');
    expect(summary.stepsDone).toHaveLength(2);
    expect(summary.stepsDone.map((step) => step.stepKey)).toEqual([
      guide.content.steps[0]!.key,
      guide.content.steps[1]!.key,
    ]);
    expect(summary.outcome).toBe('solved');
    expect(summary.rating).toBe(4);
    expect(summary.notes).toBe('Replaced the drain filter and tested the machine.');
    expect(summary.completedAt).toBe(now.toISOString());
    expect(summary.dates.completedAt).toBe(now.toISOString());
    expect(summary.sources.yourRecords.length).toBeGreaterThan(0);
    expect(summary.sources.verifiedCommunity).toEqual([]);
    expect(JSON.stringify(summary)).not.toContain('SN-SECRET-998877');
    expect(JSON.stringify(summary)).not.toContain('serial');
  });

  it('refuses solved for a high-risk project when a final checklist item or test is missing', async () => {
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
            checklist: [{ key: 'dry', checked: true }],
            tests: [{ index: 0 }],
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

  it('refuses solved for a high-risk project when a final test failed', async () => {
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
            checklist: [{ key: 'dry', checked: true }],
            tests: [{ index: 0, status: 'failed' }],
          },
        },
        { db },
      ),
    ).rejects.toMatchObject({
      status: 409,
      details: expect.objectContaining({ code: 'failed_final_test' }),
    });
    expect(await getRecord(userId, projectId, { db })).toBeNull();
  });

  it('refuses solved when a final test failed even on a low-risk project', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });

    await expect(
      completeProject(
        userId,
        projectId,
        {
          outcome: 'solved',
          finalCheck: {
            tests: [{ index: 0, passed: false }],
          },
        },
        { db },
      ),
    ).rejects.toMatchObject({
      status: 409,
      details: expect.objectContaining({ code: 'failed_final_test' }),
    });
  });

  it('does not treat a checklist item with status unanswered as answered for a high-risk solve', async () => {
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
            checklist: [{ key: 'dry', status: 'unanswered' }],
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

  it('does not allow editing outcome to solved after a final test failed', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    const completed = await completeProject(
      userId,
      projectId,
      {
        outcome: 'partly',
        finalCheck: {
          tests: [{ index: 0, status: 'failed' }],
        },
      },
      { db },
    );
    expect(completed.record?.summary.finalCheck.failedTests.length).toBe(1);

    await expect(
      updateRecord(userId, projectId, { outcome: 'solved' }, { db }),
    ).rejects.toMatchObject({
      status: 409,
      details: expect.objectContaining({ code: 'failed_final_test' }),
    });
  });

  it('leaves the project unchanged when a completion carries an invalid maintenance date', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });

    await expect(
      completeProject(
        userId,
        projectId,
        {
          outcome: 'solved',
          maintenanceReminders: [
            {
              itemKey: 'maintenance-0',
              text: 'Clean the filter every two months.',
              dueDate: '2026-02-30',
            },
          ],
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 400 });

    const project = await getProject(userId, projectId, { db });
    expect(project.status).not.toBe('completed');
    expect(project.outcome).toBeNull();
    expect(await getRecord(userId, projectId, { db })).toBeNull();
  });

  it('ends a project as abandoned at any point without guide checks and saves a record', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Replace the kitchen tap cartridge',
      categorySlug: 'plumbing',
    });

    const result = await completeProject(
      userId,
      projectId,
      {
        outcome: 'not_solved',
        abandoned: true,
        notes: 'Stopped because the valve would not close.',
      },
      { db },
    );

    expect(result.project.status).toBe('abandoned');
    expect(result.project.outcome).toBe('not_solved');
    const record = await getRecord(userId, projectId, { db });
    expect(record).not.toBeNull();
    expect(record!.summary.outcome).toBe('not_solved');
    expect(record!.summary.notes).toBe('Stopped because the valve would not close.');
  });

  it('calls completion listeners after saving, keeps going after a listener error, and starts empty', async () => {
    expect(completionListeners).toEqual([]);
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    const calls: Array<{ projectId: string; userId: string; guideId: string | null; outcome: string }> = [];
    let recordVisibleInListener = false;
    completionListeners.push(async (payload) => {
      calls.push(payload);
      const record = await getRecord(payload.userId, payload.projectId, { db });
      recordVisibleInListener = record !== null;
    });
    completionListeners.push(async () => {
      throw new Error('listener failed');
    });
    completionListeners.push(async (payload) => {
      calls.push(payload);
    });

    const result = await completeProject(
      userId,
      projectId,
      { outcome: 'solved' },
      { db },
    );

    expect(result.project.status).toBe('completed');
    expect(recordVisibleInListener).toBe(true);
    expect(calls).toHaveLength(2);
    expect(calls[0]).toEqual({
      projectId,
      userId,
      guideId: null,
      outcome: 'solved',
    });
    expect(calls[1]).toEqual(calls[0]);
  });

  it('answers 404 and stores nothing when another user tries to complete, edit, hide or delete a project record', async () => {
    const userA = await seedUser(db, 'en');
    const userB = await seedUser(db, 'en');
    const projectId = await seedProject(db, userA, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });

    await expect(
      completeProject(userB, projectId, { outcome: 'solved' }, { db }),
    ).rejects.toMatchObject({ status: 404 });

    await completeProject(userA, projectId, { outcome: 'solved' }, { db });
    const original = await getRecord(userA, projectId, { db });
    expect(original).not.toBeNull();

    await expect(
      updateRecord(userB, projectId, { notes: 'changed by B' }, { db }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(hideRecord(userB, projectId, true, { db })).rejects.toMatchObject({
      status: 404,
    });
    await expect(deleteRecord(userB, projectId, { db })).rejects.toMatchObject({
      status: 404,
    });
    await expect(getRecord(userB, projectId, { db })).rejects.toMatchObject({
      status: 404,
    });
    expect((await getRecord(userA, projectId, { db }))?.summary.notes).toBe(
      original!.summary.notes,
    );
  });

  it('deletes only the record and keeps the project and its photo links', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId,
      kind: 'image',
      mime: 'image/jpeg',
      size: 10,
      storageKey: `${userId}/${uploadId}/file.jpg`,
      thumbKey: null,
      originalName: 'before.jpg',
      width: 10,
      height: 10,
      sha256: 'deadbeef',
    });
    await db.insert(schema.projectUploads).values({
      id: crypto.randomUUID(),
      projectId,
      uploadId,
      role: 'before',
    });
    await completeProject(userId, projectId, { outcome: 'solved' }, { db });

    await deleteRecord(userId, projectId, { db });

    expect(await getRecord(userId, projectId, { db })).toBeNull();
    expect((await getProject(userId, projectId, { db })).status).toBe('completed');
    const links = await db
      .select()
      .from(schema.projectUploads)
      .where(eq(schema.projectUploads.projectId, projectId));
    expect(links).toHaveLength(1);
    const uploads = await db
      .select()
      .from(schema.uploads)
      .where(eq(schema.uploads.id, uploadId));
    expect(uploads).toHaveLength(1);
  });

  it('edits record fields, updates the project outcome and hides or unhides the record', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(userId, projectId, { outcome: 'solved' }, { db });

    const edited = await updateRecord(
      userId,
      projectId,
      {
        title: 'Filter cleaned and checked',
        cause: 'Blocked filter',
        solution: 'Cleaned the mesh',
        notes: 'Ran a rinse cycle.',
        symptoms: ['No drain'],
        problems: ['Standing water'],
        parts: [{ name: 'Filter', spec: '40 mm' }],
        tools: ['Towel'],
        outcome: 'partly',
        rating: 3,
      },
      { db },
    );

    expect(edited.summary.title).toBe('Filter cleaned and checked');
    expect(edited.summary.edited).toBe(true);
    expect(edited.summary.editedFields).toEqual(
      expect.arrayContaining(['title', 'cause', 'solution', 'outcome', 'rating']),
    );
    const project = await getProject(userId, projectId, { db });
    expect(project.outcome).toBe('partly');
    expect(project.outcomeNotes).toBe('Ran a rinse cycle.');
    expect(project.rating).toBe(3);

    const hidden = await hideRecord(userId, projectId, true, { db });
    expect(hidden.hidden).toBe(true);
    const restored = await unhideRecord(userId, projectId, { db });
    expect(restored.hidden).toBe(false);
  });

  it('rejects invalid completion bodies and 100,000-character notes without changing the project', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });

    await expect(
      completeProject(userId, projectId, { outcome: 'solved', rating: 6 }, { db }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      completeProject(
        userId,
        projectId,
        { outcome: 'solved', notes: 'a'.repeat(100_000) },
        { db },
      ),
    ).rejects.toMatchObject({ status: 400 });

    const project = await getProject(userId, projectId, { db });
    expect(project.status).not.toBe('completed');
    expect(await getRecord(userId, projectId, { db })).toBeNull();
  });

  it('stores script-like, SQL-like, emoji and Arabic notes as plain text without crashing', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    const notes = `  <script>alert(1)</script> ' OR 1=1; -- 😀 فحص الحنفية \u200F  `;

    const result = await completeProject(
      userId,
      projectId,
      { outcome: 'solved', notes },
      { db },
    );

    expect(result.record?.summary.notes).toBe(
      `<script>alert(1)</script> ' OR 1=1; -- 😀 فحص الحنفية \u200F`,
    );
  });

  it('keeps professional inspection text, done-by and date visible on the record', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });

    const result = await completeProject(
      userId,
      projectId,
      {
        outcome: 'solved',
        professionalInspection: {
          status: 'done',
          doneBy: 'Sara Ahmad',
          date: '2026-12-17',
        },
      },
      { db },
    );

    expect(result.record?.summary.professionalInspection).toEqual({
      text:
        'Call a qualified appliance technician for pump noise, electrical faults or persistent blockages.',
      status: 'done',
      doneBy: 'Sara Ahmad',
      date: '2026-12-17',
    });
  });

  it('rejects an impossible calendar date and lists only due reminders for the owning user', async () => {
    const userA = await seedUser(db, 'en');
    const userB = await seedUser(db, 'en');
    const projectA = await seedProject(db, userA, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    const projectB = await seedProject(db, userB, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });

    await expect(
      setMaintenanceReminder(
        userA,
        projectA,
        {
          itemKey: 'maintenance-0',
          text: 'Clean the filter',
          dueDate: '2026-02-30',
        },
        { db },
      ),
    ).rejects.toMatchObject({ status: 400 });

    await setMaintenanceReminder(
      userA,
      projectA,
      {
        itemKey: 'maintenance-0',
        text: 'Clean the filter',
        dueDate: '2026-01-15',
      },
      { db, now: new Date('2026-01-01T00:00:00.000Z') },
    );
    await setMaintenanceReminder(
      userB,
      projectB,
      {
        itemKey: 'maintenance-0',
        text: 'Clean the other filter',
        dueDate: '2026-01-10',
      },
      { db, now: new Date('2026-01-01T00:00:00.000Z') },
    );

    const dueA = await listDueMaintenanceReminders(userA, {
      db,
      now: new Date('2026-01-15T12:00:00.000Z'),
    });
    expect(dueA.map((item) => item.projectId)).toEqual([projectA]);
    expect(dueA[0]?.dueDate).toBe('2026-01-15');
  });

  it('removes a cleared maintenance reminder from the saved record summary', async () => {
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
        ],
      },
      { db },
    );
    expect(
      (await getRecord(userId, projectId, { db }))?.summary.maintenanceReminders,
    ).toHaveLength(1);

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

    expect(
      await listMaintenanceReminders(userId, projectId, { db }),
    ).toEqual([]);
    expect(
      (await getRecord(userId, projectId, { db }))?.summary.maintenanceReminders,
    ).toEqual([]);
  });
});
