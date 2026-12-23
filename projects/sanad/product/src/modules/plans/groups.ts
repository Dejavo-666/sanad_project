import 'server-only';
import crypto from 'node:crypto';
import { and, asc, eq, gt, isNull, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  communityProfiles,
  organizationInvites,
  organizationMembers,
  organizations,
  user,
  type LocalizedText,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { getSkillProfile } from '@/modules/skills/service';
import { getOwnPlanId, resolveDefaultDb, getEntitlements } from './entitlements';
import { getPlanLimits } from './limits';
import type { Entitlements } from './types';

export const GROUP_AGREEMENT_VERSION = 1;
export const GROUP_NAME_MAX = 80;
export const GROUP_INVITE_LIMIT = 20;
export const GROUP_INVITE_WINDOW_SECONDS = 24 * 60 * 60;
export const GROUP_JOIN_LIMIT = 10;
export const GROUP_JOIN_WINDOW_SECONDS = 60 * 60;
export const GROUP_INVITE_TTL_DAYS = 14;
export const INVITE_CODE_LENGTH = 10;
export const INVITE_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export type GroupOptions = { db?: Db; now?: Date };

export type GroupProgressCourse = {
  title: LocalizedText;
  completedAt: string | null;
};

export type GroupProgressTask = {
  title: LocalizedText;
  approvedAt: string | null;
};

export type GroupMemberProgress = {
  id: string;
  displayName: string;
  finishedCourses: GroupProgressCourse[];
  approvedPracticalTasks: GroupProgressTask[];
};

export type GroupProgress = {
  organizationId: string;
  name: string;
  members: GroupMemberProgress[];
};

export type GroupInviteView = {
  id: string;
  email: string;
  expiresAt: string;
  createdAt: string;
};

function normalizeOptions(value?: GroupOptions | Db | null): GroupOptions {
  if (!value) return {};
  if (
    'select' in value &&
    typeof (value as { select?: unknown }).select === 'function'
  ) {
    return { db: value as Db };
  }
  return value as GroupOptions;
}

export function normalizeGroupName(raw: string): string {
  const name = typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim() : '';
  if (name.length < 1 || name.length > GROUP_NAME_MAX) {
    throw new AppError('bad_request', 400, { detail: 'invalid_group_name' });
  }
  return name;
}

export async function findOwnOrganization(
  ownerId: string,
  db: Db,
): Promise<typeof organizations.$inferSelect | null> {
  const [row] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.ownerId, ownerId))
    .limit(1);
  return row ?? null;
}

export async function requireOwnOrganization(
  ownerId: string,
  db: Db,
): Promise<typeof organizations.$inferSelect> {
  const row = await findOwnOrganization(ownerId, db);
  if (!row) {
    throw new AppError('not_found', 404, { detail: 'group_not_found' });
  }
  return row;
}

export async function findMemberOrganization(
  userId: string,
  db: Db,
): Promise<{ organization: typeof organizations.$inferSelect; joinedAt: Date } | null> {
  const [row] = await db
    .select({ organization: organizations, joinedAt: organizationMembers.joinedAt })
    .from(organizationMembers)
    .innerJoin(
      organizations,
      eq(organizationMembers.organizationId, organizations.id),
    )
    .where(eq(organizationMembers.userId, userId))
    .limit(1);
  return row ?? null;
}

/**
 * One person at a time: somebody who creates a group in one window and joins
 * another in a second one must not end up with both.
 */
export async function lockGroupPlace(tx: Db, userId: string): Promise<void> {
  await tx.execute(
    sql`SELECT pg_advisory_xact_lock(hashtextextended(${`plan-group-place:${userId}`}, 0))`,
  );
}

export async function createGroup(
  ownerId: string,
  input: { name: string },
  optionsInput?: GroupOptions | Db | null,
): Promise<{ id: string; name: string }> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const now = options.now ?? new Date();
  const name = normalizeGroupName(input?.name);
  const planId = await getOwnPlanId(ownerId, db);
  const plan = getPlanLimits(planId);
  if (plan.members <= 0) {
    throw new AppError('forbidden', 403, { detail: 'group_not_in_plan' });
  }
  const id = crypto.randomUUID();
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await lockGroupPlace(txDb, ownerId);
    if (await findMemberOrganization(ownerId, txDb)) {
      throw new AppError('conflict', 409, { detail: 'already_in_group' });
    }
    const [inserted] = await txDb
      .insert(organizations)
      .values({ id, ownerId, name, createdAt: now, updatedAt: now })
      .onConflictDoNothing({ target: organizations.ownerId })
      .returning({ id: organizations.id, name: organizations.name });
    if (!inserted) {
      throw new AppError('conflict', 409, { detail: 'already_have_group' });
    }
    return inserted;
  });
}

export async function renameGroup(
  ownerId: string,
  input: { name: string },
  optionsInput?: GroupOptions | Db | null,
): Promise<{ id: string; name: string }> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const now = options.now ?? new Date();
  const name = normalizeGroupName(input?.name);
  const org = await requireOwnOrganization(ownerId, db);
  const [updated] = await db
    .update(organizations)
    .set({ name, updatedAt: now })
    .where(eq(organizations.id, org.id))
    .returning({ id: organizations.id, name: organizations.name });
  if (!updated) throw new AppError('not_found', 404);
  return updated;
}

export async function deleteGroup(
  ownerId: string,
  optionsInput?: GroupOptions | Db | null,
): Promise<{ deleted: true; id: string }> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const org = await requireOwnOrganization(ownerId, db);
  await db.delete(organizations).where(eq(organizations.id, org.id));
  return { deleted: true, id: org.id };
}

