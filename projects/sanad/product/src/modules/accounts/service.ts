import 'server-only';
import crypto from 'node:crypto';
import { and, asc, eq, inArray, isNull, or, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  account,
  auditLog,
  categories,
  rateLimits,
  user,
  userProfiles,
  verification,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import { createAuthInstance, getAuth } from '@/server/auth-instance';
import { ensureUserProfile } from '@/server/auth';
import {
  getAccountDeleteRateLimitKey,
  getSignInEmailRateLimitKey,
} from '@/server/rate-limit';
import { runDeleteUserFiles } from './export-registry';
import {
  isValidCountryCode,
  isValidCurrencyCode,
  isValidDeleteConfirmation,
  type AccountProfileView,
  type CategoryInterestOption,
  type DeleteAccountInput,
  type ProfileUpdateInput,
} from './types';

export async function getTopCategories(
  dbOverride?: Db,
): Promise<CategoryInterestOption[]> {
  const db = dbOverride ?? (await getDb());
  const rows = await db
    .select({
      slug: categories.slug,
      icon: categories.icon,
      name: categories.name,
      description: categories.description,
    })
    .from(categories)
    .where(and(isNull(categories.parentSlug), eq(categories.active, true)))
    .orderBy(asc(categories.sort), asc(categories.slug));

  return rows;
}

export async function getProfileView(
  userId: string,
  dbOverride?: Db,
): Promise<AccountProfileView> {
  const db = dbOverride ?? (await getDb());

  const [userRow] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
    })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!userRow) {
    throw new AppError('not_found', 404);
  }

  const profile = await ensureUserProfile(userId, db);

  return {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    role: profile.role,
    country: profile.country,
    city: profile.city,
    locale: profile.locale,
    units: profile.units,
    currency: profile.currency,
    experience: profile.experience,
    interests: profile.interests,
    adultConfirmedAt: profile.adultConfirmedAt
      ? profile.adultConfirmedAt.toISOString()
      : null,
    onboardedAt: profile.onboardedAt ? profile.onboardedAt.toISOString() : null,
    planId: profile.planId,
    shareFixes: profile.shareFixes !== false,
  };
}

export async function updateProfile(
  userId: string,
  input: ProfileUpdateInput,
  dbOverride?: Db,
): Promise<AccountProfileView> {
  const db = dbOverride ?? (await getDb());
  const existingProfile = await ensureUserProfile(userId, db);

  if (
    input.country !== undefined &&
    input.country !== null &&
    !isValidCountryCode(input.country)
  ) {
    throw new AppError('bad_request', 400, {
      fields: [{ path: 'country', message: 'Invalid country code' }],
    });
  }

  if (input.currency !== undefined && !isValidCurrencyCode(input.currency)) {
    throw new AppError('bad_request', 400, {
      fields: [{ path: 'currency', message: 'Invalid currency code' }],
    });
  }

  if (input.interests !== undefined && input.interests.length > 0) {
    const validTopCategories = await getTopCategories(db);
    const validSlugs = new Set(validTopCategories.map((c) => c.slug));
    const invalidSlug = input.interests.find((slug) => !validSlugs.has(slug));
    if (invalidSlug) {
      throw new AppError('bad_request', 400, {
        fields: [
          { path: 'interests', message: `Unknown category: ${invalidSlug}` },
        ],
      });
    }
  }

  const nextCountry =
    input.country !== undefined ? input.country : existingProfile.country;

  if (input.completeOnboarding && !nextCountry) {
    throw new AppError('bad_request', 400, {
      fields: [{ path: 'country', message: 'Country is required' }],
    });
  }

  const now = new Date();

  await db.transaction(async (tx) => {
    if (input.name !== undefined) {
      await tx
        .update(user)
        .set({ name: input.name, updatedAt: now })
        .where(eq(user.id, userId));
    }

    const profileUpdates: Partial<typeof userProfiles.$inferInsert> = {
      updatedAt: now,
    };

    if (input.country !== undefined) {
      profileUpdates.country = input.country;
    }
    if (input.city !== undefined) {
      profileUpdates.city = input.city;
    }
    if (input.locale !== undefined) {
      profileUpdates.locale = input.locale;
    }
    if (input.units !== undefined) {
      profileUpdates.units = input.units;
    }
    if (input.currency !== undefined) {
      profileUpdates.currency = input.currency;
    }
    if (input.experience !== undefined) {
      profileUpdates.experience = input.experience;
    }
    if (input.interests !== undefined) {
      profileUpdates.interests = input.interests;
    }
    if (input.shareFixes !== undefined) {
      profileUpdates.shareFixes = input.shareFixes;
    } else if (input.share_fixes !== undefined) {
      profileUpdates.shareFixes = input.share_fixes;
    }
    if (input.completeOnboarding && existingProfile.onboardedAt === null) {
      profileUpdates.onboardedAt = now;
    }

    await tx
      .update(userProfiles)
      .set(profileUpdates)
      .where(eq(userProfiles.userId, userId));
  });

  return getProfileView(userId, db);
}

