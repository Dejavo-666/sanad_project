import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import type { SessionUser } from '@/server/auth';
import { seedUser } from '../../community/helpers';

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

import * as reportsRoute from '@/app/api/reports/route';

const ORIGIN = 'http://localhost:3000';

function makeSessionUser(
  user: { id: string; email: string; name: string },
  locale: 'en' | 'ar' = 'en',
): SessionUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: 'user',
    locale,
    profile: {
      userId: user.id,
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

function jsonRequest(body: unknown): Request {
  return new Request(`${ORIGIN}/api/reports`, {
    method: 'POST',
    headers: {
      Origin: ORIGIN,
      'Content-Type': 'application/json',
      'x-locale': 'en',
    },
    body: JSON.stringify(body),
  });
}

async function insertFix(
  db: Db,
  userId: string,
  status: 'active' | 'review' | 'hidden' = 'active',
): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.fixLibrary).values({
    id,
    categorySlug: 'plumbing',
    productType: 'Kitchen mixer tap',
    faultKey: 'Hot side drips when closed',
    symptoms: ['Hot side drips'],
    topics: ['cartridge'],
    locale: 'en',
    content: {},
    riskLevel: 'low',
    trust: 'general_ai',
    sourceUserId: userId,
    status,
  });
  return id;
}

describe('senior reports API route', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  };
  let db: Db;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET =
      'sanad-moderation-reports-route-test-secret-0123456789';
    resetEnvForTests();
    db = await createTestDb();
    dbRef.current = db;
    sessionRef.current = null;
  });

  afterEach(() => {
    dbRef.current = null;
    sessionRef.current = null;
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  it('stores one report per user for an active fix and answers 409 on a duplicate', async () => {
    const author = await seedUser(db, { email: 'fix-author@example.com', name: 'Author' });
    const reporter = await seedUser(db, { email: 'fix-reporter@example.com', name: 'Reporter' });
    const fixId = await insertFix(db, author.id, 'active');
    sessionRef.current = makeSessionUser(reporter);
    const first = await reportsRoute.POST(
      jsonRequest({
        targetType: 'fix',
        targetId: fixId,
        reason: 'wrong',
        details: 'The fix says to force the cartridge into the body.',
      }),
    );
    expect(first.status).toBe(201);
    const duplicate = await reportsRoute.POST(
      jsonRequest({ targetType: 'fix', targetId: fixId, reason: 'wrong' }),
    );
    expect(duplicate.status).toBe(409);
    const rows = await db
      .select()
      .from(schema.reports)
      .where(eq(schema.reports.targetId, fixId));
    expect(rows).toHaveLength(1);
  });

  it('answers 404 for a missing or non-active fix report and stores no orphan report', async () => {
    const author = await seedUser(db, { email: 'fix-owner2@example.com', name: 'Author' });
    const reporter = await seedUser(db, { email: 'fix-reporter2@example.com', name: 'Reporter' });
    sessionRef.current = makeSessionUser(reporter);
    const missingId = crypto.randomUUID();
    const missing = await reportsRoute.POST(
      jsonRequest({ targetType: 'fix', targetId: missingId, reason: 'wrong' }),
    );
    expect(missing.status).toBe(404);
    const reviewId = await insertFix(db, author.id, 'review');
    const inactive = await reportsRoute.POST(
      jsonRequest({ targetType: 'fix', targetId: reviewId, reason: 'wrong' }),
    );
    expect(inactive.status).toBe(404);
    const rows = await db.select().from(schema.reports);
    expect(rows).toHaveLength(0);
  });
});
