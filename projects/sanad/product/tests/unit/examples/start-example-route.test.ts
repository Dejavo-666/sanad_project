import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { createStartExamplePostRoute } from '@/modules/examples/http';
import { requireScenario } from '@/modules/examples/service';
import { getProject } from '@/modules/projects/service';
import type { SessionUser } from '@/server/auth';

const ORIGIN = 'http://localhost:3000';

function sessionUser(id: string, locale: 'en' | 'ar'): SessionUser {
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

function postRequest(key: string, body?: unknown): Request {
  return new Request(`${ORIGIN}/api/examples/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function routeContext(key: string) {
  return { params: Promise.resolve({ key }) };
}

describe('POST /api/examples/[key]', () => {
  const originalAppUrl = process.env.APP_URL;
  const originalSecret = process.env.BETTER_AUTH_SECRET;
  let db: Db;
  let userId: string;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET = 'sanad-examples-route-test-secret-0123456789';
    resetEnvForTests();
    db = await createTestDb();
    userId = crypto.randomUUID();
    await db
      .insert(schema.user)
      .values({ id: userId, name: 'Example User', email: 'examples-route@example.com' });
  });

  afterEach(() => {
    if (originalAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalAppUrl;
    if (originalSecret === undefined) delete process.env.BETTER_AUTH_SECRET;
    else process.env.BETTER_AUTH_SECRET = originalSecret;
    resetEnvForTests();
  });

  it('starts the saved example on the server in the language the page asks for', async () => {
    const post = createStartExamplePostRoute({
      db,
      getSession: async () => sessionUser(userId, 'en'),
    });
    const response = await post(postRequest('plumbing', { locale: 'ar' }), routeContext('plumbing'));
    expect(response.status).toBe(201);
    const payload = (await response.json()) as { project: { id: string } };
    const project = await getProject(userId, payload.project.id, { db });
    const scenario = requireScenario('plumbing');
    expect(project.goal).toBe(scenario.description.ar);
    expect(project.title).toBe(scenario.title.ar);
    expect(project.categorySlug).toBe(scenario.category);
    expect(project.kind).toBe(scenario.kind);
  });

  it('falls back to the profile language when the page sends none', async () => {
    await db.insert(schema.userProfiles).values({
      userId,
      locale: 'ar',
      units: 'metric',
      experience: 'beginner',
    });
    const post = createStartExamplePostRoute({
      db,
      getSession: async () => sessionUser(userId, 'ar'),
    });
    const response = await post(postRequest('car'), routeContext('car'));
    expect(response.status).toBe(201);
    const payload = (await response.json()) as { project: { id: string } };
    const project = await getProject(userId, payload.project.id, { db });
    expect(project.goal).toBe(requireScenario('car').description.ar);
  });

  it('rejects an unknown example, extra body fields and a signed-out user', async () => {
    const post = createStartExamplePostRoute({
      db,
      getSession: async () => sessionUser(userId, 'en'),
    });
    const unknown = await post(postRequest('no-such-example', {}), routeContext('no-such-example'));
    expect(unknown.status).toBe(404);
    const extra = await post(
      postRequest('car', { goal: 'Something else' }),
      routeContext('car'),
    );
    expect(extra.status).toBe(400);
    const signedOut = createStartExamplePostRoute({ db, getSession: async () => null });
    const denied = await signedOut(postRequest('car', {}), routeContext('car'));
    expect(denied.status).toBe(401);
  });
});
