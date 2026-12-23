import 'server-only';
import crypto from 'node:crypto';
import { inArray, lt, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { rateLimits } from '@/db/schema';
import { getAuthSecret, getEnv } from '@/lib/env';
import { AppError } from '@/lib/errors';

export type RateLimitResult = {
  allowed: boolean;
  count: number;
  limit: number;
  remaining: number;
  resetAt: Date;
  retryAfterSeconds: number;
};

export type RateLimitOptions = {
  db?: Db;
  now?: Date;
};

export type AuthRateLimitConfig = {
  signUpAddressLimit: number;
  signUpWindowSeconds: number;
  signInAddressLimit: number;
  signInEmailLimit: number;
  signInWindowSeconds: number;
};

export const SHARED_ADDRESS_RATE_LIMIT_KEY = 'shared';

export const AUTH_SIGN_IN_EMAIL_LIMIT = 10;
export const AUTH_SIGN_IN_ADDRESS_LIMIT = 50;
export const AUTH_SIGN_IN_WINDOW_SECONDS = 10 * 60;

export const AUTH_SIGN_UP_ADDRESS_LIMIT = 10;
export const AUTH_SIGN_UP_WINDOW_SECONDS = 60 * 60;

export const RELAXED_AUTH_ADDRESS_LIMIT = 1000;

export const ACCOUNT_DELETE_USER_LIMIT = 10;
export const ACCOUNT_DELETE_WINDOW_SECONDS = 10 * 60;

const STALE_WINDOW_MS = 24 * 60 * 60 * 1000;
const PRUNE_INTERVAL_MS = 10 * 60 * 1000;

let lastPruneAtMs = 0;

export function getClientAddressKey(): string {
  // Without a trusted proxy header configured in this release, all requests share one address key.
  return SHARED_ADDRESS_RATE_LIMIT_KEY;
}

export function getAuthRateLimitConfig(): AuthRateLimitConfig {
  const relaxed = getEnv().RELAX_AUTH_LIMITS;
  return {
    signUpAddressLimit: relaxed
      ? RELAXED_AUTH_ADDRESS_LIMIT
      : AUTH_SIGN_UP_ADDRESS_LIMIT,
    signUpWindowSeconds: AUTH_SIGN_UP_WINDOW_SECONDS,
    signInAddressLimit: relaxed
      ? RELAXED_AUTH_ADDRESS_LIMIT
      : AUTH_SIGN_IN_ADDRESS_LIMIT,
    signInEmailLimit: AUTH_SIGN_IN_EMAIL_LIMIT,
    signInWindowSeconds: AUTH_SIGN_IN_WINDOW_SECONDS,
  };
}

function hashRateLimitSubject(value: string): string {
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(value, 'utf8')
    .digest('hex');
}

export function getSignInEmailRateLimitKey(email: string): string {
  const normalized = email.trim().toLowerCase();
  return `auth:signin:email:${hashRateLimitSubject(normalized)}`;
}

export function getAccountDeleteRateLimitKey(userId: string): string {
  return `account:delete:${hashRateLimitSubject(userId)}`;
}

export function getUserRateLimitKey(scope: string, userId: string): string {
  const digest = crypto
    .createHash('sha256')
    .update(`${scope}:${userId}`, 'utf8')
    .digest('hex');
  return `${scope}:${digest}`;
}

export const REPORT_RATE_LIMIT = 30;
export const REPORT_RATE_WINDOW_SECONDS = 60 * 60;

export function getReportRateLimitKey(userId: string): string {
  return getUserRateLimitKey('reports', userId);
}

export async function enforceReportRateLimit(
  userId: string,
  options: RateLimitOptions = {},
): Promise<void> {
  await enforceRateLimit(
    getReportRateLimitKey(userId),
    REPORT_RATE_LIMIT,
    REPORT_RATE_WINDOW_SECONDS,
    options,
  );
}

export async function pruneExpiredRateLimits(
  cutoff: Date,
  dbOverride?: Db,
): Promise<void> {
  const db = dbOverride ?? (await getDb());
  await db.delete(rateLimits).where(lt(rateLimits.windowStart, cutoff));
}

export async function deleteRateLimitKeys(
  keys: readonly string[],
  dbOverride?: Db,
): Promise<void> {
  if (keys.length === 0) {
    return;
  }
  const db = dbOverride ?? (await getDb());
  await db.delete(rateLimits).where(inArray(rateLimits.key, [...keys]));
}

export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  if (limit <= 0 || windowSeconds <= 0) {
    throw new Error('rateLimit requires positive limit and windowSeconds.');
  }

  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const windowMs = windowSeconds * 1000;
  const windowStartMs = Math.floor(now.getTime() / windowMs) * windowMs;
  const windowStart = new Date(windowStartMs);
  const resetAt = new Date(windowStartMs + windowMs);

  const wallNowMs = Date.now();
  if (wallNowMs - lastPruneAtMs >= PRUNE_INTERVAL_MS) {
    lastPruneAtMs = wallNowMs;
    const cutoff = new Date(windowStartMs - STALE_WINDOW_MS);
    await db.delete(rateLimits).where(lt(rateLimits.windowStart, cutoff));
  }

  const [row] = await db
    .insert(rateLimits)
    .values({
      key,
      windowStart,
      count: 1,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [rateLimits.key, rateLimits.windowStart],
      set: {
        count: sql`${rateLimits.count} + 1`,
        updatedAt: now,
      },
    })
    .returning({ count: rateLimits.count });

  const count = row?.count ?? 1;
  const allowed = count <= limit;
  const remaining = Math.max(0, limit - count);
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((resetAt.getTime() - now.getTime()) / 1000),
  );

  return {
    allowed,
    count,
    limit,
    remaining,
    resetAt,
    retryAfterSeconds,
  };
}

export async function enforceRateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const result = await rateLimit(key, limit, windowSeconds, options);
  if (!result.allowed) {
    throw new AppError('rate_limited', 429, {
      retryAfterSeconds: result.retryAfterSeconds,
    });
  }
  return result;
}

export async function checkSignUpRateLimit(
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const limits = getAuthRateLimitConfig();
  return rateLimit(
    `auth:signup:addr:${getClientAddressKey()}`,
    limits.signUpAddressLimit,
    limits.signUpWindowSeconds,
    options,
  );
}

export async function checkSignInRateLimit(
  email: string,
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const limits = getAuthRateLimitConfig();
  const addressLimit = await rateLimit(
    `auth:signin:addr:${getClientAddressKey()}`,
    limits.signInAddressLimit,
    limits.signInWindowSeconds,
    options,
  );
  if (!addressLimit.allowed) {
    return addressLimit;
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length === 0) {
    return addressLimit;
  }

  return rateLimit(
    getSignInEmailRateLimitKey(normalizedEmail),
    limits.signInEmailLimit,
    limits.signInWindowSeconds,
    options,
  );
}
