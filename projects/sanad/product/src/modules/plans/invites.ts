import 'server-only';
import crypto from 'node:crypto';
import { and, eq, gt, isNull, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  organizationInvites,
  organizationMembers,
  organizations,
  user,
} from '@/db/schema';
import { getEnv } from '@/lib/env';
import { AppError } from '@/lib/errors';
import { enforceRateLimit } from '@/server/rate-limit';
import { getOwnPlanId, resolveDefaultDb } from './entitlements';
import {
  GROUP_INVITE_LIMIT,
  GROUP_INVITE_TTL_DAYS,
  GROUP_INVITE_WINDOW_SECONDS,
  GROUP_JOIN_LIMIT,
  GROUP_JOIN_WINDOW_SECONDS,
  INVITE_CODE_ALPHABET,
  INVITE_CODE_LENGTH,
  findMemberOrganization,
  findOwnOrganization,
  lockGroupPlace,
  requireOwnOrganization,
  type GroupOptions,
} from './groups';
import { getPlanLimits } from './limits';
import { assertWithinTotal, limitReachedError } from './usage';

export type GroupInviteOptions = GroupOptions;

export type CreatedGroupInvite = {
  id: string;
  email: string;
  code: string;
  expiresAt: string;
  organizationId: string;
};

export type GroupInvitePreview = {
  organizationName: string;
  organizationId: string;
  expiresAt: string;
};

function normalizeOptions(value?: GroupInviteOptions | Db | null): GroupOptions {
  if (!value) return {};
  if (
    'select' in value &&
    typeof (value as { select?: unknown }).select === 'function'
  ) {
    return { db: value as Db };
  }
  return value as GroupOptions;
}

export function normalizeEmail(raw: string): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function hashKeyPart(value: string): string {
  const secret = getEnv().BETTER_AUTH_SECRET ?? 'sanad-plans-rate-limit';
  return crypto.createHmac('sha256', secret).update(value, 'utf8').digest('hex');
}

export function getGroupInviteRateLimitKey(ownerId: string): string {
  return `plans:group-invite:${hashKeyPart(ownerId)}`;
}

export function getGroupJoinRateLimitKey(userId: string): string {
  return `plans:group-join:${hashKeyPart(userId)}`;
}

export function normalizeInviteCode(raw: string): string {
  return typeof raw === 'string'
    ? raw.trim().toUpperCase().replace(/[\s-]+/g, '')
    : '';
}

export function hashInviteCode(code: string): string {
  return crypto
    .createHash('sha256')
    .update(normalizeInviteCode(code), 'utf8')
    .digest('hex');
}

export function generateInviteCode(): string {
  let code = '';
  for (let i = 0; i < INVITE_CODE_LENGTH; i += 1) {
    code += INVITE_CODE_ALPHABET[crypto.randomInt(0, INVITE_CODE_ALPHABET.length)];
  }
  return code;
}

function validEmail(email: string): boolean {
  return email.length >= 3 && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function createGroupInvite(
  ownerId: string,
  rawEmail: string,
  optionsInput?: GroupInviteOptions | Db | null,
): Promise<CreatedGroupInvite> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const now = options.now ?? new Date();
  const email = normalizeEmail(rawEmail);
  if (!validEmail(email)) {
    throw new AppError('bad_request', 400, { detail: 'invalid_email' });
  }

  const org = await requireOwnOrganization(ownerId, db);
  const planId = await getOwnPlanId(ownerId, db);
  const plan = getPlanLimits(planId);
  if (plan.members <= 0) {
    throw new AppError('forbidden', 403, { detail: 'group_not_in_plan' });
  }

  await enforceRateLimit(
    getGroupInviteRateLimitKey(ownerId),
    GROUP_INVITE_LIMIT,
    GROUP_INVITE_WINDOW_SECONDS,
    { db, now },
  );

  const expiresAt = new Date(
    now.getTime() + GROUP_INVITE_TTL_DAYS * 24 * 60 * 60 * 1000,
  );

  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await assertWithinTotal(txDb, ownerId, 'members', 1, { now });
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const code = generateInviteCode();
      const id = crypto.randomUUID();
      const [inserted] = await txDb
        .insert(organizationInvites)
        .values({
          id,
          organizationId: org.id,
          emailNormalized: email,
          codeHash: hashInviteCode(code),
          createdBy: ownerId,
          expiresAt,
          usedAt: null,
          revokedAt: null,
          createdAt: now,
        })
        .onConflictDoNothing()
        .returning({ id: organizationInvites.id });
      if (inserted) {
        return {
          id: inserted.id,
          email,
          code,
          expiresAt: expiresAt.toISOString(),
          organizationId: org.id,
        };
      }
    }
    throw new AppError('internal', 500, { detail: 'invite_code_collision' });
  });
}

