import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import { rateLimits } from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  AUTH_SIGN_IN_ADDRESS_LIMIT,
  AUTH_SIGN_IN_EMAIL_LIMIT,
  AUTH_SIGN_UP_ADDRESS_LIMIT,
  checkSignInRateLimit,
  checkSignUpRateLimit,
  enforceRateLimit,
  getAuthRateLimitConfig,
  getSignInEmailRateLimitKey,
  pruneExpiredRateLimits,
  rateLimit,
  RELAXED_AUTH_ADDRESS_LIMIT,
} from '@/server/rate-limit';

const TEST_SECRET = 'sanad-rate-limit-test-secret-0123456789abcdef';

describe('rateLimit', () => {
  const originalEnv: Record<string, string | undefined> = {};
  const trackedKeys = [
    'BETTER_AUTH_SECRET',
    'ALLOW_TEST_AI',
    'RELAX_AUTH_LIMITS',
  ] as const;

  beforeEach(() => {
    for (const key of trackedKeys) {
      originalEnv[key] = process.env[key];
      delete process.env[key];
    }
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    resetEnvForTests();
  });

  afterEach(() => {
    for (const key of trackedKeys) {
      const previous = originalEnv[key];
      if (previous === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = previous;
      }
    }
    resetEnvForTests();
  });

  it('allows up to the limit and blocks the 11th attempt within the same window', async () => {
    const db = await createTestDb();
    const now = new Date('2026-12-14T12:00:00.000Z');

    for (let i = 1; i <= 10; i += 1) {
      const result = await rateLimit('signin:test-key', 10, 600, {
        db,
        now,
      });
      expect(result.allowed).toBe(true);
      expect(result.count).toBe(i);
      expect(result.remaining).toBe(10 - i);
    }

    const eleventh = await rateLimit('signin:test-key', 10, 600, {
      db,
      now,
    });
    expect(eleventh.allowed).toBe(false);
    expect(eleventh.count).toBe(11);
    expect(eleventh.remaining).toBe(0);
    expect(eleventh.retryAfterSeconds).toBeGreaterThan(0);

    await expect(
      enforceRateLimit('signin:test-key', 10, 600, { db, now }),
    ).rejects.toMatchObject({
      code: 'rate_limited',
      status: 429,
    });
  });

  it('resets in the next time window and isolates distinct keys', async () => {
    const db = await createTestDb();
    const firstWindow = new Date('2026-12-14T12:00:00.000Z');
    const nextWindow = new Date('2026-12-14T12:10:00.000Z');

    await rateLimit('key-a', 1, 600, { db, now: firstWindow });
    const blockedA = await rateLimit('key-a', 1, 600, { db, now: firstWindow });
    expect(blockedA.allowed).toBe(false);

    const allowedB = await rateLimit('key-b', 1, 600, { db, now: firstWindow });
    expect(allowedB.allowed).toBe(true);

    const resetA = await rateLimit('key-a', 1, 600, { db, now: nextWindow });
    expect(resetA.allowed).toBe(true);
    expect(resetA.count).toBe(1);
  });

  it('prunes expired rate-limit windows older than the cutoff', async () => {
    const db = await createTestDb();
    const oldTime = new Date('2026-12-12T10:00:00.000Z');
    const recentTime = new Date('2026-12-14T12:00:00.000Z');
    const cutoff = new Date('2026-12-13T12:00:00.000Z');

    await rateLimit('stale-key', 10, 600, { db, now: oldTime });
    await rateLimit('fresh-key', 10, 600, { db, now: recentTime });

    await pruneExpiredRateLimits(cutoff, db);

    const remaining = await db.select().from(rateLimits);
    expect(remaining.map((row) => row.key)).toEqual(['fresh-key']);
  });

  it('hashes email addresses for sign-in rate-limit keys and never stores raw emails', async () => {
    const db = await createTestDb();
    const now = new Date('2026-12-14T12:00:00.000Z');
    const email = 'Sensitive.User@Example.com';

    const key1 = getSignInEmailRateLimitKey(email);
    const key2 = getSignInEmailRateLimitKey('  sensitive.user@example.com  ');
    expect(key1).toBe(key2);
    expect(key1.toLowerCase()).not.toContain('sensitive.user');
    expect(key1.toLowerCase()).not.toContain('example.com');

    await checkSignInRateLimit(email, { db, now });

    const rows = await db.select().from(rateLimits);
    const storedKeys = rows.map((row) => row.key);
    expect(storedKeys).toContain(key1);
    for (const storedKey of storedKeys) {
      expect(storedKey.toLowerCase()).not.toContain('sensitive.user');
      expect(storedKey.toLowerCase()).not.toContain('example.com');
    }
  });

  it('applies normal auth limits (10 sign-ups/addr, 50 sign-ins/addr, 10/email) when RELAX_AUTH_LIMITS is off', async () => {
    const db = await createTestDb();
    const now = new Date('2026-12-14T12:00:00.000Z');

    const config = getAuthRateLimitConfig();
    expect(config.signUpAddressLimit).toBe(AUTH_SIGN_UP_ADDRESS_LIMIT);
    expect(config.signInAddressLimit).toBe(AUTH_SIGN_IN_ADDRESS_LIMIT);
    expect(config.signInEmailLimit).toBe(AUTH_SIGN_IN_EMAIL_LIMIT);

    // 10 sign-ups allowed per address; 11th rejected.
    for (let i = 1; i <= 10; i += 1) {
      const res = await checkSignUpRateLimit({ db, now });
      expect(res.allowed).toBe(true);
      expect(res.limit).toBe(10);
    }
    const eleventhSignUp = await checkSignUpRateLimit({ db, now });
    expect(eleventhSignUp.allowed).toBe(false);
    expect(eleventhSignUp.limit).toBe(10);

    // 50 sign-ins allowed per address across distinct emails; 51st rejected.
    for (let i = 1; i <= 50; i += 1) {
      const res = await checkSignInRateLimit(`user-${i}@example.com`, {
        db,
        now,
      });
      expect(res.allowed).toBe(true);
    }
    const fiftyFirstSignIn = await checkSignInRateLimit('user-51@example.com', {
      db,
      now,
    });
    expect(fiftyFirstSignIn.allowed).toBe(false);
    expect(fiftyFirstSignIn.limit).toBe(50);
  });

  it('raises per-address limits to 1000 when RELAX_AUTH_LIMITS=1 while keeping the 10-per-email limit unchanged', async () => {
    process.env.ALLOW_TEST_AI = '1';
    process.env.RELAX_AUTH_LIMITS = '1';
    resetEnvForTests();

    const db = await createTestDb();
    const now = new Date('2026-12-14T12:00:00.000Z');

    const config = getAuthRateLimitConfig();
    expect(config.signUpAddressLimit).toBe(RELAXED_AUTH_ADDRESS_LIMIT);
    expect(config.signInAddressLimit).toBe(RELAXED_AUTH_ADDRESS_LIMIT);
    expect(config.signInEmailLimit).toBe(AUTH_SIGN_IN_EMAIL_LIMIT);

    // More than 10 sign-ups from the shared address succeed under the relaxed 1000 limit.
    for (let i = 1; i <= 15; i += 1) {
      const res = await checkSignUpRateLimit({ db, now });
      expect(res.allowed).toBe(true);
      expect(res.limit).toBe(1000);
    }

    // More than 50 sign-ins across distinct emails succeed under the relaxed 1000 address limit.
    for (let i = 1; i <= 55; i += 1) {
      const res = await checkSignInRateLimit(`relaxed-${i}@example.com`, {
        db,
        now,
      });
      expect(res.allowed).toBe(true);
    }

    // Per-email limit of 10 STILL applies even when RELAX_AUTH_LIMITS=1.
    const sameEmail = 'still-limited@example.com';
    for (let attempt = 1; attempt <= 10; attempt += 1) {
      const res = await checkSignInRateLimit(sameEmail, { db, now });
      expect(res.allowed).toBe(true);
      expect(res.limit).toBe(10);
    }
    const eleventhForSameEmail = await checkSignInRateLimit(sameEmail, {
      db,
      now,
    });
    expect(eleventhForSameEmail.allowed).toBe(false);
    expect(eleventhForSameEmail.limit).toBe(10);
  });
});
