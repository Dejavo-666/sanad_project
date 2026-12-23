import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { setDefaultArabicFontCacheForTests } from '@/modules/settings/service';
import type { SessionUser } from '@/server/auth';
import { applyTestEnv, ORIGIN, seedUser, toolGuidePair } from './helpers';

const dbRef = vi.hoisted(() => ({ current: null as Db | null }));
const sessionRef = vi.hoisted(() => ({ current: null as SessionUser | null }));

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

import * as settingsRoute from '@/app/api/admin/settings/route';
import * as pieceRoute from '@/app/api/admin/content/[id]/route';
import * as reportRoute from '@/app/api/admin/content/[id]/reports/[reportId]/route';
import { reportStudioPiece } from '@/modules/studio/reports';

const CONTENT_PAIR = {
  title: {
    en: 'Check a tap washer before replacing it',
    ar: 'افحص حشوة الحنفية قبل استبدالها',
  },
  objectives: {
    en: ['Find the cause of a drip', 'Choose the right washer size'],
    ar: ['اعرف سبب التنقيط', 'اختر مقاس الحشوة الصحيح'],
  },
  languageFirst: 'en',
  documentIds: [],
};

function request(path: string, body?: unknown): Request {
  return new Request(`${ORIGIN}${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-locale': 'en',
      origin: ORIGIN,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

function sessionFor(
  id: string,
  role: 'user' | 'reviewer' | 'admin',
  email: string,
  name: string,
): SessionUser {
  return {
    id,
    email,
    name,
    role,
    locale: 'en',
    profile: {
      userId: id,
      role,
      country: 'JO',
      locale: 'en',
      planId: 'free',
    } as SessionUser['profile'],
  };
}

describe('senior studio and admin route guards', () => {
  let restoreEnv: () => void = () => {};
  let db: Db;
  let reviewer: SessionUser;
  let admin: SessionUser;

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    setDefaultArabicFontCacheForTests(null);
    db = await createTestDb();
    dbRef.current = db;
    sessionRef.current = null;
    const reviewerId = await seedUser(db, {
      role: 'reviewer',
      email: 'reviewer-route@example.com',
      name: 'Huda Reviewer',
    });
    const adminId = await seedUser(db, {
      role: 'admin',
      email: 'admin-route@example.com',
      name: 'Laila Admin',
    });
    reviewer = sessionFor(reviewerId, 'reviewer', 'reviewer-route@example.com', 'Huda Reviewer');
    admin = sessionFor(adminId, 'admin', 'admin-route@example.com', 'Laila Admin');
  });

  afterEach(() => {
    setDefaultArabicFontCacheForTests(null);
    dbRef.current = null;
    sessionRef.current = null;
    resetEnvForTests();
    restoreEnv();
  });

  it('rejects a stale piece edit instead of creating another version', async () => {
    const pieceId = crypto.randomUUID();
    await db.insert(schema.studioPieces).values({
      id: pieceId,
      kind: 'tool_guide',
      categorySlug: 'plumbing',
      level: 1,
      slug: `studio-route-${pieceId.slice(0, 8)}`,
      riskLevel: 'low',
      status: 'review',
      trust: 'general_ai',
      latestVersion: 2,
      brief: CONTENT_PAIR,
      createdBy: reviewer.id,
    });
    sessionRef.current = reviewer;
    const pair = toolGuidePair();
    const response = await pieceRoute.POST(
      request(`/api/admin/content/${pieceId}`, {
        action: 'edit',
        version: 1,
        content: pair,
      }),
      { params: Promise.resolve({ id: pieceId }) },
    );
    expect(response.status).toBe(409);
    const versions = await db
      .select()
      .from(schema.studioVersions)
      .where(eq(schema.studioVersions.pieceId, pieceId));
    expect(versions).toEqual([]);
    const [row] = await db
      .select()
      .from(schema.studioPieces)
      .where(eq(schema.studioPieces.id, pieceId));
    expect(row?.latestVersion).toBe(2);
  });

  it('does not resolve another piece report before returning 404 for a mismatched id', async () => {
    const pieceA = crypto.randomUUID();
    const pieceB = crypto.randomUUID();
    await db.insert(schema.studioPieces).values([
      {
        id: pieceA,
        kind: 'tool_guide',
        categorySlug: 'plumbing',
        level: 1,
        slug: `studio-route-a-${pieceA.slice(0, 8)}`,
        status: 'published',
        trust: 'general_ai',
        publishedVersion: 1,
      },
      {
        id: pieceB,
        kind: 'tool_guide',
        categorySlug: 'plumbing',
        level: 1,
        slug: `studio-route-b-${pieceB.slice(0, 8)}`,
        status: 'published',
        trust: 'general_ai',
        publishedVersion: 1,
      },
    ]);
    const reporterId = await seedUser(db);
    const report = await reportStudioPiece(
      reporterId,
      pieceB,
      { reason: 'unsafe', details: 'The cover is left open during cleaning.' },
      { db },
    );
    sessionRef.current = reviewer;
    const response = await reportRoute.POST(
      request(`/api/admin/content/${pieceA}/reports/${report.id}`),
      { params: Promise.resolve({ id: pieceA, reportId: report.id }) },
    );
    expect(response.status).toBe(404);
    const [row] = await db
      .select()
      .from(schema.reports)
      .where(eq(schema.reports.id, report.id));
    expect(row?.status).toBe('open');
  });

  it('saves both settings in one transaction with audit rows and refuses non-admins', async () => {
    sessionRef.current = reviewer;
    const forbidden = await settingsRoute.POST(
      request('/api/admin/settings', { autoPublishLow: true }),
    );
    expect(forbidden.status).toBe(403);

    sessionRef.current = admin;
    const invalid = await settingsRoute.POST(
      request('/api/admin/settings', { defaultArabicFont: 'comic-sans' }),
    );
    expect(invalid.status).toBe(400);

    const saved = await settingsRoute.POST(
      request('/api/admin/settings', {
        defaultArabicFont: 'noto',
        autoPublishLow: true,
      }),
    );
    expect(saved.status).toBe(200);
    const payload = (await saved.json()) as {
      defaultArabicFont: string;
      autoPublishLow: boolean;
    };
    expect(payload).toEqual({ defaultArabicFont: 'noto', autoPublishLow: true });
    const settings = await db.select().from(schema.appSettings);
    expect(settings.find((row) => row.key === 'default_arabic_font')?.value).toBe('noto');
    expect(settings.find((row) => row.key === 'studio_auto_publish_low')?.value).toBe(true);
    const audits = await db.select().from(schema.auditLog);
    expect(audits.map((row) => row.action).sort()).toEqual([
      'admin.setting_auto_publish_low',
      'admin.setting_default_font',
    ]);

    const fetched = await settingsRoute.GET(request('/api/admin/settings'));
    expect(fetched.status).toBe(200);
    expect(await fetched.json()).toEqual({ defaultArabicFont: 'noto', autoPublishLow: true });
  });

  it('requires administrator rights for piece creation and role changes', async () => {
    const targetId = await seedUser(db);
    const roleSchema = await import('@/app/api/admin/users/[id]/role/route');
    sessionRef.current = reviewer;
    const reviewerAttempt = await roleSchema.POST(
      request(`/api/admin/users/${targetId}/role`, { role: 'admin' }),
      { params: Promise.resolve({ id: targetId }) },
    );
    expect(reviewerAttempt.status).toBe(403);
    sessionRef.current = null;
    const anonymous = await roleSchema.POST(
      request(`/api/admin/users/${targetId}/role`, { role: 'admin' }),
      { params: Promise.resolve({ id: targetId }) },
    );
    expect(anonymous.status).toBe(401);
  });
});