async function loadValidInvite(
  userId: string,
  rawCode: string,
  db: Db,
  now: Date,
): Promise<{
  invite: typeof organizationInvites.$inferSelect;
  organization: typeof organizations.$inferSelect;
}> {
  const code = normalizeInviteCode(rawCode);
  if (code.length !== INVITE_CODE_LENGTH) {
    throw new AppError('bad_request', 400, { detail: 'invite_invalid' });
  }
  const [inviteRow] = await db
    .select({
      invite: organizationInvites,
      organization: organizations,
    })
    .from(organizationInvites)
    .innerJoin(
      organizations,
      eq(organizationInvites.organizationId, organizations.id),
    )
    .where(eq(organizationInvites.codeHash, hashInviteCode(code)))
    .limit(1);
  const [userRow] = await db
    .select({ email: user.email })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  const userEmail = normalizeEmail(userRow?.email ?? '');
  if (
    !inviteRow ||
    !inviteRow.invite ||
    inviteRow.invite.usedAt !== null ||
    inviteRow.invite.revokedAt !== null ||
    inviteRow.invite.expiresAt.getTime() <= now.getTime() ||
    !userEmail ||
    inviteRow.invite.emailNormalized !== userEmail
  ) {
    throw new AppError('bad_request', 400, { detail: 'invite_invalid' });
  }
  const ownerPlanId = await getOwnPlanId(inviteRow.organization.ownerId, db);
  const ownerPlan = getPlanLimits(ownerPlanId);
  if (ownerPlan.members <= 0) {
    throw new AppError('bad_request', 400, { detail: 'invite_invalid' });
  }
  return { invite: inviteRow.invite, organization: inviteRow.organization };
}

async function assertCanJoin(userId: string, rawCode: string, db: Db, now: Date) {
  const resolved = await loadValidInvite(userId, rawCode, db, now);
  await assertInNoGroup(userId, db);
  return resolved;
}

async function assertInNoGroup(userId: string, db: Db): Promise<void> {
  const owned = await findOwnOrganization(userId, db);
  if (owned) {
    throw new AppError('conflict', 409, { detail: 'owner_cannot_join' });
  }
  const existing = await findMemberOrganization(userId, db);
  if (existing) {
    throw new AppError('conflict', 409, { detail: 'already_in_group' });
  }
}

export async function previewGroupInvite(
  userId: string,
  rawCode: string,
  optionsInput?: GroupInviteOptions | Db | null,
): Promise<GroupInvitePreview> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const now = options.now ?? new Date();
  await enforceRateLimit(
    getGroupJoinRateLimitKey(userId),
    GROUP_JOIN_LIMIT,
    GROUP_JOIN_WINDOW_SECONDS,
    { db, now },
  );
  const resolved = await assertCanJoin(userId, rawCode, db, now);
  return {
    organizationName: resolved.organization.name,
    organizationId: resolved.organization.id,
    expiresAt: resolved.invite.expiresAt.toISOString(),
  };
}

export const checkGroupInviteCode = previewGroupInvite;

export async function joinGroupWithCode(
  userId: string,
  rawCode: string,
  input: { agreed: boolean },
  optionsInput?: GroupInviteOptions | Db | null,
): Promise<{ joined: true; organizationId: string; organizationName: string }> {
  if (input?.agreed !== true) {
    throw new AppError('bad_request', 400, { detail: 'agreement_required' });
  }
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const now = options.now ?? new Date();
  await enforceRateLimit(
    getGroupJoinRateLimitKey(userId),
    GROUP_JOIN_LIMIT,
    GROUP_JOIN_WINDOW_SECONDS,
    { db, now },
  );
  const resolved = await assertCanJoin(userId, rawCode, db, now);
  const ownerId = resolved.organization.ownerId;

  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await lockGroupPlace(txDb, userId);
    await assertInNoGroup(userId, txDb);
    const lockKey = `plan-total:members:${ownerId}`;
    await txDb.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${lockKey}, 0))`,
    );
    const ownerPlanId = await getOwnPlanId(ownerId, txDb);
    const ownerPlan = getPlanLimits(ownerPlanId);
    if (ownerPlan.members <= 0) {
      throw new AppError('bad_request', 400, { detail: 'invite_invalid' });
    }
    const [memberCountRow] = await txDb
      .select({ count: sql<number>`count(*)::int` })
      .from(organizationMembers)
      .where(eq(organizationMembers.organizationId, resolved.organization.id));
    const memberCount = Number(memberCountRow?.count ?? 0);
    if (memberCount >= ownerPlan.members) {
      throw limitReachedError('members', ownerPlan.members, memberCount, null);
    }
    const [claimed] = await txDb
      .update(organizationInvites)
      .set({ usedAt: now })
      .where(
        and(
          eq(organizationInvites.id, resolved.invite.id),
          isNull(organizationInvites.usedAt),
          isNull(organizationInvites.revokedAt),
          gt(organizationInvites.expiresAt, now),
          eq(organizationInvites.emailNormalized, resolved.invite.emailNormalized),
        ),
      )
      .returning({ id: organizationInvites.id });
    if (!claimed) {
      throw new AppError('bad_request', 400, { detail: 'invite_invalid' });
    }
    const [inserted] = await txDb
      .insert(organizationMembers)
      .values({
        organizationId: resolved.organization.id,
        userId,
        agreedAt: now,
        agreementVersion: 1,
        joinedAt: now,
      })
      .onConflictDoNothing()
      .returning({ userId: organizationMembers.userId });
    if (!inserted) {
      throw new AppError('conflict', 409, { detail: 'already_in_group' });
    }
    return {
      joined: true,
      organizationId: resolved.organization.id,
      organizationName: resolved.organization.name,
    };
  });
}
