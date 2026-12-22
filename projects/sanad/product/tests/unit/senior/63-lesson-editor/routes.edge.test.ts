import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import type { SessionUser } from '@/server/auth';
import * as lessonRoute from '@/app/api/admin/lessons/[slug]/route';
import * as restoreRoute from '@/app/api/admin/lessons/[slug]/restore/route';
import * as picturesRoute from '@/app/api/admin/lesson-pictures/route';
import { getEditableLesson, listMissingPictures } from '@/modules/lesson-editor/service';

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

function makeAdmin(id?: string): SessionUser {
  const userId = id ?? crypto.randomUUID();
  return {
    id: userId,
    email: `admin-${userId.slice(0, 8)}@example.com`,
    name: 'Route Admin',
    role: 'admin',
    locale: 'en',
    profile: {
      userId,
      role: 'admin',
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

async function insertAdmin(db: Db, user: SessionUser): Promise<void> {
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

describe('senior lesson editor API route edges', () => {
  const originalAppUrl = process.env.APP_URL;
  const originalSecret = process.env.BETTER_AUTH_SECRET;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET =
      'sanad-lesson-editor-senior-route-test-secret-0123456789';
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

  it('returns 404 for an administrator opening an unknown lesson slug', async () => {
    const admin = makeAdmin();
    await insertAdmin(dbRef.current as Db, admin);
    sessionRef.current = admin;

    const response = await lessonRoute.GET(
      request('GET', '/api/admin/lessons/does-not-exist'),
      context({ slug: 'does-not-exist' }),
    );
    expect(response.status).toBe(404);
  });

  it('returns 400 for restoring version zero and for a restore body without a version', async () => {
    const admin = makeAdmin();
    await insertAdmin(dbRef.current as Db, admin);
    sessionRef.current = admin;

    const zero = await restoreRoute.POST(
      request('POST', `/api/admin/lessons/${SLUG}/restore`, { version: 0 }),
      context({ slug: SLUG }),
    );
    expect(zero.status).toBe(400);

    const missing = await restoreRoute.POST(
      request('POST', `/api/admin/lessons/${SLUG}/restore`, {}),
      context({ slug: SLUG }),
    );
    expect(missing.status).toBe(400);
  });

  it('returns 400 with the Arabic intro path when publishing an empty Arabic intro through the route', async () => {
    const admin = makeAdmin();
    await insertAdmin(dbRef.current as Db, admin);
    sessionRef.current = admin;
    const editable = await getEditableLesson(SLUG);

    const response = await lessonRoute.PATCH(
      request('PATCH', `/api/admin/lessons/${SLUG}`, {
        action: 'publish',
        title: editable.title,
        objectives: editable.objectives,
        content: {
          en: editable.content.en,
          ar: { ...editable.content.ar, intro: '' },
        },
        note: '',
      }),
      context({ slug: SLUG }),
    );
    expect(response.status).toBe(400);
    const body = (await response.json()) as {
      error?: { details?: { errors?: Array<{ path?: string }> } };
    };
    expect(
      body.error?.details?.errors?.some((issue) => issue.path === 'ar.intro'),
    ).toBe(true);
  });

  it('accepts a 200-character emoji change note when attaching a picture', async () => {
    const admin = makeAdmin();
    await insertAdmin(dbRef.current as Db, admin);
    sessionRef.current = admin;
    const db = dbRef.current as Db;
    const missing = await listMissingPictures({ db, locale: 'en', field: 'automotive', pageSize: 200 });
    const item = missing.find((entry) => entry.lesson.slug === SLUG);
    if (!item) throw new Error('Missing picture item not found.');
    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId: admin.id,
      kind: 'image',
      mime: 'image/jpeg',
      size: 100,
      storageKey: `${admin.id}/${uploadId}/file.jpg`,
      thumbKey: null,
      originalName: 'picture.jpg',
      sha256: 'deadbeef',
    });

    const response = await picturesRoute.POST(
      request('POST', '/api/admin/lesson-pictures', {
        slug: SLUG,
        slot: item.slot,
        uploadId,
        credit: 'photo',
        note: '😀'.repeat(200),
      }),
    );
    expect(response.status).toBe(200);
  });
});