export async function exportAccountData(userId: string, dbOverride?: Db) {
  const db = dbOverride ?? (await getDb());

  const [userRow] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!userRow) {
    return null;
  }

  const [profileRow] = await db
    .select({
      role: userProfiles.role,
      country: userProfiles.country,
      city: userProfiles.city,
      locale: userProfiles.locale,
      units: userProfiles.units,
      currency: userProfiles.currency,
      experience: userProfiles.experience,
      interests: userProfiles.interests,
      adultConfirmedAt: userProfiles.adultConfirmedAt,
      onboardedAt: userProfiles.onboardedAt,
      planId: userProfiles.planId,
      shareFixes: userProfiles.shareFixes,
      createdAt: userProfiles.createdAt,
      updatedAt: userProfiles.updatedAt,
    })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);

  return {
    account: {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      emailVerified: userRow.emailVerified,
      createdAt: userRow.createdAt.toISOString(),
      updatedAt: userRow.updatedAt.toISOString(),
    },
    profile: profileRow
      ? {
          role: profileRow.role,
          country: profileRow.country,
          city: profileRow.city,
          locale: profileRow.locale,
          units: profileRow.units,
          currency: profileRow.currency,
          experience: profileRow.experience,
          interests: Array.isArray(profileRow.interests)
            ? profileRow.interests
            : [],
          adultConfirmedAt: profileRow.adultConfirmedAt
            ? profileRow.adultConfirmedAt.toISOString()
            : null,
          onboardedAt: profileRow.onboardedAt
            ? profileRow.onboardedAt.toISOString()
            : null,
          planId: profileRow.planId,
          shareFixes: profileRow.shareFixes,
          createdAt: profileRow.createdAt.toISOString(),
          updatedAt: profileRow.updatedAt.toISOString(),
        }
      : null,
  };
}

export async function verifyUserPassword(
  userId: string,
  password: string,
  dbOverride?: Db,
): Promise<boolean> {
  const db = dbOverride ?? (await getDb());

  const [credAccount] = await db
    .select({ password: account.password })
    .from(account)
    .where(
      and(eq(account.userId, userId), eq(account.providerId, 'credential')),
    )
    .limit(1);

  if (!credAccount?.password) {
    return false;
  }

  const auth = dbOverride ? createAuthInstance(dbOverride) : await getAuth();
  const ctx = await auth.$context;
  return ctx.password.verify({ hash: credAccount.password, password });
}

export async function deleteAccount(
  userId: string,
  input: DeleteAccountInput,
  dbOverride?: Db,
): Promise<{ anonymousAuditTarget: string }> {
  if (!isValidDeleteConfirmation(input.confirmation)) {
    throw new AppError('bad_request', 400, {
      fields: [{ path: 'confirmation', message: 'Invalid confirmation word' }],
    });
  }

  const db = dbOverride ?? (await getDb());
  const passwordValid = await verifyUserPassword(userId, input.password, db);
  if (!passwordValid) {
    throw new AppError('forbidden', 403, {
      field: 'password',
      reason: 'invalid_password',
    });
  }

  const [userRow] = await db
    .select({ email: user.email })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!userRow) {
    throw new AppError('not_found', 404);
  }

  await runDeleteUserFiles(userId, db);

  const normalizedEmail = userRow.email.trim().toLowerCase();
  const rateLimitKeysToDelete = [
    getSignInEmailRateLimitKey(normalizedEmail),
    getAccountDeleteRateLimitKey(userId),
  ];
  const anonymousAuditTarget = crypto.randomUUID();

  await db.transaction(async (tx) => {
    await tx
      .delete(rateLimits)
      .where(inArray(rateLimits.key, rateLimitKeysToDelete));

    await tx
      .delete(auditLog)
      .where(or(eq(auditLog.actorId, userId), eq(auditLog.target, userId)));

    await tx
      .delete(verification)
      .where(
        or(
          eq(verification.identifier, userId),
          sql`lower(${verification.identifier}) = ${normalizedEmail}`,
        ),
      );

    await tx.delete(user).where(eq(user.id, userId));
  });

  await audit(
    {
      actorId: null,
      action: 'account.deleted',
      target: anonymousAuditTarget,
      data: {},
    },
    db,
  );

  return { anonymousAuditTarget };
}
