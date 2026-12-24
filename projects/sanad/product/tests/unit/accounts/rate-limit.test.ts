import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { like } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/auth/[...all]/route';
import { closeDb, createTestDb } from '@/db/client';
import { rateLimits } from '@/db/schema';
import { getEnv, resetEnvForTests } from '@/lib/env';
import { resetAuthForTests } from '@/server/auth-instance';
import {
  AUTH_SIGN_IN_ADDRESS_LIMIT,
  AUTH_SIGN_IN_EMAIL_LIMIT,
  AUTH_SIGN_UP_ADDRESS_LIMIT,
  checkSignInRateLimit,
  checkSignUpRateLimit,
  enforceAddressRateLimit,
  enforceRateLimit,
  getAuthRateLimitConfig,
  getClientAddress,
  getClientAddressKey,
  getSignInEmailRateLimitKey,
  pruneExpiredRateLimits,
  rateLimit,
  RELAXED_AUTH_ADDRESS_LIMIT,
  SHARED_ADDRESS_LIMIT_FACTOR,
  SHARED_ADDRESS_RATE_LIMIT_KEY,
} from '@/server/rate-limit';

const TEST_SECRET = 'sanad-rate-limit-test-secret-0123456789abcdef';

describe('rateLimit', () => {
  const originalEnv: Record<string, string | undefined> = {};
  const trackedKeys = [
    'BETTER_AUTH_SECRET',
    'ALLOW_TEST_AI',
    'RELAX_AUTH_LIMITS',
    'CLIENT_IP_HEADER',
    'APP_URL',
    'DATA_DIR',
    'DATABASE_URL',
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
    process.env.CLIENT_IP_HEADER = 'x-real-ip';
    resetEnvForTests();
    const headers = new Headers({ 'x-real-ip': '9.9.9.9' });
    const db = await createTestDb();
    const now = new Date('2026-12-14T12:00:00.000Z');

    const config = getAuthRateLimitConfig();
    expect(config.signUpAddressLimit).toBe(AUTH_SIGN_UP_ADDRESS_LIMIT);
    expect(config.signInAddressLimit).toBe(AUTH_SIGN_IN_ADDRESS_LIMIT);
    expect(config.signInEmailLimit).toBe(AUTH_SIGN_IN_EMAIL_LIMIT);

    // 10 sign-ups allowed per address; 11th rejected.
    for (let i = 1; i <= 10; i += 1) {
      const res = await checkSignUpRateLimit({ db, now, headers });
      expect(res.allowed).toBe(true);
      expect(res.limit).toBe(10);
    }
    const eleventhSignUp = await checkSignUpRateLimit({ db, now, headers });
    expect(eleventhSignUp.allowed).toBe(false);
    expect(eleventhSignUp.limit).toBe(10);

    // 50 sign-ins allowed per address across distinct emails; 51st rejected.
    for (let i = 1; i <= 50; i += 1) {
      const res = await checkSignInRateLimit(`user-${i}@example.com`, {
        db,
        now,
        headers,
      });
      expect(res.allowed).toBe(true);
    }
    const fiftyFirstSignIn = await checkSignInRateLimit('user-51@example.com', {
      db,
      now,
      headers,
    });
    expect(fiftyFirstSignIn.allowed).toBe(false);
    expect(fiftyFirstSignIn.limit).toBe(50);

    // Somebody else is not affected.
    const other = new Headers({ 'x-real-ip': '8.8.8.8' });
    expect((await checkSignUpRateLimit({ db, now, headers: other })).allowed).toBe(true);
    expect(
      (await checkSignInRateLimit('other@example.com', { db, now, headers: other })).allowed,
    ).toBe(true);
  });

  it('allows 20 times more (200 and 1000) for the one count that everybody shares while addresses are unknown', async () => {
    const db = await createTestDb();
    const now = new Date('2026-12-14T12:00:00.000Z');
    // A header that nobody configured is not trusted, so it does not separate visitors.
    const headers = new Headers({ 'x-real-ip': '9.9.9.9' });

    const signUp = await checkSignUpRateLimit({ db, now, headers });
    expect(signUp.limit).toBe(200);
    const signIn = await checkSignInRateLimit('', { db, now });
    expect(signIn.limit).toBe(1000);
    expect(SHARED_ADDRESS_LIMIT_FACTOR).toBe(20);

    // Bring both counts up to their limit, then check the edge itself.
    await db.update(rateLimits).set({ count: 199 }).where(like(rateLimits.key, 'auth:signup:%'));
    await db.update(rateLimits).set({ count: 999 }).where(like(rateLimits.key, 'auth:signin:%'));
    expect((await checkSignUpRateLimit({ db, now })).allowed).toBe(true);
    expect((await checkSignUpRateLimit({ db, now, headers })).allowed).toBe(false);
    expect((await checkSignInRateLimit('', { db, now })).allowed).toBe(true);
    expect((await checkSignInRateLimit('', { db, now, headers })).allowed).toBe(false);
  });

  it('takes the last entry of a header list and shares one count when it is no address', () => {
    process.env.CLIENT_IP_HEADER = 'X-Forwarded-For';
    resetEnvForTests();
    const read = (value: string) => getClientAddress(new Headers({ 'x-forwarded-for': value }));

    expect(read('1.1.1.1, 9.9.9.9')).toBe('9.9.9.9');
    expect(read('9.9.9.9, unknown')).toBeNull();
    expect(getClientAddress(new Headers())).toBeNull();
    expect(getClientAddress()).toBeNull();
    expect(getClientAddressKey(new Headers({ 'x-forwarded-for': 'unknown' }))).toBe(
      SHARED_ADDRESS_RATE_LIMIT_KEY,
    );
    // The stored key never holds the address itself.
    expect(getClientAddressKey(new Headers({ 'x-forwarded-for': '9.9.9.9' }))).not.toContain(
      '9.9.9.9',
    );
  });

  it('refuses a CLIENT_IP_HEADER that is not a header name', () => {
    process.env.CLIENT_IP_HEADER = 'x real ip';
    resetEnvForTests();
    expect(() => getEnv()).toThrow(/CLIENT_IP_HEADER/);
  });

  it('enforceAddressRateLimit throws for the blocked visitor only', async () => {
    process.env.CLIENT_IP_HEADER = 'x-real-ip';
    resetEnvForTests();
    const db = await createTestDb();
    const now = new Date('2026-12-14T12:00:00.000Z');
    const from = (address: string) =>
      enforceAddressRateLimit('test', 1, 600, {
        db,
        now,
        headers: new Headers({ 'x-real-ip': address }),
      });

    expect((await from('9.9.9.9')).allowed).toBe(true);
    await expect(from('9.9.9.9')).rejects.toMatchObject({ code: 'rate_limited', status: 429 });
    expect((await from('8.8.8.8')).allowed).toBe(true);
  });

  it('the auth route counts sign-ups and sign-ins per visitor', async () => {
    process.env.CLIENT_IP_HEADER = 'x-real-ip';
    process.env.APP_URL = 'http://localhost:3000';
    // The route opens the app's own database. An empty folder keeps the counts of earlier runs out.
    const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sanad-rate-limit-'));
    process.env.DATA_DIR = dataDir;
    resetEnvForTests();
    await closeDb();
    resetAuthForTests();
    // A fixed clock keeps all requests in one window.
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-14T12:00:00.000Z') });
    try {
      const send = async (action: string, address: string) => {
        const response = await POST(
          new Request(`http://localhost:3000/api/auth/${action}/email`, {
            method: 'POST',
            headers: {
              'content-type': 'application/json',
              origin: 'http://localhost:3000',
              'x-real-ip': address,
            },
            // Refused as incomplete after it was counted, so no account is needed.
            body: JSON.stringify({ email: '' }),
          }),
        );
        return response.status;
      };

      for (const [action, limit] of [
        ['sign-up', AUTH_SIGN_UP_ADDRESS_LIMIT],
        ['sign-in', AUTH_SIGN_IN_ADDRESS_LIMIT],
      ] as const) {
        for (let i = 1; i <= limit; i += 1) {
          expect(await send(action, '9.9.9.9'), `${action} ${i}`).not.toBe(429);
        }
        expect(await send(action, '9.9.9.9'), action).toBe(429);
        expect(await send(action, '8.8.8.8'), action).not.toBe(429);
      }
    } finally {
      vi.useRealTimers();
      resetAuthForTests();
      await closeDb();
      fs.rmSync(dataDir, { recursive: true, force: true });
    }
  });

  it('counts an IPv6 network and an IPv4 address inside IPv6 as one visitor', () => {
    process.env.CLIENT_IP_HEADER = 'x-real-ip';
    resetEnvForTests();
    const key = (address: string) => getClientAddressKey(new Headers({ 'x-real-ip': address }));

    expect(key('2001:db8::1')).toBe(key('2001:0DB8:0:0:5::9'));
    expect(key('2001:db8::1')).not.toBe(key('2001:db8:0:1::1'));
    expect(key('::ffff:9.9.9.9')).toBe(key('9.9.9.9'));
    expect(key('::ffff:9.9.9.9')).not.toBe(key('::ffff:8.8.8.8'));
    // The same IPv4 address in its other spellings.
    for (const spelling of ['::ffff:909:909', '::FFFF:0909:0909', '0:0:0:0:0:ffff:9.9.9.9']) {
      expect(key(spelling), spelling).toBe(key('9.9.9.9'));
    }
    expect(key('::ffff:808:808')).toBe(key('8.8.8.8'));
    expect(key('::ffff:c0a8:1ff')).toBe(key('192.168.1.255'));
    // Only that exact prefix means IPv4.
    expect(key('2001:db8::ffff:909:909')).toBe(key('2001:db8::1'));
    expect(key('::1')).not.toBe(key('0.0.0.1'));
  });

  it('warns once, with a code only, on a live site that cannot tell its visitors apart', async () => {
    const db = await createTestDb();
    const written: string[] = [];
    const spy = vi.spyOn(console, 'warn').mockImplementation((line) => void written.push(String(line)));
    try {
      for (const [header, reason] of [
        [undefined, 'header_not_set'],
        ['x-real-ip', 'header_without_address'],
      ] as const) {
        written.length = 0;
        process.env.APP_URL = 'https://app.example.com';
        if (header) {
          process.env.CLIENT_IP_HEADER = header;
        }
        // A fresh copy of the module has not warned yet.
        vi.resetModules();
        const fresh = await import('@/server/rate-limit');
        await fresh.checkSignUpRateLimit({ db, headers: new Headers() });
        await fresh.checkSignUpRateLimit({ db, headers: new Headers() });
        const warnings = written
          .map((line) => JSON.parse(line) as Record<string, unknown>)
          .filter((line) => line.event === 'rate_limit.address_unknown');
        expect(warnings).toHaveLength(1);
        expect(warnings[0]).toMatchObject({ level: 'warn', reason });
      }
    } finally {
      spy.mockRestore();
    }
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
