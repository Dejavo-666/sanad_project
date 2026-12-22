import 'server-only';
import { eq, or } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  auditLog,
  organizationInvites,
  organizationMembers,
  organizations,
  usageCharges,
  user,
} from '@/db/schema';
import { registerUserData } from '@/modules/accounts/export-registry';
import { deleteRateLimitKeys } from '@/server/rate-limit';
import {
  getGroupInviteRateLimitKey,
  getGroupJoinRateLimitKey,
} from './invites';
import { getUsage } from './usage';

export async function exportPlansUserData(
  userId: string,
  dbOverride?: Db,
): Promise<unknown> {
  const db = dbOverride ?? (await getDb());
  const [usage, membershipRows, ownedRows, inviteRows, chargeRows] =
    await Promise.all([
      getUsage(userId, { db }),
      db
        .select({
          organizationId: organizations.id,
          organizationName: organizations.name,
          joinedAt: organizationMembers.joinedAt,
          agreedAt: organizationMembers.agreedAt,
          agreementVersion: organizationMembers.agreementVersion,
        })
        .from(organizationMembers)
        .innerJoin(
          organizations,
          eq(organizationMembers.organizationId, organizations.id),
        )
        .where(eq(organizationMembers.userId, userId)),
      db
        .select({ id: organizations.id, name: organizations.name })
        .from(organizations)
        .where(eq(organizations.ownerId, userId)),
      db
        .select({
          id: organizationInvites.id,
          organizationId: organizationInvites.organizationId,
          email: organizationInvites.emailNormalized,
          expiresAt: organizationInvites.expiresAt,
          usedAt: organizationInvites.usedAt,
          revokedAt: organizationInvites.revokedAt,
          createdAt: organizationInvites.createdAt,
        })
        .from(organizationInvites)
        .where(eq(organizationInvites.createdBy, userId)),
      db
        .select({
          metric: usageCharges.metric,
          period: usageCharges.period,
          amount: usageCharges.amount,
          status: usageCharges.status,
          jobId: usageCharges.jobId,
          createdAt: usageCharges.createdAt,
          refundedAt: usageCharges.refundedAt,
        })
        .from(usageCharges)
        .where(eq(usageCharges.userId, userId)),
    ]);

  return {
    usage,
    usageCharges: chargeRows.map((row) => ({
      metric: row.metric,
      period: row.period,
      amount: row.amount,
      status: row.status,
      jobId: row.jobId,
      createdAt: row.createdAt.toISOString(),
      refundedAt: row.refundedAt ? row.refundedAt.toISOString() : null,
    })),
    groupMembership:
      membershipRows.map((row) => ({
        organizationId: row.organizationId,
        organizationName: row.organizationName,
        joinedAt: row.joinedAt.toISOString(),
        agreedAt: row.agreedAt.toISOString(),
        agreementVersion: row.agreementVersion,
      }))[0] ?? null,
    ownedGroups: ownedRows,
    invites: inviteRows.map((row) => ({
      id: row.id,
      organizationId: row.organizationId,
      email: row.email,
      expiresAt: row.expiresAt.toISOString(),
      usedAt: row.usedAt ? row.usedAt.toISOString() : null,
      revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    })),
  };
}

async function deletePlansUserData(
  userId: string,
  dbOverride?: Db,
): Promise<void> {
  const db = dbOverride ?? (await getDb());
  const [row] = await db
    .select({ email: user.email })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  const normalizedEmail = row?.email.trim().toLowerCase() ?? '';
  if (normalizedEmail.length > 0) {
    await db
      .delete(organizationInvites)
      .where(
        or(
          eq(organizationInvites.emailNormalized, normalizedEmail),
          eq(organizationInvites.createdBy, userId),
        ),
      );
  }
  await db
    .delete(usageCharges)
    .where(eq(usageCharges.userId, userId));
  await db
    .delete(auditLog)
    .where(eq(auditLog.target, `user:${userId}`));
  await deleteRateLimitKeys(
    [getGroupInviteRateLimitKey(userId), getGroupJoinRateLimitKey(userId)],
    db,
  );
}

registerUserData({
  key: 'plans',
  export: (userId, db) => exportPlansUserData(userId, db),
  deleteFiles: (userId, db) => deletePlansUserData(userId, db),
});
