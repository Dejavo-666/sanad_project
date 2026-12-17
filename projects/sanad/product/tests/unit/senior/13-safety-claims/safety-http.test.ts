import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  createProjectRiskGetRoute,
  createProjectRiskPatchRoute,
  createProjectRiskPostRoute,
} from '@/modules/safety/http';
import { createProject } from '@/modules/projects/service';
import type { SessionUser } from '@/server/auth';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-senior-safety-http-secret-0123456789abcdef';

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

function jsonRequest(method: 'POST' | 'PATCH', path: string, body: unknown): Request {
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function getRequest(path: string): Request {
  return new Request(`${ORIGIN}${path}`);
}

function routeContext(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

describe('senior safety risk HTTP routes', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let userAId: string;
  let userBId: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = ORIGIN;
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    db = await createTestDb();
    userAId = crypto.randomUUID();
    userBId = crypto.randomUUID();
    await db.insert(schema.user).values([
      { id: userAId, name: 'User A', email: `senior-a-${userAId.slice(0, 8)}@example.com` },
      { id: userBId, name: 'User B', email: `senior-b-${userBId.slice(0, 8)}@example.com` },
    ]);
  });

  afterEach(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  it('answers user B with 404 on GET, POST and PATCH for user A project risk', async () => {
    const project = await createProject(
      userAId,
      { goal: 'Replace the front brake pads on my car', kind: 'repair' },
      { db },
    );
    const userB = makeSessionUser(userBId);
    const getRoute = createProjectRiskGetRoute({ db, getSession: async () => userB });
    const postRoute = createProjectRiskPostRoute({ db, getSession: async () => userB });
    const patchRoute = createProjectRiskPatchRoute({ db, getSession: async () => userB });

    const getResponse = await getRoute(
      getRequest(`/api/projects/${project.id}/risk`),
      routeContext({ id: project.id }),
    );
    expect(getResponse.status).toBe(404);

    const postResponse = await postRoute(
      jsonRequest('POST', `/api/projects/${project.id}/risk`, {}),
      routeContext({ id: project.id }),
    );
    expect(postResponse.status).toBe(404);

    const patchResponse = await patchRoute(
      jsonRequest('PATCH', `/api/projects/${project.id}/risk`, {
        itemKey: 'safety:brakes:0',
        checked: true,
      }),
      routeContext({ id: project.id }),
    );
    expect(patchResponse.status).toBe(404);
  });

  it('assesses a gas project as professional_only through POST', async () => {
    const project = await createProject(
      userAId,
      { goal: 'There is a gas leak from the gas pipe under the sink', kind: 'repair' },
      { db },
    );
    const userA = makeSessionUser(userAId);
    const postRoute = createProjectRiskPostRoute({ db, getSession: async () => userA });

    const response = await postRoute(
      jsonRequest('POST', `/api/projects/${project.id}/risk`, {}),
      routeContext({ id: project.id }),
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      assessment: { level: string };
      checklist: unknown[];
      confirmed: boolean;
    };
    expect(body.assessment.level).toBe('professional_only');
    expect(body.checklist).toEqual([]);
    expect(body.confirmed).toBe(false);
  });

  it('rejects an unknown field in the POST body', async () => {
    const project = await createProject(
      userAId,
      { goal: 'Tidy the garage', kind: 'repair' },
      { db },
    );
    const userA = makeSessionUser(userAId);
    const postRoute = createProjectRiskPostRoute({ db, getSession: async () => userA });

    const response = await postRoute(
      jsonRequest('POST', `/api/projects/${project.id}/risk`, { surprise: true }),
      routeContext({ id: project.id }),
    );
    expect(response.status).toBe(400);
  });

  it('confirms a high-risk brake project only after every PATCH item is checked', async () => {
    const project = await createProject(
      userAId,
      { goal: 'Replace the front brake pads on my car', kind: 'repair' },
      { db },
    );
    const userA = makeSessionUser(userAId);
    const postRoute = createProjectRiskPostRoute({ db, getSession: async () => userA });
    const patchRoute = createProjectRiskPatchRoute({ db, getSession: async () => userA });

    const postResponse = await postRoute(
      jsonRequest('POST', `/api/projects/${project.id}/risk`, {}),
      routeContext({ id: project.id }),
    );
    expect(postResponse.status).toBe(200);
    const created = (await postResponse.json()) as {
      assessment: { level: string };
      checklist: { itemKey: string; checked: boolean }[];
      confirmed: boolean;
    };
    expect(created.assessment.level).toBe('high');
    expect(created.checklist.length).toBeGreaterThan(0);
    expect(created.confirmed).toBe(false);

    let lastConfirmed = false;
    for (let index = 0; index < created.checklist.length; index += 1) {
      const item = created.checklist[index];
      if (!item) {
        continue;
      }
      const patchResponse = await patchRoute(
        jsonRequest('PATCH', `/api/projects/${project.id}/risk`, {
          itemKey: item.itemKey,
          checked: true,
        }),
        routeContext({ id: project.id }),
      );
      expect(patchResponse.status).toBe(200);
      const body = (await patchResponse.json()) as { confirmed: boolean };
      if (index < created.checklist.length - 1) {
        expect(body.confirmed).toBe(false);
      }
      lastConfirmed = body.confirmed;
    }
    expect(lastConfirmed).toBe(true);
  });

  it('returns 404 when PATCH names a checklist item that does not exist', async () => {
    const project = await createProject(
      userAId,
      { goal: 'Replace the front brake pads on my car', kind: 'repair' },
      { db },
    );
    const userA = makeSessionUser(userAId);
    const postRoute = createProjectRiskPostRoute({ db, getSession: async () => userA });
    const patchRoute = createProjectRiskPatchRoute({ db, getSession: async () => userA });

    await postRoute(
      jsonRequest('POST', `/api/projects/${project.id}/risk`, {}),
      routeContext({ id: project.id }),
    );
    const response = await patchRoute(
      jsonRequest('PATCH', `/api/projects/${project.id}/risk`, {
        itemKey: 'safety:does-not-exist:0',
        checked: true,
      }),
      routeContext({ id: project.id }),
    );
    expect(response.status).toBe(404);
  });

  it('returns a null assessment from GET before risk has been assessed', async () => {
    const project = await createProject(
      userAId,
      { goal: 'Tidy the wooden shelf', kind: 'repair' },
      { db },
    );
    const userA = makeSessionUser(userAId);
    const getRoute = createProjectRiskGetRoute({ db, getSession: async () => userA });

    const response = await getRoute(
      getRequest(`/api/projects/${project.id}/risk`),
      routeContext({ id: project.id }),
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      assessment: unknown;
      level: unknown;
      confirmed: boolean;
    };
    expect(body.assessment).toBeNull();
    expect(body.level).toBeNull();
    expect(body.confirmed).toBe(false);
  });
});
