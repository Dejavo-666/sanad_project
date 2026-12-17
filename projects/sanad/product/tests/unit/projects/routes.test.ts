import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  createProjectByIdDeleteRoute,
  createProjectByIdGetRoute,
  createProjectByIdPatchRoute,
  createProjectEventsGetRoute,
  createProjectsListGetRoute,
  createProjectsPostRoute,
  createProjectSuggestPostRoute,
  createProjectUploadsPostRoute,
} from '@/modules/projects/http';
import type { SessionUser } from '@/server/auth';

const ORIGIN = 'http://localhost:3000';

function makeSessionUser(id: string, locale: 'en' | 'ar' = 'en'): SessionUser {
  return {
    id,
    email: `${id}@example.com`,
    name: `User ${id}`,
    role: 'user',
    locale,
    profile: {
      userId: id,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale,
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
  method: 'POST' | 'PATCH' | 'DELETE',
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

async function seedUploadRow(db: Db, userId: string): Promise<string> {
  const uploadId = crypto.randomUUID();
  await db.insert(schema.uploads).values({
    id: uploadId,
    userId,
    kind: 'image',
    mime: 'image/jpeg',
    size: 10,
    storageKey: `${userId}/${uploadId}/file.jpg`,
    thumbKey: null,
    originalName: 'file.jpg',
    sha256: 'deadbeef',
  });
  return uploadId;
}

describe('projects API routes', () => {
  const originalAppUrl = process.env.APP_URL;
  const originalSecret = process.env.BETTER_AUTH_SECRET;
  const originalAiProvider = process.env.AI_PROVIDER;
  const originalAllowTestAi = process.env.ALLOW_TEST_AI;
  const originalGeminiKey = process.env.GEMINI_API_KEY;

  let db: Db;
  let userAId: string;
  let userBId: string;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET =
      'sanad-projects-route-test-secret-0123456789';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();

    db = await createTestDb();

    userAId = crypto.randomUUID();
    userBId = crypto.randomUUID();
    await db.insert(schema.user).values([
      { id: userAId, name: 'User A', email: 'proj-a@example.com' },
      { id: userBId, name: 'User B', email: 'proj-b@example.com' },
    ]);
  });

  afterEach(() => {
    if (originalAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalAppUrl;
    if (originalSecret === undefined) delete process.env.BETTER_AUTH_SECRET;
    else process.env.BETTER_AUTH_SECRET = originalSecret;
    if (originalAiProvider === undefined) delete process.env.AI_PROVIDER;
    else process.env.AI_PROVIDER = originalAiProvider;
    if (originalAllowTestAi === undefined) delete process.env.ALLOW_TEST_AI;
    else process.env.ALLOW_TEST_AI = originalAllowTestAi;
    if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalGeminiKey;
    resetEnvForTests();
  });

  it('creates a project for user A and returns 201 with the project detail', async () => {
    const userA = makeSessionUser(userAId);
    const post = createProjectsPostRoute({ db, getSession: async () => userA });

    const response = await post(
      jsonRequest('POST', '/api/projects', {
        goal: 'The kitchen tap drips',
        kind: 'repair',
        categorySlug: 'plumbing',
        title: 'Kitchen tap',
      }),
    );

    expect(response.status).toBe(201);
    const body = (await response.json()) as {
      project: { id: string; title: string; status: string };
    };
    expect(body.project.title).toBe('Kitchen tap');
    expect(body.project.status).toBe('draft');
  });

  it('rejects an invalid body and an unknown field', async () => {
    const userA = makeSessionUser(userAId);
    const post = createProjectsPostRoute({ db, getSession: async () => userA });

    const invalid = await post(
      jsonRequest('POST', '/api/projects', { kind: 'repair' }),
    );
    expect(invalid.status).toBe(400);

    const badCategory = await post(
      jsonRequest('POST', '/api/projects', {
        goal: 'x',
        kind: 'repair',
        categorySlug: 'not-a-field',
      }),
    );
    expect(badCategory.status).toBe(400);
  });

  it('answers user B with 404 for reading, changing and deleting user A\'s project', async () => {
    const userA = makeSessionUser(userAId);
    const userB = makeSessionUser(userBId);

    const post = createProjectsPostRoute({ db, getSession: async () => userA });
    const getRoute = createProjectByIdGetRoute({
      db,
      getSession: async () => userB,
    });
    const patchRoute = createProjectByIdPatchRoute({
      db,
      getSession: async () => userB,
    });
    const deleteRoute = createProjectByIdDeleteRoute({
      db,
      getSession: async () => userB,
    });

    const created = await post(
      jsonRequest('POST', '/api/projects', { goal: 'private', kind: 'repair' }),
    );
    const { project } = (await created.json()) as { project: { id: string } };

    const read = await getRoute(getRequest(`/api/projects/${project.id}`), routeContext({ id: project.id }));
    expect(read.status).toBe(404);

    const changed = await patchRoute(
      jsonRequest('PATCH', `/api/projects/${project.id}`, { title: 'no' }),
      routeContext({ id: project.id }),
    );
    expect(changed.status).toBe(404);

    const deleted = await deleteRoute(
      jsonRequest('DELETE', `/api/projects/${project.id}`),
      routeContext({ id: project.id }),
    );
    expect(deleted.status).toBe(404);
  });

  it('lets user A rename, refuses a forbidden status change, and then deletes', async () => {
    const userA = makeSessionUser(userAId);
    const post = createProjectsPostRoute({ db, getSession: async () => userA });
    const patchRoute = createProjectByIdPatchRoute({
      db,
      getSession: async () => userA,
    });
    const deleteRoute = createProjectByIdDeleteRoute({
      db,
      getSession: async () => userA,
    });

    const created = await post(
      jsonRequest('POST', '/api/projects', { goal: 'rename me', kind: 'repair' }),
    );
    const { project } = (await created.json()) as { project: { id: string } };

    const renamed = await patchRoute(
      jsonRequest('PATCH', `/api/projects/${project.id}`, {
        title: 'Renamed project',
      }),
      routeContext({ id: project.id }),
    );
    expect(renamed.status).toBe(200);
    const renamedBody = (await renamed.json()) as {
      project: { title: string };
    };
    expect(renamedBody.project.title).toBe('Renamed project');

    const forbidden = await patchRoute(
      jsonRequest('PATCH', `/api/projects/${project.id}`, {
        status: 'paused',
      }),
      routeContext({ id: project.id }),
    );
    expect(forbidden.status).toBe(409);
    const conflictBody = (await forbidden.json()) as {
      error: { code: string; details: { from: string; to: string } };
    };
    expect(conflictBody.error.details).toEqual({ from: 'draft', to: 'paused' });

    const deleted = await deleteRoute(
      jsonRequest('DELETE', `/api/projects/${project.id}`),
      routeContext({ id: project.id }),
    );
    expect(deleted.status).toBe(200);
  });

  it('lists only the signed-in user\'s projects and finds Arabic search text with different diacritics', async () => {
    const userA = makeSessionUser(userAId);
    const userB = makeSessionUser(userBId);

    const postA = createProjectsPostRoute({ db, getSession: async () => userA });
    const postB = createProjectsPostRoute({ db, getSession: async () => userB });

    await postA(
      jsonRequest('POST', '/api/projects', {
        goal: 'irrelevant',
        kind: 'repair',
        title: 'إصلاح مُضَخَّة المِيَاه',
      }),
    );
    await postB(
      jsonRequest('POST', '/api/projects', {
        goal: 'other user',
        kind: 'repair',
        title: 'B project',
      }),
    );

    const listA = createProjectsListGetRoute({ db, getSession: async () => userA });
    const searchA = await listA(getRequest('/api/projects?q=مضخه المياه'));
    const searchBody = (await searchA.json()) as {
      items: Array<{ title: string }>;
    };
    expect(searchBody.items).toHaveLength(1);
    expect(searchBody.items[0]?.title).toContain('مُضَخَّة');

    const listB = createProjectsListGetRoute({ db, getSession: async () => userB });
    const searchB = await listB(getRequest('/api/projects?q=مضخه'));
    const searchBBody = (await searchB.json()) as { items: unknown[] };
    expect(searchBBody.items).toHaveLength(0);
  });

  it('refuses attaching someone else\'s upload and serves events only to the owner', async () => {
    const userA = makeSessionUser(userAId);
    const userB = makeSessionUser(userBId);
    const uploadB = await seedUploadRow(db, userBId);

    const post = createProjectsPostRoute({ db, getSession: async () => userA });
    const created = await post(
      jsonRequest('POST', '/api/projects', { goal: 'photos', kind: 'repair' }),
    );
    const { project } = (await created.json()) as { project: { id: string } };

    const attachRoute = createProjectUploadsPostRoute({
      db,
      getSession: async () => userA,
    });
    const attach = await attachRoute(
      jsonRequest('POST', `/api/projects/${project.id}/uploads`, {
        uploadIds: [uploadB],
      }),
      routeContext({ id: project.id }),
    );
    expect(attach.status).toBe(404);

    const eventsA = createProjectEventsGetRoute({
      db,
      getSession: async () => userA,
    });
    const events = await eventsA(
      getRequest(`/api/projects/${project.id}/events`),
      routeContext({ id: project.id }),
    );
    expect(events.status).toBe(200);
    const eventsBody = (await events.json()) as {
      events: Array<{ type: string }>;
    };
    expect(eventsBody.events.map((event) => event.type)).toContain('created');

    const eventsB = createProjectEventsGetRoute({
      db,
      getSession: async () => userB,
    });
    const eventsForbidden = await eventsB(
      getRequest(`/api/projects/${project.id}/events`),
      routeContext({ id: project.id }),
    );
    expect(eventsForbidden.status).toBe(404);
  });

  it('suggests a field through the scripted AI fixture', async () => {
    const userA = makeSessionUser(userAId);
    const suggestRoute = createProjectSuggestPostRoute({
      db,
      getSession: async () => userA,
    });

    const response = await suggestRoute(
      jsonRequest('POST', '/api/projects/suggest-category', {
        goal: 'The kitchen tap drips and the pipe under the sink is wet',
      }),
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      suggestion: { categorySlug: string; title: string } | null;
      reason: string;
    };
    expect(body.reason).toBe('ok');
    expect(body.suggestion?.categorySlug).toBe('plumbing');
    expect(body.suggestion?.title).toBe('Fix the kitchen tap');
  });
});
