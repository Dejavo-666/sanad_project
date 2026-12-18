import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import type { SessionUser } from '@/server/auth';
import {
  insertFix,
  restoreEnv,
  saveEnv,
  seedUser,
  setupTestEnv,
  TEST_ORIGIN,
  type SavedEnv,
} from './helpers';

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

import * as reportRoute from '@/app/api/fixes/[id]/report/route';
import * as settingsRoute from '@/app/api/fixes/settings/route';

function makeSessionUser(id: string, locale: 'en' | 'ar' = 'en'): SessionUser {
  return {
    id,
    email: `fix-route-${id.slice(0, 8)}@example.com`,
    name: 'Fix Route User',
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
  extraHeaders: Record<string, string> = {},
): Request {
  return new Request(`${TEST_ORIGIN}${path}`, {
    method,
    headers: {
      Origin: TEST_ORIGIN,
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function context(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

describe('senior fix library fresh HTTP route checks', () => {
  let savedEnv: SavedEnv;
  let db: Db;

  beforeEach(async () => {
    savedEnv = saveEnv();
    setupTestEnv();
    db = await createTestDb();
    dbRef.current = db;
    sessionRef.current = null;
  });

  afterEach(() => {
    sessionRef.current = null;
    dbRef.current = null;
    restoreEnv(savedEnv);
  });

  it('rejects cross-site report and settings writes', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA);
    sessionRef.current = makeSessionUser(userB);
    const evil = 'http://evil.example';

    const report = await reportRoute.POST(
      jsonRequest(
        'POST',
        `/api/fixes/${fixId}/report`,
        { reason: 'other' },
        { Origin: evil },
      ),
      context({ id: fixId }),
    );
    expect(report.status).toBe(403);

    const patch = await settingsRoute.PATCH(
      jsonRequest(
        'PATCH',
        '/api/fixes/settings',
        { shareFixes: false },
        { Origin: evil },
      ),
    );
    expect(patch.status).toBe(403);

    const remove = await settingsRoute.DELETE(
      jsonRequest('DELETE', '/api/fixes/settings', undefined, { Origin: evil }),
    );
    expect(remove.status).toBe(403);

    const noOrigin = await reportRoute.POST(
      new Request(`${TEST_ORIGIN}/api/fixes/${fixId}/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Sec-Fetch-Site': 'cross-site',
        },
        body: JSON.stringify({ reason: 'other' }),
      }),
      context({ id: fixId }),
    );
    expect(noOrigin.status).toBe(403);
  });

  it('accepts a report with no body and stores the default reason', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA);
    sessionRef.current = makeSessionUser(userB);

    const response = await reportRoute.POST(
      jsonRequest('POST', `/api/fixes/${fixId}/report`),
      context({ id: fixId }),
    );
    expect(response.status).toBe(201);
    const body = (await response.json()) as {
      report: {
        targetType: string;
        targetId: string;
        reporterId: string;
        reason: string;
        details: string | null;
      };
    };
    expect(body.report).toMatchObject({
      targetType: 'fix',
      targetId: fixId,
      reporterId: userB,
      reason: 'other',
      details: null,
    });
  });

  it('rejects a report reason longer than 200 characters', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA);
    sessionRef.current = makeSessionUser(userB);

    const response = await reportRoute.POST(
      jsonRequest('POST', `/api/fixes/${fixId}/report`, {
        reason: 'x'.repeat(201),
        details: 'A short detail.',
      }),
      context({ id: fixId }),
    );
    expect(response.status).toBe(400);
    expect(await db.select().from(schema.reports)).toEqual([]);
  });

  it('accepts the share_fixes alias on the settings route and rejects extra fields', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    sessionRef.current = makeSessionUser(userB);

    const patched = await settingsRoute.PATCH(
      jsonRequest('PATCH', '/api/fixes/settings', { share_fixes: false }),
    );
    expect(patched.status).toBe(200);
    expect(await patched.json()).toEqual({ shareFixes: false });
    const [profileB] = await db
      .select()
      .from(schema.userProfiles)
      .where(eq(schema.userProfiles.userId, userB));
    expect(profileB?.shareFixes).toBe(false);

    const extra = await settingsRoute.PATCH(
      jsonRequest('PATCH', '/api/fixes/settings', {
        shareFixes: true,
        surprise: true,
      }),
    );
    expect(extra.status).toBe(400);

    const [profileA] = await db
      .select()
      .from(schema.userProfiles)
      .where(eq(schema.userProfiles.userId, userA));
    expect(profileA?.shareFixes).toBe(true);
  });
});
