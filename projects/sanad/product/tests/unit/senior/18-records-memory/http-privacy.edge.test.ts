import crypto from 'node:crypto';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  createCompleteProjectPostRoute,
  createMaintenanceGetRoute,
  createMaintenancePutRoute,
  createProjectExportGetRoute,
  createProjectPhotosPatchRoute,
  createRecordDeleteRoute,
  createRecordGetRoute,
  createRecordPatchRoute,
  createRecordsSimilarPostRoute,
  createStartFromRecordPostRoute,
} from '@/modules/records/http';
import {
  completeProject,
  completionListeners,
  exportUserRecords,
  getRecord,
  hideRecord,
  registerRecordJobs,
  setRecordsJobDepsForTests,
  similarProviders,
} from '@/modules/records/service';
import { getProject } from '@/modules/projects/service';
import type { SessionUser } from '@/server/auth';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  addGuide,
  loadGuideFixture,
  seedProject,
  seedUser,
} from '../../records/helpers';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-senior-records-http-secret-0123456789abcdef';

function makeSessionUser(id: string): SessionUser {
  return {
    id,
    email: `${id}@example.com`,
    name: 'Senior Records User',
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

function getRequest(path: string): Request {
  return new Request(`${ORIGIN}${path}`);
}

function routeContext(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

describe('senior records HTTP route and privacy edge cases', () => {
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
    process.env.APP_URL = ORIGIN;
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    db = await createTestDb();
  });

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

  it('answers 404 to another user on every project record route and shows nothing in similar', async () => {
    const userA = await seedUser(db, 'en');
    const userB = await seedUser(db, 'en');
    const projectId = await seedProject(db, userA, {
      goal: 'The washing machine will not drain water.',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(
      userA,
      projectId,
      { outcome: 'solved', notes: 'Original note.' },
      { db },
    );

    const sessionB = async () => makeSessionUser(userB);
    const completeRoute = createCompleteProjectPostRoute({ db, getSession: sessionB });
    const exportRoute = createProjectExportGetRoute({ db, getSession: sessionB });
    const getRecordRoute = createRecordGetRoute({ db, getSession: sessionB });
    const patchRecordRoute = createRecordPatchRoute({ db, getSession: sessionB });
    const deleteRecordRoute = createRecordDeleteRoute({ db, getSession: sessionB });
    const photosRoute = createProjectPhotosPatchRoute({ db, getSession: sessionB });
    const maintenanceGet = createMaintenanceGetRoute({ db, getSession: sessionB });
    const maintenancePut = createMaintenancePutRoute({ db, getSession: sessionB });
    const startFromRoute = createStartFromRecordPostRoute({ db, getSession: sessionB });
    const similarRoute = createRecordsSimilarPostRoute({
      db,
      getSession: sessionB,
    });

    const calls: Array<() => Promise<Response>> = [
      () =>
        completeRoute(
          jsonRequest('POST', `/api/projects/${projectId}/complete`, {
            outcome: 'not_solved',
          }),
          routeContext({ id: projectId }),
        ),
      () =>
        exportRoute(
          getRequest(`/api/projects/${projectId}/export`),
          routeContext({ id: projectId }),
        ),
      () =>
        getRecordRoute(
          getRequest(`/api/projects/${projectId}/record`),
          routeContext({ id: projectId }),
        ),
      () =>
        patchRecordRoute(
          jsonRequest('PATCH', `/api/projects/${projectId}/record`, {
            notes: 'B was here',
          }),
          routeContext({ id: projectId }),
        ),
      () =>
        deleteRecordRoute(
          jsonRequest('DELETE', `/api/projects/${projectId}/record`),
          routeContext({ id: projectId }),
        ),
      () =>
        photosRoute(
          jsonRequest('PATCH', `/api/projects/${projectId}/photos`, {
            uploadId: 'some-upload',
            role: 'before',
          }),
          routeContext({ id: projectId }),
        ),
      () =>
        maintenanceGet(
          getRequest(`/api/projects/${projectId}/maintenance`),
          routeContext({ id: projectId }),
        ),
      () =>
        maintenancePut(
          jsonRequest('PUT', `/api/projects/${projectId}/maintenance`, {
            itemKey: 'maintenance-0',
            text: 'Clean filter',
            dueDate: '2026-01-01',
          }),
          routeContext({ id: projectId }),
        ),
      () =>
        startFromRoute(
          jsonRequest('POST', `/api/projects/${projectId}/start-from`, {}),
          routeContext({ id: projectId }),
        ),
    ];
    for (const call of calls) {
      const response = await call();
      expect(response.status).toBe(404);
    }

    const similarResponse = await similarRoute(
      jsonRequest('POST', '/api/records/similar', {
        text: 'washing machine drain water',
        categorySlug: 'appliances',
      }),
    );
    expect(similarResponse.status).toBe(200);
    const similarBody = (await similarResponse.json()) as {
      own: Array<{ projectId: string | null }>;
      community: unknown[];
    };
    expect(similarBody.own).toEqual([]);
    expect(similarBody.community).toEqual([]);

    const original = await getRecord(userA, projectId, { db });
    expect(original?.summary.notes).toBe('Original note.');
    expect((await getProject(userA, projectId, { db })).status).toBe('completed');
  });

  it('refuses high-risk solved through the complete route when a final test failed', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter safely',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, {
      content: highRiskContent(),
      riskLevel: 'high',
    });
    const route = createCompleteProjectPostRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });

    const response = await route(
      jsonRequest('POST', `/api/projects/${projectId}/complete`, {
        outcome: 'solved',
        finalCheck: {
          checklist: [{ key: 'dry', checked: true }],
          tests: [{ index: 0, status: 'failed' }],
        },
      }),
      routeContext({ id: projectId }),
    );

    expect(response.status).toBe(409);
    const body = (await response.json()) as {
      error: { code: string; details: { code: string } };
    };
    expect(body.error.details.code).toBe('failed_final_test');
    expect(await getRecord(userId, projectId, { db })).toBeNull();
    expect((await getProject(userId, projectId, { db })).status).toBe('draft');
  });

  it('accepts a high-risk completion through the route when the checklist and test passed', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter safely',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, {
      content: highRiskContent(),
      riskLevel: 'high',
    });
    const route = createCompleteProjectPostRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });

    const response = await route(
      jsonRequest('POST', `/api/projects/${projectId}/complete`, {
        outcome: 'solved',
        finalCheck: {
          checklist: [{ key: 'dry', checked: true }],
          tests: [{ index: 0, status: 'passed' }],
        },
      }),
      routeContext({ id: projectId }),
    );

    expect(response.status).toBe(200);
    const record = await getRecord(userId, projectId, { db });
    expect(record?.summary.finalCheck.allAnswered).toBe(true);
    expect(record?.summary.finalCheck.failedTests).toEqual([]);
  });

  it('rejects malformed complete bodies and 100,000-character notes with 400 and saves nothing', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    const route = createCompleteProjectPostRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });

    const invalidRating = await route(
      jsonRequest('POST', `/api/projects/${projectId}/complete`, {
        outcome: 'solved',
        rating: 9,
      }),
      routeContext({ id: projectId }),
    );
    expect(invalidRating.status).toBe(400);

    const missingOutcome = await route(
      jsonRequest('POST', `/api/projects/${projectId}/complete`, {}),
      routeContext({ id: projectId }),
    );
    expect(missingOutcome.status).toBe(400);

    const tooLong = await route(
      jsonRequest('POST', `/api/projects/${projectId}/complete`, {
        outcome: 'solved',
        notes: 'x'.repeat(100_000),
      }),
      routeContext({ id: projectId }),
    );
    expect(tooLong.status).toBe(400);
    expect(await getRecord(userId, projectId, { db })).toBeNull();
  });

  it('returns only the signed-in user own non-hidden records from the similar route', async () => {
    const userA = await seedUser(db, 'en');
    const userB = await seedUser(db, 'en');
    const visibleA = await seedProject(db, userA, {
      goal: 'The washing machine will not drain water.',
      categorySlug: 'appliances',
    });
    const hiddenA = await seedProject(db, userA, {
      goal: 'The washing machine will not drain water and water stays in the drum.',
      categorySlug: 'appliances',
    });
    const projectB = await seedProject(db, userB, {
      goal: 'The washing machine will not drain water from the drum.',
      categorySlug: 'appliances',
    });
    for (const [userId, projectId] of [
      [userA, visibleA],
      [userA, hiddenA],
      [userB, projectB],
    ] as const) {
      await addGuide(db, projectId, { fixture: 'appliances.en.json' });
      await completeProject(userId, projectId, { outcome: 'solved' }, { db });
    }
    await hideRecord(userA, hiddenA, true, { db });

    const route = createRecordsSimilarPostRoute({
      db,
      getSession: async () => makeSessionUser(userA),
    });
    const response = await route(
      jsonRequest('POST', '/api/records/similar', {
        text: 'washing machine will not drain water',
        categorySlug: 'appliances',
      }),
    );

    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      own: Array<{ projectId: string | null }>;
      community: unknown[];
      results: Array<{ projectId: string | null }>;
    };
    const ids = body.own.map((match) => match.projectId);
    expect(ids).toContain(visibleA);
    expect(ids).not.toContain(hiddenA);
    expect(ids).not.toContain(projectB);
    expect(body.community).toEqual([]);
    expect(body.results.length).toBeLessThanOrEqual(3);
  });

  it('deletes a record through the route while keeping the project and export working', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(userId, projectId, { outcome: 'solved' }, { db });
    const getSession = async () => makeSessionUser(userId);
    const deleteRoute = createRecordDeleteRoute({ db, getSession });
    const getRecordRoute = createRecordGetRoute({ db, getSession });
    const exportRoute = createProjectExportGetRoute({ db, getSession });

    const deleted = await deleteRoute(
      jsonRequest('DELETE', `/api/projects/${projectId}/record`),
      routeContext({ id: projectId }),
    );
    expect(deleted.status).toBe(200);

    const recordResponse = await getRecordRoute(
      getRequest(`/api/projects/${projectId}/record`),
      routeContext({ id: projectId }),
    );
    expect(recordResponse.status).toBe(200);
    expect((await recordResponse.json()) as { record: unknown }).toEqual({
      record: null,
    });

    const exported = await exportRoute(
      getRequest(`/api/projects/${projectId}/export`),
      routeContext({ id: projectId }),
    );
    expect(exported.status).toBe(200);
    expect(exported.headers.get('content-type')).toContain('application/zip');
    const buffer = Buffer.from(await exported.arrayBuffer());
    expect(buffer.subarray(0, 4).toString('hex')).toBe('504b0304');
  });

  it('rejects an invalid maintenance date through the route and stores no reminder', async () => {
    const userId = await seedUser(db, 'en');
    const projectId = await seedProject(db, userId, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    const getSession = async () => makeSessionUser(userId);
    const putRoute = createMaintenancePutRoute({ db, getSession });
    const getRoute = createMaintenanceGetRoute({ db, getSession });

    const invalid = await putRoute(
      jsonRequest('PUT', `/api/projects/${projectId}/maintenance`, {
        itemKey: 'maintenance-0',
        text: 'Clean filter',
        dueDate: '2026-02-30',
      }),
      routeContext({ id: projectId }),
    );
    expect(invalid.status).toBe(400);

    const empty = await getRoute(
      getRequest(`/api/projects/${projectId}/maintenance`),
      routeContext({ id: projectId }),
    );
    expect((await empty.json()) as { reminders: unknown[] }).toEqual({
      reminders: [],
    });

    const valid = await putRoute(
      jsonRequest('PUT', `/api/projects/${projectId}/maintenance`, {
        itemKey: 'maintenance-0',
        text: 'Clean filter',
        dueDate: '2026-01-15',
      }),
      routeContext({ id: projectId }),
    );
    expect(valid.status).toBe(200);
    const saved = await getRoute(
      getRequest(`/api/projects/${projectId}/maintenance`),
      routeContext({ id: projectId }),
    );
    const savedBody = (await saved.json()) as {
      reminders: Array<{
        itemKey: string;
        text: string;
        dueDate: string;
      }>;
    };
    expect(savedBody.reminders).toEqual([
      { itemKey: 'maintenance-0', text: 'Clean filter', dueDate: '2026-01-15' },
    ]);
  });

  it('refuses to start from a hidden record and rejects another user photo role update', async () => {
    const userA = await seedUser(db, 'en');
    const userB = await seedUser(db, 'en');
    const projectId = await seedProject(db, userA, {
      goal: 'Clean the washing machine filter',
      categorySlug: 'appliances',
    });
    await addGuide(db, projectId, { fixture: 'appliances.en.json' });
    await completeProject(userA, projectId, { outcome: 'solved' }, { db });
    await hideRecord(userA, projectId, true, { db });

    const startRoute = createStartFromRecordPostRoute({
      db,
      getSession: async () => makeSessionUser(userA),
    });
    const hiddenResponse = await startRoute(
      jsonRequest('POST', `/api/projects/${projectId}/start-from`, {}),
      routeContext({ id: projectId }),
    );
    expect(hiddenResponse.status).toBe(404);

    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId: userA,
      kind: 'image',
      mime: 'image/jpeg',
      size: 10,
      storageKey: `${userA}/${uploadId}/file.jpg`,
      thumbKey: null,
      originalName: 'photo.jpg',
      width: 10,
      height: 10,
      sha256: 'deadbeef',
    });
    await db.insert(schema.projectUploads).values({
      id: crypto.randomUUID(),
      projectId,
      uploadId,
      role: null,
    });
    const otherPhotosRoute = createProjectPhotosPatchRoute({
      db,
      getSession: async () => makeSessionUser(userB),
    });
    const forbidden = await otherPhotosRoute(
      jsonRequest('PATCH', `/api/projects/${projectId}/photos`, {
        uploadId,
        role: 'before',
      }),
      routeContext({ id: projectId }),
    );
    expect(forbidden.status).toBe(404);
  });

  it('exports only the signed-in user records in the account records export', async () => {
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
    await addGuide(db, projectA, { fixture: 'appliances.en.json' });
    await addGuide(db, projectB, { fixture: 'appliances.en.json' });
    await completeProject(userA, projectA, { outcome: 'solved' }, { db });
    await completeProject(userB, projectB, { outcome: 'solved' }, { db });

    const exportedA = await exportUserRecords(userA, { db });
    const exportedB = await exportUserRecords(userB, { db });
    expect(exportedA.map((entry) => entry.projectId)).toEqual([projectA]);
    expect(exportedB.map((entry) => entry.projectId)).toEqual([projectB]);
  });
});
