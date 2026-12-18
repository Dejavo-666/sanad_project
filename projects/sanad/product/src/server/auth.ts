import 'server-only';
import { cache } from 'react';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getLocale } from 'next-intl/server';
import { getDb, type Db } from '@/db/client';
import { userProfiles, type LocaleCode, type UserRole } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { AppError } from '@/lib/errors';
import type { UserProfile } from '@/modules/accounts/types';
import { getAuth } from './auth-instance';

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  locale: LocaleCode;
  profile: UserProfile;
};

export const ROLE_ORDER: Record<UserRole, number> = {
  user: 0,
  reviewer: 1,
  admin: 2,
};

export function hasRequiredRole(actual: UserRole, required: UserRole): boolean {
  return ROLE_ORDER[actual] >= ROLE_ORDER[required];
}

function toUserProfile(row: typeof userProfiles.$inferSelect): UserProfile {
  return {
    userId: row.userId,
    role: row.role,
    country: row.country,
    city: row.city,
    locale: row.locale,
    units: row.units,
    currency: row.currency,
    experience: row.experience,
    interests: Array.isArray(row.interests) ? row.interests : [],
    adultConfirmedAt: row.adultConfirmedAt,
    onboardedAt: row.onboardedAt,
    planId: row.planId,
    shareFixes: row.shareFixes,
  };
}

export async function ensureUserProfile(
  userId: string,
  dbOverride?: Db,
): Promise<UserProfile> {
  const db = dbOverride ?? (await getDb());

  const [existing] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);

  if (existing) {
    return toUserProfile(existing);
  }

  await db
    .insert(userProfiles)
    .values({ userId })
    .onConflictDoNothing({ target: userProfiles.userId });

  const [created] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);

  if (!created) {
    throw new AppError('internal', 500);
  }

  return toUserProfile(created);
}

export async function getSessionUserFromHeaders(
  requestHeaders: Headers,
  dbOverride?: Db,
): Promise<SessionUser | null> {
  const cookieHeader = requestHeaders.get('cookie');
  if (!cookieHeader || cookieHeader.trim().length === 0) {
    return null;
  }

  const auth = await getAuth();
  const sessionResult = await auth.api.getSession({
    headers: requestHeaders,
  });

  if (!sessionResult?.user) {
    return null;
  }

  const profile = await ensureUserProfile(sessionResult.user.id, dbOverride);

  return {
    id: sessionResult.user.id,
    email: sessionResult.user.email,
    name: sessionResult.user.name,
    role: profile.role,
    locale: profile.locale,
    profile,
  };
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const requestHeaders = await headers();
  return getSessionUserFromHeaders(requestHeaders);
});

export async function requireUser(): Promise<SessionUser> {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    throw new AppError('unauthorized', 401);
  }
  return sessionUser;
}

export async function requireRole(role: UserRole): Promise<SessionUser> {
  const sessionUser = await requireUser();
  if (!hasRequiredRole(sessionUser.role, role)) {
    throw new AppError('forbidden', 403);
  }
  return sessionUser;
}

export type RequirePageUserOptions = {
  allowUnonboarded?: boolean;
  locale?: LocaleCode;
};

async function resolvePageLocale(explicit?: LocaleCode): Promise<LocaleCode> {
  if (explicit) {
    return explicit;
  }

  try {
    const detected = await getLocale();
    if (hasLocale(routing.locales, detected)) {
      return detected;
    }
  } catch {
    // Fall back to default locale if called outside next-intl request context.
  }

  return routing.defaultLocale;
}

export async function requirePageUser(
  options: RequirePageUserOptions = {},
): Promise<SessionUser> {
  const locale = await resolvePageLocale(options.locale);
  const sessionUser = await getSessionUser();

  if (!sessionUser) {
    redirect(`/${locale}/sign-in`);
  }

  if (!options.allowUnonboarded && sessionUser.profile.onboardedAt === null) {
    redirect(`/${locale}/onboarding`);
  }

  return sessionUser;
}
