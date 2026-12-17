import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  createIdentificationConfirmPostRoute,
  createMeasurementDeleteRoute,
  createMeasurementsDeleteRoute,
  createMeasurementsGetRoute,
  createMeasurementsPostRoute,
  createProjectIdentifyGetRoute,
  createProjectIdentifyPostRoute,
} from '@/modules/identification/http';
import { registerIdentificationJobs } from '@/modules/identification/jobs';
import type { IdentificationResult } from '@/modules/identification/types';
import { createProject } from '@/modules/projects/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { clearJobsRegistryForTests } from '@/server/jobs';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-identification-senior-http-secret-0123456789';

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

function makeResult(
  overrides: Partial<IdentificationResult> = {},
): IdentificationResult {
  return {
    itemType: 'Washing machine',
    attributes: [
      {
        key: 'manufacturer',
        label: 'Manufacturer',
        value: 'Zenith',
        confidence: 90,
        basis: 'user_said',
        evidence: 'You said',
      },
      {
        key: 'model',
        label: 'Model',
        value: 'ZX-4410B',
        confidence: 90,
        basis: 'user_said',
        evidence: 'You said',
      },
    ],
    candidates: [
      {
        name: 'Washing machine ZX-4410B',
        confidence: 90,
        reasons: ['Model code'],
        against: [],
      },
    ],
    possibleFaults: [],
    needed: [],
    enoughToProceed: true,
    reasonIfNot: null,
    safetyNow: null,
    ...overrides,
  };
}

