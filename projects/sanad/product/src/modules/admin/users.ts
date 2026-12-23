import 'server-only';
import crypto from 'node:crypto';
import { count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  communityProfiles,
  moderationNotices,
  user,
  userProfiles,
  type UserRole,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import { PLAN_IDS, type PlanId } from '@/modules/plans/types';
import { pauseUserSharing, resumeUserSharing } from '@/modules/moderation/sharing';

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  planId: string;
  joinedAt: string;
  sharingPausedUntil: string | null;
  projectCount: number;
  conversationCount: number;
};

export type AdminUsersPage = {
  items: AdminUserRow[];
  total: number;
  page: number;
  pageSize: number;
  query: string;
};

export type AdminServiceOptions = { db?: Db; now?: Date };

async function resolveAdmin(
  actorId: string,
  db: Db,
): Promise<{ id: string; role: UserRole }> {
  const [actor] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, actorId))
    .limit(1);
  if (!actor || actor.role !== 'admin') {
    throw new AppError('forbidden', 403, { detail: 'admin_required' });
  }
  return { id: actorId, role: 'admin' };
}

export async function listAdminUsers(
  input: { query?: string; page?: number; pageSize?: number } = {},
  options: AdminServiceOptions = {},
): Promise<AdminUsersPage> {
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const query = (input.query ?? '').trim().slice(0, 200);
  const pageSize = Math.max(1, Math.min(100, input.pageSize ?? 20));
  const page = Math.max(1, Math.floor(input.page ?? 1));
  const pattern = `%${query.replace(/[\\%_]/g, (char) => `\\${char}`)}%`;
  const where = query
    ? or(ilike(user.name, pattern), ilike(user.email, pattern))
    : undefined;
  const [totalRow] = await db
    .select({ total: count() })
    .from(user)
    .where(where);
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      joinedAt: user.createdAt,
      role: sql<UserRole>`coalesce(${userProfiles.role}, 'user')`,
      planId: sql<string>`coalesce(${userProfiles.planId}, 'free')`,
      sharingPausedUntil: communityProfiles.sharingSuspendedUntil,
      projectCount: sql<number>`(select count(*)::int from projects p where p.user_id = ${user.id})`,
      conversationCount: sql<number>`(select count(*)::int from conversations c where c.user_id = ${user.id})`,
    })
    .from(user)
    .leftJoin(userProfiles, eq(userProfiles.userId, user.id))
    .leftJoin(communityProfiles, eq(communityProfiles.userId, user.id))
    .where(where)
    .orderBy(desc(user.createdAt), desc(user.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  return {
    items: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      planId: row.planId,
      joinedAt: row.joinedAt.toISOString(),
      // A pause that is over is no pause.
      sharingPausedUntil:
        row.sharingPausedUntil && row.sharingPausedUntil.getTime() > now.getTime()
          ? row.sharingPausedUntil.toISOString()
          : null,
      projectCount: Number(row.projectCount ?? 0),
      conversationCount: Number(row.conversationCount ?? 0),
    })),
    total: Number(totalRow?.total ?? 0),
    page,
    pageSize,
    query,
  };
}

