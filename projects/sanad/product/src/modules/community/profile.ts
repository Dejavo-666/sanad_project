import 'server-only';
import { and, eq, or, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  blocks,
  communityProfiles,
  follows,
  userProfiles,
  type ProfileVisibility,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { resolveCommunityDb } from './feed';
import {
  normalizeHandle,
  validateHandle,
  type CommunityProfileDto,
  type ProfileRelation,
} from './types';
import { getCommunityPolicyVersion } from '@/modules/moderation/service';

export type ProfileServiceOptions = { db?: Db };

export type ProfileCreateInput = {
  handle: string;
  displayName: string;
  bio?: string | null;
  visibility: ProfileVisibility;
};

export type ProfileUpdateInput = {
  handle?: string;
  displayName?: string;
  bio?: string | null;
  visibility?: ProfileVisibility;
};

export function getProfileRequiredError(): AppError {
  return new AppError('conflict', 409, { detail: 'profile_required' });
}

function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  const record = error as { code?: unknown; cause?: unknown };
  if (record.code === '23505') return true;
  if (record.cause && isUniqueViolation(record.cause)) return true;
  return false;
}

function cleanDisplayName(value: string): string {
  const cleaned = typeof value === 'string' ? value.trim() : '';
  if (!cleaned || cleaned.length > 80) {
    throw new AppError('bad_request', 400, { detail: 'display_name_invalid' });
  }
  return cleaned;
}

function cleanBio(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim();
  if (cleaned.length > 500) {
    throw new AppError('bad_request', 400, { detail: 'bio_too_long' });
  }
  return cleaned.length > 0 ? cleaned : null;
}

function checkedHandle(value: string): string {
  const result = validateHandle(value);
  if (!result.ok) {
    throw new AppError('bad_request', 400, {
      detail: result.reason === 'reserved' ? 'handle_reserved' : 'handle_invalid',
    });
  }
  return result.handle;
}

function checkedVisibility(value: unknown): ProfileVisibility {
  if (value === 'everyone' || value === 'followers' || value === 'nobody') {
    return value;
  }
  throw new AppError('bad_request', 400, { detail: 'visibility_required' });
}

async function followerCount(db: Db, userId: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(follows)
    .where(eq(follows.followedId, userId));
  return Number(row?.count ?? 0);
}

function toProfileDto(
  row: typeof communityProfiles.$inferSelect,
  followersCount: number,
  includeVisibility: boolean,
): CommunityProfileDto {
  const dto: CommunityProfileDto = {
    handle: row.handle,
    displayName: row.displayName,
    bio: row.bio,
    followersCount,
  };
  if (includeVisibility) {
    dto.visibility = row.visibility;
  }
  return dto;
}

export async function requireCommunityProfile(
  userId: string,
  opts: ProfileServiceOptions = {},
): Promise<typeof communityProfiles.$inferSelect> {
  const db = await resolveCommunityDb(opts.db);
  const [row] = await db
    .select()
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, userId))
    .limit(1);
  if (!row) {
    throw getProfileRequiredError();
  }
  return row;
}

export const requireProfile = requireCommunityProfile;

export async function createProfile(
  userId: string,
  input: ProfileCreateInput,
  opts: ProfileServiceOptions = {},
): Promise<CommunityProfileDto> {
  const db = await resolveCommunityDb(opts.db);
  const handle = checkedHandle(input.handle);
  const displayName = cleanDisplayName(input.displayName);
  const bio = cleanBio(input.bio);
  const visibility = checkedVisibility(input.visibility);
  const now = new Date();
  const [inserted] = await db
    .insert(communityProfiles)
    .values({
      userId,
      handle,
      displayName,
      bio,
      visibility,
      seenAt: null,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing()
    .returning();
  if (!inserted) {
    const [existingHandle] = await db
      .select({ userId: communityProfiles.userId })
      .from(communityProfiles)
      .where(eq(communityProfiles.handle, handle))
      .limit(1);
    if (existingHandle) {
      throw new AppError('conflict', 409, { detail: 'handle_taken' });
    }
    const [existingUser] = await db
      .select({ userId: communityProfiles.userId })
      .from(communityProfiles)
      .where(eq(communityProfiles.userId, userId))
      .limit(1);
    if (existingUser) {
      throw new AppError('conflict', 409, { detail: 'profile_exists' });
    }
    throw new AppError('internal', 500);
  }
  return toProfileDto(inserted, 0, true);
}

export async function updateProfile(
  userId: string,
  input: ProfileUpdateInput,
  opts: ProfileServiceOptions = {},
): Promise<CommunityProfileDto> {
  const db = await resolveCommunityDb(opts.db);
  const [existing] = await db
    .select()
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, userId))
    .limit(1);
  if (!existing) {
    throw getProfileRequiredError();
  }
  const updates: Partial<typeof communityProfiles.$inferInsert> = {
    updatedAt: new Date(),
  };
  if (input.handle !== undefined) {
    updates.handle = checkedHandle(input.handle);
  }
  if (input.displayName !== undefined) {
    updates.displayName = cleanDisplayName(input.displayName);
  }
  if (input.bio !== undefined) {
    updates.bio = cleanBio(input.bio);
  }
  if (input.visibility !== undefined) {
    updates.visibility = checkedVisibility(input.visibility);
  }
  let updated: typeof communityProfiles.$inferSelect | undefined;
  try {
    [updated] = await db
      .update(communityProfiles)
      .set(updates)
      .where(eq(communityProfiles.userId, userId))
      .returning();
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new AppError('conflict', 409, { detail: 'handle_taken' });
    }
    throw error;
  }
  if (!updated) {
    throw new AppError('not_found', 404);
  }
  return toProfileDto(updated, await followerCount(db, userId), true);
}

