import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import type { SessionUser } from '@/server/auth';
import * as lessonRoute from '@/app/api/admin/lessons/[slug]/route';
import * as versionsRoute from '@/app/api/admin/lessons/[slug]/versions/route';
import * as restoreRoute from '@/app/api/admin/lessons/[slug]/restore/route';
import * as picturesRoute from '@/app/api/admin/lesson-pictures/route';

const ORIGIN = 'http://localhost:3000';
const SLUG = 'auto-main-car-parts';

const dbRef = vi.hoisted(() => ({ current: null as unknown }));
const sessionRef = vi.hoisted(() => ({
  current: null as SessionUser | null,
}));

vi.mock('@/db/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/db/client')>();
  return {
    ...actual,
    getDb: async () => {
      if (!dbRef.current) throw new Error('Test database is not ready.');
      return dbRef.current;
    },
  };
});

vi.mock('@/server/auth', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/server/auth')>();
  return {
    ...actual,
    getSessionUserFromHeaders: async () => sessionRef.current,
  };
});

function makeSessionUser(role: 'user' | 'reviewer' | 'admin'): SessionUser {
  const id = crypto.randomUUID();
  return {
    id,
    email: `${role}-${id.slice(0, 8)}@example.com`,
    name: `Session ${role}`,
    role,
    locale: 'en',
    profile: {
      userId: id,
      role,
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

function request(
  method: 'GET' | 'POST' | 'PATCH' | 'PUT',
  path: string,
  body?: unknown,
): Request {
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers: {
      Origin: ORIGIN,
      'Content-Type': 'application/json',
      'x-locale': 'en',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function context(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

describe('lesson editor admin API routes', () => {
  const originalAppUrl = process.env.APP_URL;
  const originalSecret = process.env.BETTER_AUTH_SECRET;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET =
      'sanad-lesson-editor-route-test-secret-0123456789';
    resetEnvForTests();
    dbRef.current = await createTestDb();
    sessionRef.current = null;
  });

  afterEach(() => {
    sessionRef.current = null;
    dbRef.current = null;
    if (originalAppUrl === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalAppUrl;
    if (originalSecret === undefined) delete process.env.BETTER_AUTH_SECRET;
    else process.env.BETTER_AUTH_SECRET = originalSecret;
    resetEnvForTests();
  });

  it('refuses signed-out users, normal users and reviewers on every admin route', async () => {
    const calls: Array<{
      name: string;
      run: () => Promise<Response>;
    }> = [
      { name: 'GET lesson', run: () => lessonRoute.GET(request('GET', `/api/admin/lessons/${SLUG}`), context({ slug: SLUG })) },
      { name: 'PATCH draft', run: () => lessonRoute.PATCH(request('PATCH', `/api/admin/lessons/${SLUG}`, { action: 'draft' }), context({ slug: SLUG })) },
      { name: 'POST publish', run: () => lessonRoute.POST(request('POST', `/api/admin/lessons/${SLUG}`, { action: 'publish' }), context({ slug: SLUG })) },
      { name: 'GET versions', run: () => versionsRoute.GET(request('GET', `/api/admin/lessons/${SLUG}/versions`), context({ slug: SLUG })) },
      { name: 'POST restore', run: () => restoreRoute.POST(request('POST', `/api/admin/lessons/${SLUG}/restore`, { version: 1 }), context({ slug: SLUG })) },
      { name: 'GET pictures', run: () => picturesRoute.GET(request('GET', '/api/admin/lesson-pictures')) },
      { name: 'POST picture', run: () => picturesRoute.POST(request('POST', '/api/admin/lesson-pictures', {})) },
    ];

    sessionRef.current = null;
    for (const call of calls) {
      const response = await call.run();
      expect(response.status, `${call.name} signed out`).toBe(401);
    }

    for (const role of ['user', 'reviewer'] as const) {
      sessionRef.current = makeSessionUser(role);
      for (const call of calls) {
        const response = await call.run();
        expect(response.status, `${call.name} as ${role}`).toBe(403);
      }
    }
  });

  it('lets an administrator read, save a draft, publish, list versions, restore and list picture slots', async () => {
    const admin = makeSessionUser('admin');
    await insertAdminUser(dbRef.current as Db, admin);
    sessionRef.current = admin;

    const getResponse = await lessonRoute.GET(
      request('GET', `/api/admin/lessons/${SLUG}`),
      context({ slug: SLUG }),
    );
    expect(getResponse.status).toBe(200);
    const getBody = (await getResponse.json()) as {
      slug: string;
      title: { en: string; ar: string };
      objectives: Array<{ en: string; ar: string }>;
      content: { en: Record<string, unknown>; ar: Record<string, unknown> };
      lesson: { slug: string };
    };
    expect(getBody.slug).toBe(SLUG);
    expect(getBody.lesson.slug).toBe(SLUG);
    expect(getBody.title.en.length).toBeGreaterThan(0);

    const payload = {
      action: 'draft',
      title: getBody.title,
      objectives: getBody.objectives,
      content: getBody.content,
      note: 'Route draft',
    };
    const draftResponse = await lessonRoute.PATCH(
      request('PATCH', `/api/admin/lessons/${SLUG}`, payload),
      context({ slug: SLUG }),
    );
    expect(draftResponse.status).toBe(200);
    const draftBody = (await draftResponse.json()) as { status: string };
    expect(draftBody.status).toBe('draft');

    const publishResponse = await lessonRoute.POST(
      request('POST', `/api/admin/lessons/${SLUG}`, { ...payload, action: 'publish' }),
      context({ slug: SLUG }),
    );
    expect(publishResponse.status).toBe(200);
    const publishBody = (await publishResponse.json()) as { version: number; source: string };
    expect(publishBody.source).toBe('admin');
    expect(publishBody.version).toBeGreaterThan(1);

    const versionsResponse = await versionsRoute.GET(
      request('GET', `/api/admin/lessons/${SLUG}/versions`),
      context({ slug: SLUG }),
    );
    expect(versionsResponse.status).toBe(200);
    const versionsBody = (await versionsResponse.json()) as {
      versions: Array<{ version: number }>;
    };
    expect(versionsBody.versions[0]?.version).toBe(publishBody.version);

    const restoreResponse = await restoreRoute.POST(
      request('POST', `/api/admin/lessons/${SLUG}/restore`, { version: 1 }),
      context({ slug: SLUG }),
    );
    expect(restoreResponse.status).toBe(200);
    const restoreBody = (await restoreResponse.json()) as { version: number };
    expect(restoreBody.version).toBe(publishBody.version + 1);

    const picturesResponse = await picturesRoute.GET(
      request('GET', '/api/admin/lesson-pictures?field=automotive'),
    );
    expect(picturesResponse.status).toBe(200);
    const picturesBody = (await picturesResponse.json()) as {
      items: Array<{ field: { slug: string } }>;
      totalPictures: number;
      addedPictures: number;
    };
    expect(picturesBody.items.every((item) => item.field.slug === 'automotive')).toBe(true);
    expect(picturesBody.totalPictures).toBeGreaterThan(0);
  });
});

async function insertAdminUser(db: Db, user: SessionUser): Promise<void> {
  await db.insert(schema.user).values({
    id: user.id,
    name: user.name,
    email: user.email,
  });
  await db.insert(schema.userProfiles).values({
    userId: user.id,
    role: 'admin',
  });
}


