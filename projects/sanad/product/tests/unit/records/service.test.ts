import crypto from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { deleteProject, getProject } from '@/modules/projects/service';
import {
  completeProject,
  completionListeners,
  findSimilar,
  getRecordSummaryRateLimitKey,
  getRecord,
  hideRecord,
  listDueMaintenanceReminders,
  registerRecordJobs,
  runRecordSummaryJob,
  setMaintenanceReminder,
  setRecordsJobDepsForTests,
  similarProviders,
  startFromRecord,
  updateRecord,
} from '@/modules/records/service';
import {
  RECORD_SUMMARY_RATE_LIMIT,
  RECORD_SUMMARY_RATE_WINDOW_SECONDS,
} from '@/modules/records/types';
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
  seedConfirmedProduct,
  seedProject,
  seedUser,
} from './helpers';

const TEST_SECRET = 'sanad-records-unit-test-secret-0123456789abcdef';

function promptText(input: {
  parts?: ReadonlyArray<{ kind: string; text?: string }>;
}): string {
  return (input.parts ?? [])
    .filter((part) => part.kind === 'text')
    .map((part) => (part.kind === 'text' ? part.text ?? '' : ''))
    .join('\n');
}

function extractRows<T>(result: unknown): T[] {
  if (
    typeof result === 'object' &&
    result !== null &&
    'rows' in result &&
    Array.isArray((result as { rows: unknown }).rows)
  ) {
    return (result as { rows: T[] }).rows;
  }
  return [];
}

function installWashingMachineSummaryScript(): { prompts: string[] } {
  const prompts: string[] = [];
  registerScript('records.summarise', (input) => {
    const text = promptText(input);
    prompts.push(text);
    if (text.includes('noisy') || text.includes('rattling')) {
      return {
        sentences: [
          'The washing machine was noisy during the spin cycle.',
          'The fault was traced to a worn drum bearing.',
        ],
        symptoms: ['Loud rattling noise while spinning', 'Noise gets louder at high speed'],
      };
    }
    return {
      sentences: [
        'The washing machine would not drain the water.',
        'Cleaning the blocked filter solved the drain problem.',
      ],
      symptoms: ['Water stays in the drum and does not drain', 'Wet clothes after a cycle'],
    };
  });
  return { prompts };
}