export async function setUserRole(
  actorId: string,
  targetUserId: string,
  role: UserRole,
  options: AdminServiceOptions = {},
): Promise<{ id: string; role: UserRole; previousRole: UserRole }> {
  if (role !== 'user' && role !== 'reviewer' && role !== 'admin') {
    throw new AppError('bad_request', 400, { detail: 'invalid_role' });
  }
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  await resolveAdmin(actorId, db);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await txDb.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended('admin-roles', 0))`,
    );
    const [targetUser] = await txDb
      .select({ id: user.id })
      .from(user)
      .where(eq(user.id, targetUserId))
      .limit(1);
    if (!targetUser) throw new AppError('not_found', 404);
    const [targetProfile] = await txDb
      .select({ role: userProfiles.role })
      .from(userProfiles)
      .where(eq(userProfiles.userId, targetUserId))
      .limit(1);
    const previousRole: UserRole = targetProfile?.role ?? 'user';
    if (previousRole === 'admin' && role !== 'admin') {
      const [admins] = await txDb
        .select({ count: count() })
        .from(userProfiles)
        .where(eq(userProfiles.role, 'admin'));
      if (Number(admins?.count ?? 0) <= 1) {
        throw new AppError('conflict', 409, { detail: 'last_admin' });
      }
    }
    if (previousRole !== role) {
      await txDb
        .insert(userProfiles)
        .values({ userId: targetUserId, role, updatedAt: now, createdAt: now })
        .onConflictDoUpdate({
          target: userProfiles.userId,
          set: { role, updatedAt: now },
        });
      await audit(
        {
          actorId,
          action: 'admin.user_role',
          target: `user:${targetUserId}`,
          data: { oldRole: previousRole, newRole: role },
        },
        txDb,
      );
    }
    return { id: targetUserId, role, previousRole };
  });
}

export async function setUserPlan(
  actorId: string,
  targetUserId: string,
  planId: PlanId,
  options: AdminServiceOptions = {},
): Promise<{ id: string; planId: PlanId; previousPlanId: string }> {
  if (!(PLAN_IDS as readonly string[]).includes(planId)) {
    throw new AppError('bad_request', 400, { detail: 'invalid_plan' });
  }
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  await resolveAdmin(actorId, db);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const [targetUser] = await txDb
      .select({ id: user.id })
      .from(user)
      .where(eq(user.id, targetUserId))
      .limit(1);
    if (!targetUser) throw new AppError('not_found', 404);
    const [profile] = await txDb
      .select({ planId: userProfiles.planId })
      .from(userProfiles)
      .where(eq(userProfiles.userId, targetUserId))
      .limit(1);
    const previousPlanId = profile?.planId ?? 'free';
    await txDb
      .insert(userProfiles)
      .values({ userId: targetUserId, planId, updatedAt: now, createdAt: now })
      .onConflictDoUpdate({
        target: userProfiles.userId,
        set: { planId, updatedAt: now },
      });
    await audit(
      {
        actorId,
        action: 'admin.user_plan',
        target: `user:${targetUserId}`,
        data: { oldPlanId: previousPlanId, newPlanId: planId },
      },
      txDb,
    );
    return { id: targetUserId, planId, previousPlanId };
  });
}

export async function pauseSharingByAdmin(
  actorId: string,
  targetUserId: string,
  days: number,
  reason: string,
  options: AdminServiceOptions = {},
): Promise<{ id: string; until: string; days: number }> {
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  await resolveAdmin(actorId, db);
  const trimmed = (reason ?? '').trim();
  if (trimmed.length < 3 || trimmed.length > 500) {
    throw new AppError('bad_request', 400, { detail: 'reason_required' });
  }
  const [targetUser] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.id, targetUserId))
    .limit(1);
  if (!targetUser) throw new AppError('not_found', 404);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const [before] = await txDb
      .select({ sharingSuspendedUntil: communityProfiles.sharingSuspendedUntil })
      .from(communityProfiles)
      .where(eq(communityProfiles.userId, targetUserId))
      .limit(1);
    const until = await pauseUserSharing(txDb, actorId, targetUserId, days, { now });
    // The person is told why, in the same place as a reviewer's decision.
    await txDb.insert(moderationNotices).values({
      id: crypto.randomUUID(),
      userId: targetUserId,
      kind: 'suspension',
      reason: trimmed,
      until,
      target: null,
      createdAt: now,
      seenAt: null,
    });
    await audit(
      {
        actorId,
        action: 'admin.user_sharing_paused',
        target: `user:${targetUserId}`,
        data: {
          days,
          reason: trimmed,
          oldUntil: before?.sharingSuspendedUntil
            ? before.sharingSuspendedUntil.toISOString()
            : null,
          newUntil: until.toISOString(),
        },
      },
      txDb,
    );
    return { id: targetUserId, until: until.toISOString(), days };
  });
}

export async function resumeSharingByAdmin(
  actorId: string,
  targetUserId: string,
  options: AdminServiceOptions = {},
): Promise<{ id: string }> {
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  await resolveAdmin(actorId, db);
  const [targetUser] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.id, targetUserId))
    .limit(1);
  if (!targetUser) throw new AppError('not_found', 404);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await resumeUserSharing(txDb, targetUserId, { now });
    await audit(
      {
        actorId,
        action: 'admin.user_sharing_resumed',
        target: `user:${targetUserId}`,
        data: { newUntil: null },
      },
      txDb,
    );
    return { id: targetUserId };
  });
}

export async function adminUserExists(userId: string, db: Db): Promise<boolean> {
  const [row] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  return Boolean(row);
}
