import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import { resetEnvForTests } from '@/lib/env';
import {
  createCompleteProjectPostRoute,
  createMaintenanceGetRoute,
  createMaintenancePutRoute,
  createProjectExportGetRoute,
  createRecordPatchRoute,
  createRecordsSimilarPostRoute,
  createStartFromRecordPostRoute,
} from '@/modules/records/http';
import {
  registerRecordJobs,
  similarProviders,
  completionListeners,
} from '@/modules/records/service';
import type { SessionUser } from '@/server/auth';
import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests, runPendingJobsForTests } from '@/server/jobs';
import {
  addGuide,
  loadGuideFixture,
  seedProject,
  seedUser,
} from './helpers';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-records-routes-test-secret-0123456789abcdef';

function makeSessionUser(id: string): SessionUser {
  return {
    id,
    email: `${id}@example.com`,
    name: 'Record Route User',
    role: 'user',
    locale: 'en',
    profile: {
      userId: id,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale: 'en',
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date('2026-12-14T00:00:00.000Z'),
      onboardedAt: new Date('2026-12-14T00:00:00.000Z'),
      planId: 'free',
    },
  };
}

function jsonRequest(
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  path: string,
  body?: unknown,
): Request {
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function routeContext(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

describe('records API routes', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;
  let userId: string;
  let otherId: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = ORIGIN;
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    completionListeners.length = 0;
    similarProviders.length = 0;
    registerRecordJobs();
    registerScript('records.summarise', () => ({
      sentences: [
        'The washing machine did not drain the water.',
        'Cleaning the filter solved the problem.',
      ],
      symptoms: ['Water stays in the drum'],
    }));
    db = await createTestDb();
    userId = await seedUser(db, 'en');
    otherId = await seedUser(db, 'en');
  });

  afterEach(() => {
    completionListeners.length = 0;
    similarProviders.length = 0;
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  it('validates completion, refuses a failed high-risk test, and saves a valid completion', async () => {
    const content = loadGuideFixture('appliances.en.json');
    content.finalCheck.checklist = [{ key: 'dry', text: 'Filter door is dry.' }];
    content.finalCheck.tests = ['Run a rinse cycle.'];
    content.finalCheck.expected = ['No leak.'];
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine drain filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { content, riskLevel: 'high' });
    const route = createCompleteProjectPostRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });

    const bad = await route(
      jsonRequest('POST', `/api/projects/${projectId}/complete`, {
        outcome: 'solved',
        rating: 9,
      }),
      routeContext({ id: projectId }),
    );
    expect(bad.status).toBe(400);

    const failed = await route(
      jsonRequest('POST', `/api/projects/${projectId}/complete`, {
        outcome: 'solved',
        finalCheck: {
          checklist: [{ key: 'dry', checked: true }],
          tests: [{ index: 0, status: 'failed' }],
        },
      }),
      routeContext({ id: projectId }),
    );
    expect(failed.status).toBe(409);
    const failedBody = (await failed.json()) as {
      error: { code: string; details: { code: string } };
    };
    expect(failedBody.error.details.code).toBe('failed_final_test');

    const ok = await route(
      jsonRequest('POST', `/api/projects/${projectId}/complete`, {
        outcome: 'solved',
        rating: 5,
        notes: 'Works again.',
        problems: [],
        partsUsed: ['Filter'],
        toolsUsed: ['Towel'],
        finalCheck: {
          checklist: [{ key: 'dry', checked: true }],
          tests: [{ index: 0, status: 'passed' }],
        },
      }),
      routeContext({ id: projectId }),
    );
    expect(ok.status).toBe(200);
    const okBody = (await ok.json()) as {
      project: { status: string; outcome: string };
      record: { summary: { outcome: string } };
    };
    expect(okBody.project.status).toBe('completed');
    expect(okBody.project.outcome).toBe('solved');
    expect(okBody.record.summary.outcome).toBe('solved');
  });

  it('serves similar records to the signed-in user and hides other users records', async () => {
    const ownProject = await seedProject(db, userId, {
      goal: 'The washing machine will not drain water.',
      categorySlug: 'appliances',
    });
    await addGuide(db, ownProject);
    const otherProject = await seedProject(db, otherId, {
      goal: 'The washing machine will not drain water.',
      categorySlug: 'appliances',
    });
    await addGuide(db, otherProject);

    const completeRoute = createCompleteProjectPostRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    await completeRoute(
      jsonRequest('POST', `/api/projects/${ownProject}/complete`, {
        outcome: 'solved',
      }),
      routeContext({ id: ownProject }),
    );
    const otherCompleteRoute = createCompleteProjectPostRoute({
      db,
      getSession: async () => makeSessionUser(otherId),
    });
    await otherCompleteRoute(
      jsonRequest('POST', `/api/projects/${otherProject}/complete`, {
        outcome: 'solved',
      }),
      routeContext({ id: otherProject }),
    );
    await runPendingJobsForTests({ db });

    const similarRoute = createRecordsSimilarPostRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const response = await similarRoute(
      jsonRequest('POST', '/api/records/similar', {
        text: 'Washer does not empty water',
        categorySlug: 'appliances',
      }),
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      own: Array<{ projectId: string }>;
      community: unknown[];
    };
    expect(body.own.map((match) => match.projectId)).toContain(ownProject);
    expect(body.own.map((match) => match.projectId)).not.toContain(otherProject);
    expect(body.community).toEqual([]);
  });

  it('exports a ZIP, updates records and reminders, and starts a new project from a record', async () => {
    const projectId = await seedProject(db, userId, {
      goal: 'The washing machine will not drain water.',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId);
    const completeRoute = createCompleteProjectPostRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    await completeRoute(
      jsonRequest('POST', `/api/projects/${projectId}/complete`, {
        outcome: 'solved',
        notes: 'First save.',
      }),
      routeContext({ id: projectId }),
    );

    const exportRoute = createProjectExportGetRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const exported = await exportRoute(
      new Request(`${ORIGIN}/api/projects/${projectId}/export`),
      routeContext({ id: projectId }),
    );
    expect(exported.status).toBe(200);
    expect(exported.headers.get('content-type')).toContain('application/zip');
    const zipBuffer = Buffer.from(await exported.arrayBuffer());
    expect(zipBuffer.subarray(0, 4).toString('hex')).toBe('504b0304');

    const maintenancePut = createMaintenancePutRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const reminderResponse = await maintenancePut(
      jsonRequest('PUT', `/api/projects/${projectId}/maintenance`, {
        itemKey: 'maintenance-0',
        text: 'Clean filter',
        dueDate: '2026-01-01',
      }),
      routeContext({ id: projectId }),
    );
    expect(reminderResponse.status).toBe(200);
    const maintenanceGet = createMaintenanceGetRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const remindersResponse = await maintenanceGet(
      new Request(`${ORIGIN}/api/projects/${projectId}/maintenance`),
      routeContext({ id: projectId }),
    );
    const remindersBody = (await remindersResponse.json()) as {
      reminders: Array<{ itemKey: string }>;
    };
    expect(remindersBody.reminders.map((item) => item.itemKey)).toEqual([
      'maintenance-0',
    ]);

    const patchRoute = createRecordPatchRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const patched = await patchRoute(
      jsonRequest('PATCH', `/api/projects/${projectId}/record`, {
        notes: 'Edited note.',
        hidden: true,
      }),
      routeContext({ id: projectId }),
    );
    expect(patched.status).toBe(200);
    const patchedBody = (await patched.json()) as {
      record: { hidden: boolean; summary: { notes: string } };
    };
    expect(patchedBody.record.hidden).toBe(true);
    expect(patchedBody.record.summary.notes).toBe('Edited note.');

    const startRouteOther = createStartFromRecordPostRoute({
      db,
      getSession: async () => makeSessionUser(otherId),
    });
    const forbidden = await startRouteOther(
      jsonRequest('POST', `/api/projects/${projectId}/start-from`, {}),
      routeContext({ id: projectId }),
    );
    expect(forbidden.status).toBe(404);

    await patchRoute(
      jsonRequest('PATCH', `/api/projects/${projectId}/record`, {
        hidden: false,
      }),
      routeContext({ id: projectId }),
    );
    const startRouteOwner = createStartFromRecordPostRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const started = await startRouteOwner(
      jsonRequest('POST', `/api/projects/${projectId}/start-from`, {
        goal: 'Washing machine drains slowly',
      }),
      routeContext({ id: projectId }),
    );
    expect(started.status).toBe(201);
    const startedBody = (await started.json()) as {
      project: { id: string; status: string };
    };
    expect(startedBody.project.id).not.toBe(projectId);
    expect(startedBody.project.status).toBe('draft');
  });
});