describe('records memory service', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let userA: string;
  let userB: string;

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
    db = await createTestDb();
    userA = await seedUser(db, 'en');
    userB = await seedUser(db, 'ar');
  });

  afterEach(() => {
    completionListeners.length = 0;
    similarProviders.length = 0;
    setRecordsJobDepsForTests(null);
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  it('completes a project, builds the code summary, keeps serials out, and runs listeners safely', async () => {
    const script = installWashingMachineSummaryScript();
    const projectId = await seedProject(db, userA, {
      goal: 'The washing machine will not drain water and leaves a puddle on the floor.',
      categorySlug: 'appliances',
    });
    const product = await seedConfirmedProduct(db, userA, projectId, {
      manufacturer: 'Bosch',
      model: 'WAU28',
      engineCode: 'B36',
      component: 'Drain pump filter',
      serial: 'SN1234567890',
    });
    const guide = await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await db.insert(schema.guideProgress).values({
      id: crypto.randomUUID(),
      projectId,
      guideId: guide.id,
      stepKey: guide.content.steps[0]!.key,
      status: 'done',
      note: 'Unplugged and drained with the tray.',
      completedAt: new Date(),
      updatedAt: new Date(),
    });
    await db.insert(schema.projectEvents).values([
      {
        id: crypto.randomUUID(),
        projectId,
        type: 'problem',
        data: { text: 'Water stays in the drum', cause: 'Blocked drain filter' },
      },
      {
        id: crypto.randomUUID(),
        projectId,
        type: 'solution',
        data: { text: 'Cleaned the filter and housing' },
      },
    ]);

    const calls: Array<{
      projectId: string;
      userId: string;
      guideId: string | null;
      outcome: string;
    }> = [];
    completionListeners.push(async (payload) => {
      calls.push(payload);
    });
    completionListeners.push(async () => {
      throw new Error('listener failed');
    });

    const result = await completeProject(
      userA,
      projectId,
      {
        outcome: 'solved',
        rating: 5,
        notes: 'The machine drains normally now.',
        problems: ['Standing water in the drum'],
        partsUsed: [{ name: 'Drain filter', spec: '40 mm mesh' }],
        toolsUsed: ['Old towel'],
      },
      { db },
    );

    expect(result.project.status).toBe('completed');
    expect(result.project.outcome).toBe('solved');
    expect(result.project.completedAt).not.toBeNull();
    expect(result.jobId).toBeTruthy();
    expect(calls).toEqual([
      {
        projectId,
        userId: userA,
        guideId: guide.id,
        outcome: 'solved',
      },
    ]);

    const record = await getRecord(projectId, { db });
    expect(record).not.toBeNull();
    const summary = record!.summary;
    expect(summary.manufacturer).toBe('Bosch');
    expect(summary.model).toBe('WAU28');
    expect(summary.engineCode).toBe('B36');
    expect(summary.components).toContain('Drain pump filter');
    expect(summary.cause).toBe('Blocked drain filter');
    expect(summary.solution).toBe('Cleaned the filter and housing');
    expect(summary.parts[0]).toMatchObject({
      name: 'Drain filter',
      spec: '40 mm mesh',
    });
    expect(summary.tools[0]?.name).toBe('Old towel');
    expect(summary.problems).toEqual(['Standing water in the drum']);
    expect(summary.stepsDone).toHaveLength(1);
    expect(summary.stepsDone[0]?.title).toBe(guide.content.steps[0]!.title);
    expect(summary.outcome).toBe('solved');
    expect(summary.rating).toBe(5);
    expect(summary.notes).toBe('The machine drains normally now.');
    expect(summary.completedAt).not.toBeNull();
    expect(JSON.stringify(summary)).not.toContain('SN1234567890');
    expect(JSON.stringify(summary)).not.toContain('serial');

    const processed = await runPendingJobsForTests({ db });
    expect(processed).toBe(1);
    const afterJob = await getRecord(projectId, { db });
    expect(afterJob?.summary.sentences).toEqual([
      'The washing machine would not drain the water.',
      'Cleaning the blocked filter solved the drain problem.',
    ]);
    expect(afterJob?.summary.symptoms).toContain(
      'Water stays in the drum and does not drain',
    );
    expect(afterJob?.summary.parts[0]?.spec).toBe('40 mm mesh');
    expect(afterJob?.summary.problems).toEqual(['Standing water in the drum']);
    expect(script.prompts.length).toBeGreaterThan(0);
    expect(script.prompts.join('\n')).not.toContain('SN1234567890');
    expect(product.databaseId).toBeTruthy();

    const rows = extractRows<{
      embedding: unknown;
      search_text: string | null;
    }>(
      await db.execute(sql`
        SELECT embedding, search::text AS search_text
        FROM project_records
        WHERE project_id = ${projectId}
      `),
    );
    expect(rows[0]?.embedding).not.toBeNull();
    expect(rows[0]?.search_text).toContain('washing');
  });

  it('refuses solved for high risk with a failed final test and requires all checks answered', async () => {
    const content = loadGuideFixture('appliances.en.json');
    content.finalCheck.checklist = [{ key: 'dry', text: 'The filter door is dry.' }];
    content.finalCheck.tests = ['Run a rinse cycle and check for leaks.'];
    content.finalCheck.expected = ['No water appears under the machine.'];

    const failedProject = await seedProject(db, userA, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, failedProject, {
      content: structuredClone(content),
      riskLevel: 'high',
    });
    await expect(
      completeProject(
        userA,
        failedProject,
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
      code: 'conflict',
      status: 409,
      details: expect.objectContaining({ code: 'failed_final_test' }),
    });
    expect((await getRecord(failedProject, { db }))).toBeNull();

    await expect(
      completeProject(
        userA,
        failedProject,
        { outcome: 'solved', finalCheck: { tests: [{ index: 0, status: 'passed' }] } },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: expect.objectContaining({ code: 'final_check_incomplete' }),
    });

    const passedProject = await seedProject(db, userA, {
      goal: 'Clean the washing machine filter safely',
      categorySlug: 'appliances',
    });
    await addGuide(db, passedProject, {
      content: structuredClone(content),
      riskLevel: 'high',
    });
    const completed = await completeProject(
      userA,
      passedProject,
      {
        outcome: 'solved',
        finalCheck: {
          checklist: [{ key: 'dry', checked: true }],
          tests: [{ index: 0, status: 'passed' }],
        },
      },
      { db },
    );
    expect(completed.project.status).toBe('completed');
    expect(completed.record?.summary.finalCheck.allAnswered).toBe(true);
  });

  it('saves and edits a record over the hourly AI limit, only without the AI wording', async () => {
    const script = installWashingMachineSummaryScript();
    const projectId = await seedProject(db, userA, {
      goal: 'The washing machine will not drain water and leaves a puddle on the floor.',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId);
    const windowMs = RECORD_SUMMARY_RATE_WINDOW_SECONDS * 1000;
    const start = Math.floor(Date.now() / windowMs) * windowMs;
    for (const windowStart of [start, start + windowMs]) {
      await db.insert(schema.rateLimits).values({
        key: getRecordSummaryRateLimitKey(userA),
        windowStart: new Date(windowStart),
        count: RECORD_SUMMARY_RATE_LIMIT,
      });
    }

    const completed = await completeProject(
      userA,
      projectId,
      { outcome: 'solved', notes: 'Cleaned the blocked drain filter.' },
      { db },
    );
    expect(completed.project.status).toBe('completed');
    const edited = await updateRecord(
      userA,
      projectId,
      { notes: 'Cleaned the drain filter and the hose.' },
      { db },
    );
    expect(edited.summary.notes).toBe('Cleaned the drain filter and the hose.');

    await runPendingJobsForTests({ db });
    expect(script.prompts).toEqual([]);
    const record = await getRecord(userA, projectId, { db });
    expect(record?.summary.notes).toBe('Cleaned the drain filter and the hose.');
    expect(record?.summary.sentences.length).toBe(2);
  });

  it('finds the same fault in other words and the other language, but not unrelated, hidden, or other users records', async () => {
    installWashingMachineSummaryScript();

    const drainProject = await seedProject(db, userA, {
      goal: 'The washing machine will not drain the water and leaves water in the drum.',
      categorySlug: 'appliances',
    });
    await addGuide(db, drainProject);
    await completeProject(
      userA,
      drainProject,
      {
        outcome: 'solved',
        notes: 'Cleaned the blocked drain filter.',
        problems: ['Water stays in the drum'],
      },
      { db },
    );

    const noiseProject = await seedProject(db, userA, {
      goal: 'The washing machine is noisy and rattling during the spin cycle.',
      categorySlug: 'appliances',
    });
    await addGuide(db, noiseProject);
    await completeProject(
      userA,
      noiseProject,
      { outcome: 'partly', notes: 'Adjusted the machine feet.' },
      { db },
    );

    const otherUserProject = await seedProject(db, userB, {
      goal: 'The washing machine will not drain water from the drum.',
      categorySlug: 'appliances',
    });
    await addGuide(db, otherUserProject);
    await completeProject(
      userB,
      otherUserProject,
      { outcome: 'solved', notes: 'Cleared the drain pump.' },
      { db },
    );

    await runPendingJobsForTests({ db });

    const reworded = await findSimilar(
      userA,
      {
        text: 'Washer will not empty, water stays inside the drum',
        categorySlug: 'appliances',
      },
      { db },
    );
    expect(reworded.own.map((match) => match.projectId)).toContain(drainProject);
    expect(reworded.own.map((match) => match.projectId)).not.toContain(noiseProject);
    expect(reworded.own.map((match) => match.projectId)).not.toContain(
      otherUserProject,
    );
    expect(reworded.own.length).toBeLessThanOrEqual(3);

    const arabic = await findSimilar(
      userA,
      {
        text: 'الغسالة لا تصرف الماء ويتجمع الماء في الحلة',
        categorySlug: 'appliances',
      },
      { db },
    );
    expect(arabic.own.map((match) => match.projectId)).toContain(drainProject);
    expect(arabic.own.map((match) => match.projectId)).not.toContain(
      otherUserProject,
    );

    const unrelated = await findSimilar(
      userA,
      { text: 'The bicycle tyre is flat and the wheel rim is bent', categorySlug: 'appliances' },
      { db },
    );
    expect(unrelated.own).toEqual([]);

    const noiseQuery = await findSimilar(
      userA,
      { text: 'Washing machine is rattling loudly when spinning', categorySlug: 'appliances' },
      { db },
    );
    expect(noiseQuery.own.map((match) => match.projectId)).toContain(noiseProject);
    expect(noiseQuery.own.map((match) => match.projectId)).not.toContain(drainProject);

    const otherUserSearch = await findSimilar(
      userB,
      { text: 'washing machine drain water', categorySlug: 'appliances' },
      { db },
    );
    expect(otherUserSearch.own.map((match) => match.projectId)).toEqual([
      otherUserProject,
    ]);

    await hideRecord(userA, drainProject, true, { db });
    const afterHide = await findSimilar(
      userA,
      { text: 'Washer will not empty water', categorySlug: 'appliances' },
      { db },
    );
    expect(afterHide.own.map((match) => match.projectId)).not.toContain(drainProject);
    expect((await getRecord(userA, drainProject, { db }))?.hidden).toBe(true);

    await deleteProject(userA, drainProject, { db });
    expect(await getRecord(drainProject, { db })).toBeNull();
    const remaining = await db
      .select()
      .from(schema.projectRecords)
      .where(eq(schema.projectRecords.projectId, drainProject));
    expect(remaining).toEqual([]);
  });

  it('re-indexes an edited record and keeps edits after the summary job runs', async () => {
    installWashingMachineSummaryScript();
    const projectId = await seedProject(db, userA, {
      goal: 'The washing machine will not drain water.',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId);
    await completeProject(
      userA,
      projectId,
      { outcome: 'solved', notes: 'Cleaned the filter.' },
      { db },
    );
    await runPendingJobsForTests({ db });
    const before = await getRecord(projectId, { db });
    expect(before?.summary.solution).toBe('Cleaned the filter.');

    const edited = await updateRecord(
      userA,
      projectId,
      {
        cause: 'The drain hose was kinked behind the machine.',
        solution: 'Straightened the hose and checked the drain pipe.',
        notes: 'zebraquux replacement drain hose',
        outcome: 'partly',
        rating: 4,
      },
      { db },
    );
    expect(edited.summary.cause).toBe(
      'The drain hose was kinked behind the machine.',
    );
    expect(edited.summary.solution).toBe(
      'Straightened the hose and checked the drain pipe.',
    );
    expect(edited.summary.rating).toBe(4);
    expect(edited.summary.edited).toBe(true);

    const rows = extractRows<{ search_text: string | null }>(
      await db.execute(sql`
        SELECT search::text AS search_text
        FROM project_records
        WHERE project_id = ${projectId}
      `),
    );
    expect(rows[0]?.search_text).toContain('zebraquux');

    await runPendingJobsForTests({ db });
    const afterJob = await getRecord(projectId, { db });
    expect(afterJob?.summary.cause).toBe(
      'The drain hose was kinked behind the machine.',
    );
    expect(afterJob?.summary.solution).toBe(
      'Straightened the hose and checked the drain pipe.',
    );
    expect(afterJob?.summary.notes).toBe('zebraquux replacement drain hose');

    const found = await findSimilar(
      userA,
      {
        text: 'Washing machine drain hose kinked',
        categorySlug: 'appliances',
      },
      { db },
    );
    expect(found.own.map((match) => match.projectId)).toContain(projectId);
  });

  it('starts from a record with a proposed product, linked documents, guide and sourced facts', async () => {
    installWashingMachineSummaryScript();
    const projectId = await seedProject(db, userA, {
      goal: 'The washing machine will not drain water.',
      categorySlug: 'appliances',
    });
    const { databaseId } = await seedConfirmedProduct(db, userA, projectId, {
      manufacturer: 'Bosch',
      model: 'WAU28',
    });
    const guide = await addGuide(db, projectId);
    const factId = crypto.randomUUID();
    await db.insert(schema.facts).values({
      id: factId,
      projectId,
      documentId: databaseId,
      page: 2,
      name: 'Drain filter torque',
      value: '12',
      unit: 'Nm',
      quote: 'Tighten the drain filter cap to 12 Nm in the service manual.',
      trust: 'manufacturer',
      verified: true,
    });
    guide.content.steps[0]!.factIds = [factId];
    guide.content.steps[0]!.instructions[0] = `Use {{fact:${factId}}} carefully.`;
    await addGuide(db, projectId, {
      content: guide.content,
      riskLevel: 'low',
    });
    await completeProject(
      userA,
      projectId,
      { outcome: 'solved', notes: 'Cleaned the filter.' },
      { db },
    );

    const created = await startFromRecord(userA, projectId, {}, { db });
    expect(created.id).not.toBe(projectId);
    expect(created.status).toBe('identifying');

    const newProject = await getProject(userA, created.id, { db });
    expect(newProject.id).toBe(created.id);
    const identificationRows = await db
      .select()
      .from(schema.identifications)
      .where(eq(schema.identifications.projectId, created.id));
    expect(identificationRows).toHaveLength(1);
    expect(identificationRows[0]?.status).toBe('proposed');
    expect(identificationRows[0]?.confirmedByUserAt).toBeNull();
    expect((identificationRows[0]?.result as { itemType?: string }).itemType).toBe(
      'Washing machine',
    );

    const projectDocRows = await db
      .select()
      .from(schema.projectDocuments)
      .where(eq(schema.projectDocuments.projectId, created.id));
    expect(projectDocRows.map((row) => row.documentId)).toContain(databaseId);

    const newGuideRows = await db
      .select()
      .from(schema.guides)
      .where(eq(schema.guides.projectId, created.id));
    expect(newGuideRows).toHaveLength(1);
    const copiedContent = newGuideRows[0]?.content as {
      steps: Array<{ instructions: string[]; factIds: string[] }>;
    };
    expect(JSON.stringify(copiedContent)).not.toContain(factId);

    const copiedFacts = await db
      .select()
      .from(schema.facts)
      .where(eq(schema.facts.projectId, created.id));
    expect(copiedFacts).toHaveLength(1);
    expect(copiedFacts[0]?.documentId).toBe(databaseId);
    expect(copiedFacts[0]?.page).toBe(2);
    expect(copiedFacts[0]?.trust).toBe('manufacturer');
    expect(copiedFacts[0]?.quote).toContain('12 Nm');
    expect(copiedContent.steps[0]?.factIds).toContain(copiedFacts[0]?.id);
    expect(copiedContent.steps[0]?.instructions[0]).toContain(
      `{{fact:${copiedFacts[0]?.id}}}`,
    );
  });

  it('stores maintenance reminders and returns only due ones', async () => {
    const projectId = await seedProject(db, userA, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await setMaintenanceReminder(
      userA,
      projectId,
      {
        itemKey: 'maintenance-0',
        text: 'Clean the filter every two months.',
        dueDate: '2026-01-15',
      },
      { db, now: new Date('2026-01-01T00:00:00.000Z') },
    );
    await setMaintenanceReminder(
      userA,
      projectId,
      {
        itemKey: 'maintenance-1',
        text: 'Check the hose later.',
        dueDate: '2027-12-15',
      },
      { db, now: new Date('2026-01-01T00:00:00.000Z') },
    );
    const due = await listDueMaintenanceReminders(userA, {
      db,
      now: new Date('2026-02-01T00:00:00.000Z'),
    });
    expect(due.map((item) => item.itemKey)).toEqual(['maintenance-0']);
    expect(due[0]?.projectTitle).toBe('Clean the washing machine filter');

    await setMaintenanceReminder(
      userA,
      projectId,
      {
        itemKey: 'maintenance-0',
        text: 'Clean the filter every two months.',
        dueDate: null,
      },
      { db, now: new Date('2026-02-02T00:00:00.000Z') },
    );
    const afterClear = await listDueMaintenanceReminders(userA, {
      db,
      now: new Date('2026-02-02T00:00:00.000Z'),
    });
    expect(afterClear).toEqual([]);
  });

  it('keeps approved community provider results separate from own records', async () => {
    installWashingMachineSummaryScript();
    const projectId = await seedProject(db, userA, {
      goal: 'The washing machine will not drain water.',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId);
    await completeProject(userA, projectId, { outcome: 'solved' }, { db });
    similarProviders.push(async () => [
      {
        fixId: 'fix-community-1',
        title: 'Community drain fix',
        fault: 'Washing machine does not drain water',
        solution: 'Clean the pump filter.',
        outcome: 'solved',
        score: 0.85,
        date: '2026-12-10T00:00:00.000Z',
      },
    ]);
    const results = await findSimilar(
      userA,
      { text: 'washing machine drain water', categorySlug: 'appliances' },
      { db },
    );
    expect(results.own.every((match) => match.source === 'own')).toBe(true);
    expect(results.community).toHaveLength(1);
    expect(results.community[0]?.source).toBe('community');
    expect(results.community[0]?.fixId).toBe('fix-community-1');
    expect(results.length).toBeLessThanOrEqual(3);
  });

  it('runs the records.summarise job directly and returns null for a deleted project', async () => {
    installWashingMachineSummaryScript();
    const projectId = await seedProject(db, userA, {
      goal: 'The washing machine will not drain water.',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId);

    const result = await runRecordSummaryJob(
      { projectId },
      {
        jobId: 'direct',
        userId: userA,
        setProgress: async () => undefined,
      },
      { db, aiStatusOverride: { available: true, testMode: true } },
    );
    expect(result?.summary.sentences).toEqual([
      'The washing machine would not drain the water.',
      'Cleaning the blocked filter solved the drain problem.',
    ]);

    await deleteProject(userA, projectId, { db });
    const deletedResult = await runRecordSummaryJob(
      { projectId },
      {
        jobId: 'direct-2',
        userId: userA,
        setProgress: async () => undefined,
      },
      { db, aiStatusOverride: { available: true, testMode: true } },
    );
    expect(deletedResult).toBeNull();
  });
});
