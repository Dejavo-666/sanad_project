import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import type { SessionUser } from '@/server/auth';
import arFixes from '../../../../messages/ar/fixes.json';
import enFixes from '../../../../messages/en/fixes.json';
import {
  fixtureContent,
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

import * as fixRoute from '@/app/api/fixes/[id]/route';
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
): Request {
  return new Request(`${TEST_ORIGIN}${path}`, {
    method,
    headers: {
      Origin: TEST_ORIGIN,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function getRequest(path: string): Request {
  return new Request(`${TEST_ORIGIN}${path}`);
}

function context(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

describe('senior fix library HTTP edge cases', () => {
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

  it('answers 401 for signed-out users on read, report and sharing setting routes', async () => {
    const userId = await seedUser(db);
    const fixId = await insertFix(db, userId);
    const calls: Array<() => Promise<Response>> = [
      () => fixRoute.GET(getRequest(`/api/fixes/${fixId}`), context({ id: fixId })),
      () =>
        reportRoute.POST(
          jsonRequest('POST', `/api/fixes/${fixId}/report`, { reason: 'other' }),
          context({ id: fixId }),
        ),
      () => settingsRoute.GET(getRequest('/api/fixes/settings')),
      () =>
        settingsRoute.PATCH(
          jsonRequest('PATCH', '/api/fixes/settings', { shareFixes: false }),
        ),
      () =>
        settingsRoute.DELETE(jsonRequest('DELETE', '/api/fixes/settings')),
    ];
    for (const call of calls) {
      const response = await call();
      expect(response.status).toBe(401);
    }
  });

  it('lets another user read an active fix with localized need and check values and no source identifiers', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const content = fixtureContent();
    content.overview.goal =
      'Check {{need:Valve body torque}} and {{check}} before fitting.';
    const fixId = await insertFix(db, userA, { content });

    sessionRef.current = makeSessionUser(userB, 'en');
    const english = await fixRoute.GET(
      getRequest(`/api/fixes/${fixId}`),
      context({ id: fixId }),
    );
    expect(english.status).toBe(200);
    const englishBody = (await english.json()) as {
      fix: Record<string, unknown> & {
        id: string;
        content: { overview: { goal: string } };
      };
    };
    expect(englishBody.fix.id).toBe(fixId);
    expect(englishBody.fix.content.overview.goal).not.toContain('{{');
    expect(englishBody.fix.content.overview.goal).toContain(
      enFixes.page.needValue,
    );
    expect(englishBody.fix).not.toHaveProperty('sourceUserId');
    expect(englishBody.fix).not.toHaveProperty('sourceGuideId');
    expect(JSON.stringify(englishBody)).not.toContain(userA);

    sessionRef.current = makeSessionUser(userB, 'ar');
    const arabic = await fixRoute.GET(
      getRequest(`/api/fixes/${fixId}`),
      context({ id: fixId }),
    );
    expect(arabic.status).toBe(200);
    const arabicBody = (await arabic.json()) as {
      fix: { content: { overview: { goal: string } } };
    };
    expect(arabicBody.fix.content.overview.goal).not.toContain('{{');
    expect(arabicBody.fix.content.overview.goal).toContain(
      arFixes.page.needValue,
    );
  });

  it('answers 404 for unknown, review and hidden fixes on read and report routes', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const reviewId = await insertFix(db, userA, { status: 'review' });
    const hiddenId = await insertFix(db, userA, { status: 'hidden' });
    sessionRef.current = makeSessionUser(userB);
    const ids = [reviewId, hiddenId, '00000000-0000-0000-0000-000000000000'];

    for (const id of ids) {
      const read = await fixRoute.GET(
        getRequest(`/api/fixes/${id}`),
        context({ id }),
      );
      expect(read.status).toBe(404);
      const report = await reportRoute.POST(
        jsonRequest('POST', `/api/fixes/${id}/report`, { reason: 'other' }),
        context({ id }),
      );
      expect(report.status).toBe(404);
    }
  });

  it('writes a report with target type fix for a signed-in user and rejects invalid bodies', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA);
    sessionRef.current = makeSessionUser(userB);

    const response = await reportRoute.POST(
      jsonRequest('POST', `/api/fixes/${fixId}/report`, {
        reason: 'unsafe',
        details: 'No isolation step.',
      }),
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
        status: string;
      };
    };
    expect(body.report).toMatchObject({
      targetType: 'fix',
      targetId: fixId,
      reporterId: userB,
      reason: 'unsafe',
      details: 'No isolation step.',
      status: 'open',
    });
    const rows = await db.select().from(schema.reports);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.targetType).toBe('fix');
    expect(rows[0]?.targetId).toBe(fixId);
    expect(rows[0]?.reporterId).toBe(userB);

    const extraField = await reportRoute.POST(
      jsonRequest('POST', `/api/fixes/${fixId}/report`, {
        reason: 'other',
        surprise: true,
      }),
      context({ id: fixId }),
    );
    expect(extraField.status).toBe(400);
    const tooLong = await reportRoute.POST(
      jsonRequest('POST', `/api/fixes/${fixId}/report`, {
        reason: 'other',
        details: 'x'.repeat(100_000),
      }),
      context({ id: fixId }),
    );
    expect(tooLong.status).toBe(400);
  });

  it('updates sharing settings and deletes only the signed-in user fixes', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixA = await insertFix(db, userA);
    const fixB = await insertFix(db, userB);
    sessionRef.current = makeSessionUser(userB);

    const initial = await settingsRoute.GET(getRequest('/api/fixes/settings'));
    expect(initial.status).toBe(200);
    expect(await initial.json()).toEqual({ shareFixes: true });

    const patched = await settingsRoute.PATCH(
      jsonRequest('PATCH', '/api/fixes/settings', { shareFixes: false }),
    );
    expect(patched.status).toBe(200);
    expect(await patched.json()).toEqual({ shareFixes: false });
    const [profileA] = await db
      .select()
      .from(schema.userProfiles)
      .where(eq(schema.userProfiles.userId, userA));
    const [profileB] = await db
      .select()
      .from(schema.userProfiles)
      .where(eq(schema.userProfiles.userId, userB));
    expect(profileA?.shareFixes).toBe(true);
    expect(profileB?.shareFixes).toBe(false);

    const deleted = await settingsRoute.DELETE(
      jsonRequest('DELETE', '/api/fixes/settings'),
    );
    expect(deleted.status).toBe(200);
    expect(await deleted.json()).toEqual({ removed: 1, count: 1 });
    const remaining = await db.select().from(schema.fixLibrary);
    expect(remaining.map((row) => row.id)).toEqual([fixA]);
    expect(fixB).toBeTruthy();
  });
});