export const saveProfile = updateProfile;

export type CommunitySetupState = {
  profileRequired: boolean;
  rulesRequired: boolean;
};

export async function getCommunitySetupState(
  userId: string,
  opts: ProfileServiceOptions = {},
): Promise<CommunitySetupState> {
  const db = await resolveCommunityDb(opts.db);
  const [row] = await db
    .select({
      rulesAcceptedAt: communityProfiles.rulesAcceptedAt,
      rulesVersion: communityProfiles.rulesVersion,
    })
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, userId))
    .limit(1);
  if (!row) return { profileRequired: true, rulesRequired: true };
  const accepted =
    Boolean(row.rulesAcceptedAt) &&
    row.rulesVersion === getCommunityPolicyVersion();
  return { profileRequired: false, rulesRequired: !accepted };
}

export async function getOwnProfile(
  userId: string,
  opts: ProfileServiceOptions = {},
): Promise<CommunityProfileDto | null> {
  const db = await resolveCommunityDb(opts.db);
  const [row] = await db
    .select()
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, userId))
    .limit(1);
  if (!row) return null;
  return toProfileDto(row, await followerCount(db, userId), true);
}

export async function getProfileRelation(
  viewerId: string,
  targetUserId: string,
  opts: ProfileServiceOptions = {},
): Promise<ProfileRelation> {
  const db = await resolveCommunityDb(opts.db);
  if (viewerId === targetUserId) {
    return { isSelf: true, isFollowing: false, isBlocked: false, visible: true };
  }
  const [profile] = await db
    .select({ visibility: communityProfiles.visibility })
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, targetUserId))
    .limit(1);
  const [blockRow] = await db
    .select({ id: blocks.id })
    .from(blocks)
    .where(
      or(
        and(eq(blocks.blockerId, viewerId), eq(blocks.blockedId, targetUserId)),
        and(eq(blocks.blockerId, targetUserId), eq(blocks.blockedId, viewerId)),
      ),
    )
    .limit(1);
  const [followRow] = await db
    .select({ id: follows.id })
    .from(follows)
    .where(
      and(
        eq(follows.followerId, viewerId),
        eq(follows.followedId, targetUserId),
      ),
    )
    .limit(1);
  const isBlocked = Boolean(blockRow);
  const isFollowing = Boolean(followRow);
  const visibility = profile?.visibility ?? null;
  let visible = false;
  if (!isBlocked && profile) {
    if (visibility === 'everyone') visible = true;
    else if (visibility === 'followers') visible = isFollowing;
  }
  return {
    isSelf: false,
    isFollowing,
    isBlocked,
    visible,
  };
}

export async function getProfileByHandle(
  viewerId: string,
  rawHandle: string,
  opts: ProfileServiceOptions = {},
): Promise<{
  profile: CommunityProfileDto;
  relation: ProfileRelation;
  userId: string;
} | null> {
  const db = await resolveCommunityDb(opts.db);
  const handle = normalizeHandle(rawHandle);
  if (!handle) return null;
  const [row] = await db
    .select()
    .from(communityProfiles)
    .where(eq(communityProfiles.handle, handle))
    .limit(1);
  if (!row) return null;
  const relation = await getProfileRelation(viewerId, row.userId, { db });
  const dto = toProfileDto(
    row,
    await followerCount(db, row.userId),
    viewerId === row.userId,
  );
  return { profile: dto, relation, userId: row.userId };
}

export async function getProfileByUserId(
  viewerId: string,
  targetUserId: string,
  opts: ProfileServiceOptions = {},
): Promise<{ profile: CommunityProfileDto; relation: ProfileRelation } | null> {
  const db = await resolveCommunityDb(opts.db);
  const [row] = await db
    .select()
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, targetUserId))
    .limit(1);
  if (!row) return null;
  const relation = await getProfileRelation(viewerId, targetUserId, { db });
  return {
    profile: toProfileDto(
      row,
      await followerCount(db, targetUserId),
      viewerId === targetUserId,
    ),
    relation,
  };
}

export async function getViewerRole(
  userId: string,
  opts: ProfileServiceOptions = {},
): Promise<'user' | 'reviewer' | 'admin'> {
  const db = await resolveCommunityDb(opts.db);
  const [row] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return row?.role ?? 'user';
}

export async function resolveProfileHandle(
  db: Db,
  handleOrUserId: string,
): Promise<{ userId: string; handle: string } | null> {
  const raw = typeof handleOrUserId === 'string' ? handleOrUserId.trim() : '';
  if (!raw) return null;
  const handle = raw.replace(/^@/, '').toLowerCase();
  const [byHandle] = await db
    .select({ userId: communityProfiles.userId, handle: communityProfiles.handle })
    .from(communityProfiles)
    .where(eq(communityProfiles.handle, handle))
    .limit(1);
  if (byHandle) return byHandle;
  const [byId] = await db
    .select({ userId: communityProfiles.userId, handle: communityProfiles.handle })
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, raw))
    .limit(1);
  return byId ?? null;
}
