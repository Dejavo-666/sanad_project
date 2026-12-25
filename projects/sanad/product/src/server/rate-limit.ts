import 'server-only';
import crypto from 'node:crypto';
import { isIP } from 'node:net';
import { inArray, lt, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { rateLimits } from '@/db/schema';
import { getAuthSecret, getEnv } from '@/lib/env';
import { AppError } from '@/lib/errors';
import { logEvent } from '@/server/log';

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
  /** Request headers, to count per visitor address (see CLIENT_IP_HEADER). */
  headers?: Headers;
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
/** When visitors cannot be told apart they share one count, so it allows this many times more. */
export const SHARED_ADDRESS_LIMIT_FACTOR = 20;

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
let warnedAboutUnknownAddress = false;

/** The visitor's address, if CLIENT_IP_HEADER names a header we can trust. */
export function getClientAddress(headers?: Headers): string | null {
  const headerName = getEnv().CLIENT_IP_HEADER;
  if (!headerName || !headers) {
    return null;
  }
  // The proxy nearest to the app writes last; anything before it can be faked.
  const last = headers.get(headerName)?.split(',').at(-1)?.trim() ?? '';
  return isIP(last) === 0 ? null : last;
}

export function getClientAddressKey(headers?: Headers): string {
  const address = getClientAddress(headers);
  if (!address) {
    return SHARED_ADDRESS_RATE_LIMIT_KEY;
  }
  return hashRateLimitSubject(getAddressNetwork(address));
}

/**
 * One home or company usually has a whole IPv6 /64, so it counts as one visitor.
 * An IPv4 address inside IPv6 (::ffff:9.9.9.9, also written ::ffff:909:909)
 * counts as that IPv4 address.
 */
function getAddressNetwork(address: string): string {
  if (isIP(address) !== 6) {
    return address;
  }
  const [head = '', tail] = address.replace(/%.*$/, '').split('::');
  const groups = parseIpv6Groups(head);
  if (tail !== undefined) {
    const end = parseIpv6Groups(tail);
    while (groups.length + end.length < 8) {
      groups.push(0);
    }
    groups.push(...end);
  }
  const [high = 0, low = 0] = groups.slice(6);
  if (groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff) {
    return [high >> 8, high & 255, low >> 8, low & 255].join('.');
  }
  return groups
    .slice(0, 4)
    .map((group) => group.toString(16))
    .join(':');
}

/** The numbers in one half of an IPv6 address; an IPv4 ending makes two of them. */
function parseIpv6Groups(half: string): number[] {
  if (half === '') {
    return [];
  }
  return half.split(':').flatMap((group) => {
    if (!group.includes('.')) {
      return [Number.parseInt(group, 16)];
    }
    const [a = 0, b = 0, c = 0, d = 0] = group.split('.').map(Number);
    return [a * 256 + b, c * 256 + d];
  });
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

export function hashRateLimitSubject(value: string): string {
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
  return assertAllowed(await rateLimit(key, limit, windowSeconds, options));
}

function assertAllowed(result: RateLimitResult): RateLimitResult {
  if (!result.allowed) {
    throw new AppError('rate_limited', 429, {
      retryAfterSeconds: result.retryAfterSeconds,
    });
  }
  return result;
}

/**
 * Counts per visitor address; pass the request's headers in options. While the
 * address is unknown, all visitors share one count with a much higher limit, so
 * that one person's attempts do not lock everybody else out.
 */
export async function addressRateLimit(
  name: string,
  limit: number,
  windowSeconds: number,
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const addressKey = getClientAddressKey(options.headers);
  const env = getEnv();
  let allowed = limit;
  if (addressKey === SHARED_ADDRESS_RATE_LIMIT_KEY && !env.RELAX_AUTH_LIMITS) {
    allowed = limit * SHARED_ADDRESS_LIMIT_FACTOR;
    if (!warnedAboutUnknownAddress && env.APP_URL.startsWith('https://')) {
      warnedAboutUnknownAddress = true;
      logEvent('warn', 'rate_limit.address_unknown', {
        reason: env.CLIENT_IP_HEADER
          ? 'header_without_address'
          : 'header_not_set',
      });
    }
  }
  return rateLimit(`${name}:${addressKey}`, allowed, windowSeconds, options);
}

export async function enforceAddressRateLimit(
  name: string,
  limit: number,
  windowSeconds: number,
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  return assertAllowed(
    await addressRateLimit(name, limit, windowSeconds, options),
  );
}

export async function checkSignUpRateLimit(
  options: RateLimitOptions = {},
): Promise<RateLimitResult> {
  const limits = getAuthRateLimitConfig();
  return addressRateLimit(
    'auth:signup:addr',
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
  const addressLimit = await addressRateLimit(
    'auth:signin:addr',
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
