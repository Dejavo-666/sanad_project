import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { createStartExamplePostRoute } from '@/modules/examples/http';
import { getExampleScenario } from '@/modules/examples/scenarios';
import { listExamples, startExample } from '@/modules/examples/service';
import { getProject } from '@/modules/projects/service';
import type { SessionUser } from '@/server/auth';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-examples-unit-test-secret-0123456789abcdef';

async function seedUser(db: Db, locale: 'en' | 'ar' = 'en'): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Example User',
    email: `example-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale,
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

function sessionUser(id: string, locale: 'en' | 'ar' = 'en'): SessionUser {
  return {
    id,
    email: `${id}@example.com`,
    name: 'Example User',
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

function post(key: string, body?: unknown, origin = ORIGIN): Request {
  return new Request(`${ORIGIN}/api/examples/${key}`, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

describe('examples service and route', () => {
  const original = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
  };
  let db: Db;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = ORIGIN;
    resetEnvForTests();
    db = await createTestDb();
  });

  afterEach(() => {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  it('starts a real draft project with the example text in the chosen language', async () => {
    const userId = await seedUser(db);
    const scenario = getExampleScenario('plumbing');
    const { project } = await startExample(userId, 'plumbing', 'ar', { db });
    expect(project.goal).toBe(scenario.description.ar);
    expect(project.title).toBe(scenario.title.ar);
    expect(project.categorySlug).toBe('plumbing');
    expect(project.kind).toBe('repair');
    expect(project.status).toBe('draft');
    // Nothing is pre-filled beyond the text: no identification, no guide.
    const [row] = await db.select().from(schema.projects).where(eq(schema.projects.id, project.id));
    expect(row?.confirmedIdentificationId ?? null).toBeNull();
    expect(row?.activeGuideId ?? null).toBeNull();
    expect(await db.select().from(schema.identifications)).toHaveLength(0);

    const farm = await startExample(userId, 'irrigation', 'en', { db });
    expect(farm.project.kind).toBe('build');
    expect(farm.project.categorySlug).toBe('agriculture');
  });

  it('refuses an unknown example and keeps each project to its owner', async () => {
    const userId = await seedUser(db);
    const otherId = await seedUser(db);
    await expect(startExample(userId, 'boat', 'en', { db })).rejects.toMatchObject({ status: 404 });
    const { project } = await startExample(userId, 'car', 'en', { db });
    await expect(getProject(otherId, project.id, { db })).rejects.toMatchObject({ status: 404 });
  });

  it('lists home and field cards from the same examples', () => {
    expect(listExamples('en').map((card) => card.key)).toEqual([
      'car',
      'plumbing',
      'appliance',
      'electrical',
      'irrigation',
    ]);
    expect(listExamples('ar', 'electrical').map((card) => card.key)).toEqual(['electrical']);
  });

  it('POST /api/examples/[key] starts the example for the signed-in user only', async () => {
    const userId = await seedUser(db, 'ar');
    const route = createStartExamplePostRoute({ db, getSession: async () => sessionUser(userId, 'ar') });
    const response = await route(post('appliance', { locale: 'en' }), {
      params: Promise.resolve({ key: 'appliance' }),
    });
    expect(response.status).toBe(201);
    const body = (await response.json()) as { project: { id: string }; example: string };
    expect(body.example).toBe('appliance');
    const project = await getProject(userId, body.project.id, { db });
    expect(project.goal).toBe(getExampleScenario('appliance').description.en);

    // Without a body the user's own language is used.
    const arResponse = await route(post('appliance'), { params: Promise.resolve({ key: 'appliance' }) });
    const arBody = (await arResponse.json()) as { project: { id: string } };
    expect((await getProject(userId, arBody.project.id, { db })).goal).toBe(
      getExampleScenario('appliance').description.ar,
    );

    const unknown = await route(post('boat', {}), { params: Promise.resolve({ key: 'boat' }) });
    expect(unknown.status).toBe(404);
    const badLocale = await route(post('car', { locale: 'fr' }), { params: Promise.resolve({ key: 'car' }) });
    expect(badLocale.status).toBe(400);

    const anonymous = createStartExamplePostRoute({ db, getSession: async () => null });
    const refused = await anonymous(post('car', {}), { params: Promise.resolve({ key: 'car' }) });
    expect(refused.status).toBe(401);

    const crossSite = await route(post('car', {}, 'https://evil.example'), {
      params: Promise.resolve({ key: 'car' }),
    });
    expect(crossSite.status).toBe(403);
  });
});