function jsonRequest(
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  body?: unknown,
): Request {
  const headers: Record<string, string> = { Origin: ORIGIN };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function routeContext(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

async function seedIdentification(
  db: Db,
  projectId: string,
  version: number,
  result: IdentificationResult,
): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date();
  await db.insert(schema.identifications).values({
    id,
    projectId,
    version,
    result: result as unknown as Record<string, unknown>,
    status: 'proposed',
    confirmedByUserAt: null,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

describe('identification HTTP routes', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let userA: SessionUser;
  let userB: SessionUser;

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

    db = await createTestDb();
    const idA = crypto.randomUUID();
    const idB = crypto.randomUUID();
    await db.insert(schema.user).values([
      { id: idA, name: 'User A', email: `senior-http-a-${idA.slice(0, 6)}@example.com` },
      { id: idB, name: 'User B', email: `senior-http-b-${idB.slice(0, 6)}@example.com` },
    ]);
    userA = makeSessionUser(idA);
    userB = makeSessionUser(idB);
    registerIdentificationJobs();
  });

  afterEach(() => {
    clearScripts();
    clearJobsRegistryForTests();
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

  async function makeProject(): Promise<string> {
    const project = await createProject(
      userA.id,
      {
        goal: 'The washing machine will not drain',
        kind: 'repair',
        categorySlug: 'appliances',
      },
      { db },
    );
    return project.id;
  }

  it('masks serial numbers in the GET identify state for the owner', async () => {
    const projectId = await makeProject();
    const serial = 'SN123456789';
    await seedIdentification(
      db,
      projectId,
      1,
      makeResult({
        attributes: [
          {
            key: 'manufacturer',
            label: 'Manufacturer',
            value: 'Zenith',
            confidence: 90,
            basis: 'user_said',
            evidence: `serial ${serial}`,
          },
          {
            key: 'serial',
            label: 'Serial number',
            value: serial,
            confidence: 90,
            basis: 'user_said',
            evidence: '',
          },
        ],
      }),
    );

    const getRoute = createProjectIdentifyGetRoute({
      db,
      getSession: async () => userA,
    });
    const response = await getRoute(
      jsonRequest('GET', `/api/projects/${projectId}/identify`),
      routeContext({ id: projectId }),
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      latest: { result: IdentificationResult };
      versions: Array<{ result: IdentificationResult }>;
      confirmedId: string | null;
    };
    expect(JSON.stringify(body)).not.toContain(serial);
    expect(JSON.stringify(body)).toContain('6789');
    expect(body.confirmedId).toBeNull();
  });

  it('answers another user with 404 for GET identify', async () => {
    const projectId = await makeProject();
    const getRoute = createProjectIdentifyGetRoute({
      db,
      getSession: async () => userB,
    });
    const response = await getRoute(
      jsonRequest('GET', `/api/projects/${projectId}/identify`),
      routeContext({ id: projectId }),
    );
    expect(response.status).toBe(404);
  });

  it('rejects an invalid identify body with 400', async () => {
    const projectId = await makeProject();
    const postRoute = createProjectIdentifyPostRoute({
      db,
      getSession: async () => userA,
    });
    const response = await postRoute(
      jsonRequest('POST', `/api/projects/${projectId}/identify`, {
        text: 123,
      }),
      routeContext({ id: projectId }),
    );
    expect(response.status).toBe(400);
  });

  it('starts an identification job and refuses another user with 404', async () => {
    const projectId = await makeProject();
    const postA = createProjectIdentifyPostRoute({
      db,
      getSession: async () => userA,
    });
    const postB = createProjectIdentifyPostRoute({
      db,
      getSession: async () => userB,
    });

    const ok = await postA(
      jsonRequest('POST', `/api/projects/${projectId}/identify`, {
        text: 'It will not drain',
      }),
      routeContext({ id: projectId }),
    );
    expect(ok.status).toBe(202);
    const body = (await ok.json()) as { jobId?: string };
    expect(typeof body.jobId).toBe('string');
    expect(body.jobId?.length).toBeGreaterThan(0);

    const denied = await postB(
      jsonRequest('POST', `/api/projects/${projectId}/identify`, {
        text: 'It will not drain',
      }),
      routeContext({ id: projectId }),
    );
    expect(denied.status).toBe(404);
  });

  it('returns 409 for an uncertain confirmation and then confirms with the doubt flag', async () => {
    const projectId = await makeProject();
    const id = await seedIdentification(
      db,
      projectId,
      1,
      makeResult({
        enoughToProceed: false,
        reasonIfNot: 'More evidence is needed.',
        needed: [
          {
            what: 'Rating plate photo',
            why: 'Confirms the model',
            how: 'photo',
            example: 'Close-up',
            separates: ['Models'],
          },
        ],
      }),
    );
    const confirmRoute = createIdentificationConfirmPostRoute({
      db,
      getSession: async () => userA,
    });

    const first = await confirmRoute(
      jsonRequest(
        'POST',
        `/api/projects/${projectId}/identifications/${id}/confirm`,
        {},
      ),
      routeContext({ id: projectId, iid: id }),
    );
    expect(first.status).toBe(409);
    const firstBody = (await first.json()) as {
      error: {
        code: string;
        details?: { requiresDoubtConfirmation?: boolean };
      };
    };
    expect(firstBody.error.code).toBe('conflict');
    expect(firstBody.error.details?.requiresDoubtConfirmation).toBe(true);

    const second = await confirmRoute(
      jsonRequest(
        'POST',
        `/api/projects/${projectId}/identifications/${id}/confirm`,
        { confirmedWithDoubt: true },
      ),
      routeContext({ id: projectId, iid: id }),
    );
    expect(second.status).toBe(200);
    const secondBody = (await second.json()) as {
      status: string;
      project: { status: string };
      confirmedProduct: { doubt: boolean };
    };
    expect(secondBody.status).toBe('confirmed');
    expect(secondBody.project.status).toBe('ready');
    expect(secondBody.confirmedProduct.doubt).toBe(true);
  });

  it('answers another user with 404 when confirming an identification', async () => {
    const projectId = await makeProject();
    const id = await seedIdentification(db, projectId, 1, makeResult());
    const confirmRoute = createIdentificationConfirmPostRoute({
      db,
      getSession: async () => userB,
    });
    const response = await confirmRoute(
      jsonRequest(
        'POST',
        `/api/projects/${projectId}/identifications/${id}/confirm`,
        {},
      ),
      routeContext({ id: projectId, iid: id }),
    );
    expect(response.status).toBe(404);
  });

  it('creates a normalized measurement and lists it through the route', async () => {
    const projectId = await makeProject();
    const postRoute = createMeasurementsPostRoute({
      db,
      getSession: async () => userA,
    });
    const getRoute = createMeasurementsGetRoute({
      db,
      getSession: async () => userA,
    });

    const created = await postRoute(
      jsonRequest('POST', `/api/projects/${projectId}/measurements`, {
        name: 'Outside diameter',
        value: '٣٢',
        unit: 'millimeters',
      }),
      routeContext({ id: projectId }),
    );
    expect(created.status).toBe(201);
    const createdBody = (await created.json()) as {
      measurement: {
        id: string;
        value: number;
        unit: string;
        howTo: string;
      };
    };
    expect(createdBody.measurement.value).toBe(32);
    expect(createdBody.measurement.unit).toBe('mm');
    expect(createdBody.measurement.howTo.toLowerCase()).toContain('caliper');

    const listed = await getRoute(
      jsonRequest('GET', `/api/projects/${projectId}/measurements`),
      routeContext({ id: projectId }),
    );
    expect(listed.status).toBe(200);
    const listedBody = (await listed.json()) as {
      measurements: Array<{ id: string }>;
    };
    expect(listedBody.measurements.map((measurement) => measurement.id)).toEqual([
      createdBody.measurement.id,
    ]);
  });

  it('answers another user with 404 on measurement list, create and delete routes', async () => {
    const projectId = await makeProject();
    const postA = createMeasurementsPostRoute({
      db,
      getSession: async () => userA,
    });
    const created = await postA(
      jsonRequest('POST', `/api/projects/${projectId}/measurements`, {
        name: 'Outside diameter',
        value: '32',
        unit: 'mm',
      }),
      routeContext({ id: projectId }),
    );
    const createdBody = (await created.json()) as {
      measurement: { id: string };
    };
    const measurementId = createdBody.measurement.id;

    const getB = createMeasurementsGetRoute({
      db,
      getSession: async () => userB,
    });
    const postB = createMeasurementsPostRoute({
      db,
      getSession: async () => userB,
    });
    const deleteB = createMeasurementDeleteRoute({
      db,
      getSession: async () => userB,
    });
    const collectionDeleteB = createMeasurementsDeleteRoute({
      db,
      getSession: async () => userB,
    });

    expect(
      (
        await getB(
          jsonRequest('GET', `/api/projects/${projectId}/measurements`),
          routeContext({ id: projectId }),
        )
      ).status,
    ).toBe(404);
    expect(
      (
        await postB(
          jsonRequest('POST', `/api/projects/${projectId}/measurements`, {
            name: 'Outside diameter',
            value: '25',
            unit: 'mm',
          }),
          routeContext({ id: projectId }),
        )
      ).status,
    ).toBe(404);
    expect(
      (
        await deleteB(
          jsonRequest(
            'DELETE',
            `/api/projects/${projectId}/measurements/${measurementId}`,
          ),
          routeContext({ id: projectId, mid: measurementId }),
        )
      ).status,
    ).toBe(404);
    expect(
      (
        await collectionDeleteB(
          jsonRequest(
            'DELETE',
            `/api/projects/${projectId}/measurements?id=${measurementId}`,
          ),
          routeContext({ id: projectId }),
        )
      ).status,
    ).toBe(404);

    const getA = createMeasurementsGetRoute({
      db,
      getSession: async () => userA,
    });
    const listed = await getA(
      jsonRequest('GET', `/api/projects/${projectId}/measurements`),
      routeContext({ id: projectId }),
    );
    const listedBody = (await listed.json()) as {
      measurements: Array<{ id: string }>;
    };
    expect(listedBody.measurements).toHaveLength(1);
  });

  it('deletes a measurement once through the [mid] route and returns 404 on repeat', async () => {
    const projectId = await makeProject();
    const postA = createMeasurementsPostRoute({
      db,
      getSession: async () => userA,
    });
    const created = await postA(
      jsonRequest('POST', `/api/projects/${projectId}/measurements`, {
        name: 'Outside diameter',
        value: '32',
        unit: 'mm',
      }),
      routeContext({ id: projectId }),
    );
    const createdBody = (await created.json()) as {
      measurement: { id: string };
    };
    const measurementId = createdBody.measurement.id;
    const deleteA = createMeasurementDeleteRoute({
      db,
      getSession: async () => userA,
    });

    const first = await deleteA(
      jsonRequest(
        'DELETE',
        `/api/projects/${projectId}/measurements/${measurementId}`,
      ),
      routeContext({ id: projectId, mid: measurementId }),
    );
    expect(first.status).toBe(200);
    const firstBody = (await first.json()) as { deleted: boolean; id: string };
    expect(firstBody).toEqual({ deleted: true, id: measurementId });

    const second = await deleteA(
      jsonRequest(
        'DELETE',
        `/api/projects/${projectId}/measurements/${measurementId}`,
      ),
      routeContext({ id: projectId, mid: measurementId }),
    );
    expect(second.status).toBe(404);
  });

  it('deletes a measurement through the collection route with the id in the query', async () => {
    const projectId = await makeProject();
    const postA = createMeasurementsPostRoute({
      db,
      getSession: async () => userA,
    });
    const created = await postA(
      jsonRequest('POST', `/api/projects/${projectId}/measurements`, {
        name: 'Outside diameter',
        value: '32',
        unit: 'mm',
      }),
      routeContext({ id: projectId }),
    );
    const createdBody = (await created.json()) as {
      measurement: { id: string };
    };
    const measurementId = createdBody.measurement.id;
    const collectionDeleteA = createMeasurementsDeleteRoute({
      db,
      getSession: async () => userA,
    });

    const response = await collectionDeleteA(
      jsonRequest(
        'DELETE',
        `/api/projects/${projectId}/measurements?id=${measurementId}`,
      ),
      routeContext({ id: projectId }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      deleted: true,
      id: measurementId,
    });
  });
});
