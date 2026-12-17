import crypto from 'node:crypto';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { createProject } from '@/modules/projects/service';
import type { SessionUser } from '@/server/auth';

const ORIGIN = 'http://localhost:3000';

const BASE_INPUT = {
  lengthM: 100,
  widthM: 50,
  waterSource: 'well',
  availableFlowM3h: 5,
  waterQuality: 'good',
  cropId: 'olives',
  soilTexture: 'loam',
  method: 'auto',
  hoursAvailablePerDay: 10,
  etoAssumption: 'mild',
};

const dbRef = vi.hoisted(() => ({ current: null as unknown as Db }));
const sessionRef = vi.hoisted(() => ({
  current: null as SessionUser | null,
}));

vi.mock('@/db/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db/client')>();
  return {
    ...actual,
    getDb: async () => dbRef.current,
  };
});

vi.mock('@/server/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/server/auth')>();
  return {
    ...actual,
    getSessionUserFromHeaders: async () => sessionRef.current,
  };
});

import * as calculateRoute from '@/app/api/farm/calculate/route';
import * as farmDesignRoute from '@/app/api/projects/[id]/farm-design/route';
import * as farmPlanRoute from '@/app/api/projects/[id]/farm-plan/route';

function makeSessionUser(
  id: string,
  locale: 'en' | 'ar' = 'en',
): SessionUser {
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
  method: 'GET' | 'POST' | 'PUT',
  path: string,
  body?: unknown,
  options: { origin?: string | null } = {},
): Request {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-locale': 'en',
  };
  if (options.origin !== null) {
    headers.Origin = options.origin ?? ORIGIN;
  }
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function context(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

async function seedUser(db: Db, locale: 'en' | 'ar' = 'en'): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Senior Farm Route User',
    email: `senior-farm-route-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale,
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

async function seedProject(db: Db, userId: string): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal: 'Design drip irrigation for an olive field.',
      kind: 'grow',
      categorySlug: 'agriculture',
    },
    { db },
  );
  return project.id;
}

describe('senior farm HTTP route edge cases', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  };

  let db: Db;
  let ownerId: string;
  let otherId: string;
  let projectId: string;

  beforeAll(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET =
      'sanad-senior-farm-routes-secret-0123456789abcdef';
    resetEnvForTests();
    db = await createTestDb();
    dbRef.current = db;
  });

  beforeEach(async () => {
    sessionRef.current = null;
    ownerId = await seedUser(db);
    otherId = await seedUser(db, 'ar');
    projectId = await seedProject(db, ownerId);
  });

  afterAll(() => {
    sessionRef.current = null;
    if (originalEnv.APP_URL === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalEnv.APP_URL;
    if (originalEnv.BETTER_AUTH_SECRET === undefined) {
      delete process.env.BETTER_AUTH_SECRET;
    } else {
      process.env.BETTER_AUTH_SECRET = originalEnv.BETTER_AUTH_SECRET;
    }
    resetEnvForTests();
  });

  it('requires sign-in for calculation, design and farm-plan routes', async () => {
    sessionRef.current = null;
    const responses = await Promise.all([
      calculateRoute.POST(
        jsonRequest('POST', '/api/farm/calculate', BASE_INPUT),
        context({}),
      ),
      farmDesignRoute.GET(
        jsonRequest('GET', `/api/projects/${projectId}/farm-design`),
        context({ id: projectId }),
      ),
      farmDesignRoute.PUT(
        jsonRequest(
          'PUT',
          `/api/projects/${projectId}/farm-design`,
          { inputs: BASE_INPUT },
        ),
        context({ id: projectId }),
      ),
      farmPlanRoute.POST(
        jsonRequest(
          'POST',
          `/api/projects/${projectId}/farm-plan`,
          { farmType: 'poultry' },
        ),
        context({ id: projectId }),
      ),
    ]);
    for (const response of responses) {
      expect(response.status).toBe(401);
    }
  });

  it('rejects writes from another origin or with no same-origin marker', async () => {
    sessionRef.current = makeSessionUser(ownerId);
    const wrongCalculate = await calculateRoute.POST(
      jsonRequest('POST', '/api/farm/calculate', BASE_INPUT, {
        origin: 'http://evil.invalid',
      }),
      context({}),
    );
    expect(wrongCalculate.status).toBe(403);

    const missingPut = await farmDesignRoute.PUT(
      jsonRequest(
        'PUT',
        `/api/projects/${projectId}/farm-design`,
        { inputs: BASE_INPUT },
        { origin: null },
      ),
      context({ id: projectId }),
    );
    expect(missingPut.status).toBe(403);

    const wrongPlan = await farmPlanRoute.POST(
      jsonRequest(
        'POST',
        `/api/projects/${projectId}/farm-plan`,
        { farmType: 'poultry' },
        { origin: 'http://evil.invalid' },
      ),
      context({ id: projectId }),
    );
    expect(wrongPlan.status).toBe(403);
  });

  it('returns 404 for another user project on GET, PUT and farm-plan POST', async () => {
    sessionRef.current = makeSessionUser(otherId);
    const getResponse = await farmDesignRoute.GET(
      jsonRequest('GET', `/api/projects/${projectId}/farm-design`),
      context({ id: projectId }),
    );
    expect(getResponse.status).toBe(404);

    const putResponse = await farmDesignRoute.PUT(
      jsonRequest(
        'PUT',
        `/api/projects/${projectId}/farm-design`,
        { inputs: BASE_INPUT },
      ),
      context({ id: projectId }),
    );
    expect(putResponse.status).toBe(404);

    const planResponse = await farmPlanRoute.POST(
      jsonRequest(
        'POST',
        `/api/projects/${projectId}/farm-plan`,
        { farmType: 'poultry' },
      ),
      context({ id: projectId }),
    );
    expect(planResponse.status).toBe(404);
  });

  it('returns 404 for a blank project id on every design and plan route', async () => {
    sessionRef.current = makeSessionUser(ownerId);
    const responses = await Promise.all([
      farmDesignRoute.GET(
        jsonRequest('GET', '/api/projects//farm-design'),
        context({ id: '   ' }),
      ),
      farmDesignRoute.PUT(
        jsonRequest('PUT', '/api/projects//farm-design', {
          inputs: BASE_INPUT,
        }),
        context({ id: '   ' }),
      ),
      farmPlanRoute.POST(
        jsonRequest('POST', '/api/projects//farm-plan', {
          farmType: 'poultry',
        }),
        context({ id: '   ' }),
      ),
    ]);
    for (const response of responses) {
      expect(response.status).toBe(404);
    }
  });

  it('saves, versions and reads a design and accepts inputs both wrapped and direct', async () => {
    sessionRef.current = makeSessionUser(ownerId);
    const putWrapped = await farmDesignRoute.PUT(
      jsonRequest(
        'PUT',
        `/api/projects/${projectId}/farm-design`,
        { inputs: BASE_INPUT },
      ),
      context({ id: projectId }),
    );
    expect(putWrapped.status).toBe(200);
    const wrappedBody = (await putWrapped.json()) as {
      design: { version: number; result: { ok: boolean } };
    };
    expect(wrappedBody.design.version).toBe(1);
    expect(wrappedBody.design.result.ok).toBe(true);

    const getResponse = await farmDesignRoute.GET(
      jsonRequest('GET', `/api/projects/${projectId}/farm-design`),
      context({ id: projectId }),
    );
    expect(getResponse.status).toBe(200);
    const getBody = (await getResponse.json()) as {
      design: { version: number; result: { ok: boolean } };
    };
    expect(getBody.design.version).toBe(1);
    expect(getBody.design.result.ok).toBe(true);

    const putDirect = await farmDesignRoute.PUT(
      jsonRequest('PUT', `/api/projects/${projectId}/farm-design`, BASE_INPUT),
      context({ id: projectId }),
    );
    expect(putDirect.status).toBe(200);
    const directBody = (await putDirect.json()) as {
      design: { version: number; result: { ok: boolean } };
    };
    expect(directBody.design.version).toBe(2);
    expect(directBody.design.result.ok).toBe(true);

    const calculatedWrapped = await calculateRoute.POST(
      jsonRequest('POST', '/api/farm/calculate', { inputs: BASE_INPUT }),
      context({}),
    );
    expect(calculatedWrapped.status).toBe(200);
    const wrappedCalc = (await calculatedWrapped.json()) as {
      ok: boolean;
      trust: string;
    };
    expect(wrappedCalc.ok).toBe(true);
    expect(wrappedCalc.trust).toBe('calculated');

    const calculatedDirect = await calculateRoute.POST(
      jsonRequest('POST', '/api/farm/calculate', BASE_INPUT),
      context({}),
    );
    expect(calculatedDirect.status).toBe(200);
    const directCalc = (await calculatedDirect.json()) as { ok: boolean };
    expect(directCalc.ok).toBe(true);
  });

  it('rejects malformed JSON and invalid plan request fields with 400', async () => {
    sessionRef.current = makeSessionUser(ownerId);
    const malformed = await farmDesignRoute.PUT(
      new Request(`${ORIGIN}/api/projects/${projectId}/farm-design`, {
        method: 'PUT',
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: '{not json',
      }),
      context({ id: projectId }),
    );
    expect(malformed.status).toBe(400);

    const badPlanType = await farmPlanRoute.POST(
      jsonRequest(
        'POST',
        `/api/projects/${projectId}/farm-plan`,
        { farmType: 'spaceship' },
      ),
      context({ id: projectId }),
    );
    expect(badPlanType.status).toBe(400);

    const badCalculateBody = await calculateRoute.POST(
      new Request(`${ORIGIN}/api/farm/calculate`, {
        method: 'POST',
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: '{not json',
      }),
      context({}),
    );
    expect(badCalculateBody.status).toBe(400);
  });
});