export async function leaveGroup(
  userId: string,
  optionsInput?: GroupOptions | Db | null,
): Promise<{ left: boolean }> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const deleted = await db
    .delete(organizationMembers)
    .where(eq(organizationMembers.userId, userId))
    .returning({ userId: organizationMembers.userId });
  return { left: deleted.length > 0 };
}

export async function removeGroupMember(
  ownerId: string,
  memberId: string,
  optionsInput?: GroupOptions | Db | null,
): Promise<{ removed: true; id: string }> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const org = await requireOwnOrganization(ownerId, db);
  const [deleted] = await db
    .delete(organizationMembers)
    .where(
      and(
        eq(organizationMembers.organizationId, org.id),
        eq(organizationMembers.userId, memberId),
      ),
    )
    .returning({ userId: organizationMembers.userId });
  if (!deleted) {
    throw new AppError('not_found', 404, { detail: 'member_not_found' });
  }
  return { removed: true, id: deleted.userId };
}

export async function listOpenGroupInvites(
  ownerId: string,
  optionsInput?: GroupOptions | Db | null,
): Promise<GroupInviteView[]> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const now = options.now ?? new Date();
  const org = await requireOwnOrganization(ownerId, db);
  const rows = await db
    .select({
      id: organizationInvites.id,
      email: organizationInvites.emailNormalized,
      expiresAt: organizationInvites.expiresAt,
      createdAt: organizationInvites.createdAt,
    })
    .from(organizationInvites)
    .where(
      and(
        eq(organizationInvites.organizationId, org.id),
        isNull(organizationInvites.usedAt),
        isNull(organizationInvites.revokedAt),
        gt(organizationInvites.expiresAt, now),
      ),
    )
    .orderBy(asc(organizationInvites.createdAt), asc(organizationInvites.id));
  return rows.map((row) => ({
    id: row.id,
    email: row.email,
    expiresAt: row.expiresAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function getGroupProgress(
  ownerId: string,
  optionsInput?: GroupOptions | Db | null,
): Promise<GroupProgress | null> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const org = await findOwnOrganization(ownerId, db);
  if (!org) return null;
  const rows = await db
    .select({
      userId: organizationMembers.userId,
      userName: user.name,
      communityName: communityProfiles.displayName,
    })
    .from(organizationMembers)
    .innerJoin(user, eq(organizationMembers.userId, user.id))
    .leftJoin(
      communityProfiles,
      eq(organizationMembers.userId, communityProfiles.userId),
    )
    .where(eq(organizationMembers.organizationId, org.id))
    .orderBy(asc(organizationMembers.joinedAt), asc(organizationMembers.userId));

  const members: GroupMemberProgress[] = [];
  for (const row of rows) {
    const profile = await getSkillProfile(row.userId, { db });
    const finishedCourses: GroupProgressCourse[] = [];
    const seenCourses = new Set<string>();
    const approvedPracticalTasks: GroupProgressTask[] = [];
    const seenTasks = new Set<string>();
    for (const category of profile.categories) {
      for (const course of category.finishedModules) {
        if (seenCourses.has(course.courseId)) continue;
        seenCourses.add(course.courseId);
        finishedCourses.push({
          title: course.title,
          completedAt: course.completedAt ?? null,
        });
      }
      for (const task of category.approvedTasks) {
        if (seenTasks.has(task.submissionId)) continue;
        seenTasks.add(task.submissionId);
        approvedPracticalTasks.push({
          title: task.title,
          approvedAt: task.approvedAt,
        });
      }
    }
    const displayName =
      row.communityName && row.communityName.trim().length > 0
        ? row.communityName.trim()
        : row.userName;
    members.push({
      id: row.userId,
      displayName,
      finishedCourses,
      approvedPracticalTasks,
    });
  }
  return { organizationId: org.id, name: org.name, members };
}

export type GroupPageData = {
  role: 'owner' | 'member' | null;
  organization: { id: string; name: string } | null;
  members: GroupMemberProgress[];
  invites: GroupInviteView[];
  entitlements: Entitlements;
};

export async function getGroupPageData(
  userId: string,
  optionsInput?: GroupOptions | Db | null,
): Promise<GroupPageData> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const entitlements = await getEntitlements(userId, { db });
  const owned = await findOwnOrganization(userId, db);
  if (owned) {
    const progress = await getGroupProgress(userId, { db, now: options.now });
    const invites = await listOpenGroupInvites(userId, { db, now: options.now });
    return {
      role: 'owner',
      organization: { id: owned.id, name: owned.name },
      members: progress?.members ?? [],
      invites,
      entitlements,
    };
  }
  const membership = await findMemberOrganization(userId, db);
  if (membership) {
    return {
      role: 'member',
      organization: { id: membership.organization.id, name: membership.organization.name },
      members: [],
      invites: [],
      entitlements,
    };
  }
  return { role: null, organization: null, members: [], invites: [], entitlements };
}

export async function cancelGroupInvite(
  ownerId: string,
  inviteId: string,
  optionsInput?: GroupOptions | Db | null,
): Promise<{ cancelled: true; id: string }> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await resolveDefaultDb());
  const now = options.now ?? new Date();
  const org = await requireOwnOrganization(ownerId, db);
  const [updated] = await db
    .update(organizationInvites)
    .set({ revokedAt: now })
    .where(
      and(
        eq(organizationInvites.id, inviteId),
        eq(organizationInvites.organizationId, org.id),
        isNull(organizationInvites.usedAt),
        isNull(organizationInvites.revokedAt),
      ),
    )
    .returning({ id: organizationInvites.id });
  if (!updated) {
    throw new AppError('not_found', 404, { detail: 'invite_not_found' });
  }
  return { cancelled: true, id: updated.id };
}
