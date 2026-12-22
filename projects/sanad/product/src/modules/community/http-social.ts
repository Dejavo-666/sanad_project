import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import { apiRoute } from '@/server/http';
import {
  addBookmark,
  blockUser,
  createProfile,
  followUser,
  getActivityCount,
  getOwnProfile,
  getProfileByHandle,
  listActivity,
  listBookmarkedPosts,
  markActivitySeen,
  removeBookmark,
  unblockUser,
  unfollowUser,
  updateProfile,
} from './service';
import {
  blockBodySchema,
  bookmarkBodySchema,
  followBodySchema,
  profileCreateBodySchema,
  profileUpdateBodySchema,
} from './schemas';
import type { CommunityRouteDeps } from './http-types';

const emptyQuerySchema = z.object({}).passthrough();
const bookmarkQuerySchema = z
  .object({
    targetType: z.enum(['post', 'project', 'document', 'lesson', 'course']).optional(),
    targetId: z.string().trim().min(1).max(200).optional(),
    postId: z.string().trim().min(1).max(200).optional(),
  })
  .passthrough();

function socialTarget(body: {
  handle?: string;
  userId?: string;
  targetUserId?: string;
  blockedId?: string;
}) {
  const handle = body.handle ?? body.userId ?? body.targetUserId ?? body.blockedId;
  if (!handle) {
    throw new AppError('bad_request', 400, { detail: 'target_required' });
  }
  return {
    handle: body.handle,
    userId: body.userId,
    targetUserId: body.targetUserId,
    blockedId: body.blockedId,
  };
}

export function createCommunityProfileGetRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user }) => {
      const profile = await getOwnProfile(user.id, { db: deps.db });
      return { profile };
    },
  );
}

export function createCommunityProfilePostRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: profileCreateBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, body }) => {
      const profile = await createProfile(
        user.id,
        {
          handle: body.handle,
          displayName: body.displayName,
          bio: body.bio,
          visibility: body.visibility,
        },
        { db: deps.db },
      );
      return NextResponse.json({ profile }, { status: 201 });
    },
  );
}

export function createCommunityProfilePatchRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: profileUpdateBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, body }) => {
      const profile = await updateProfile(
        user.id,
        {
          handle: body.handle,
          displayName: body.displayName,
          bio: body.bio,
          visibility: body.visibility,
        },
        { db: deps.db },
      );
      return { profile };
    },
  );
}

export function createCommunityProfileByHandleGetRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const handle = params.handle?.trim();
      if (!handle) throw new AppError('not_found', 404);
      const result = await getProfileByHandle(user.id, handle, { db: deps.db });
      if (!result || !result.relation.visible) {
        throw new AppError('not_found', 404, { detail: 'profile_hidden' });
      }
      return { profile: result.profile, relation: result.relation };
    },
  );
}

export function createCommunityBlocksPostRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: blockBodySchema, getSession: deps.getSession },
    async ({ user, body }) => {
      return blockUser(user.id, socialTarget(body), {
        db: deps.db,
        now: deps.now,
      });
    },
  );
}

export function createCommunityBlocksDeleteRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: blockBodySchema.optional(),
      query: blockBodySchema.optional(),
      getSession: deps.getSession,
    },
    async ({ user, body, query }) => {
      const source = body ?? query ?? {};
      return unblockUser(user.id, socialTarget(source), {
        db: deps.db,
        now: deps.now,
      });
    },
  );
}

export function createFollowsPostRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: followBodySchema, getSession: deps.getSession },
    async ({ user, body }) => {
      return followUser(user.id, socialTarget(body), {
        db: deps.db,
        now: deps.now,
      });
    },
  );
}

export function createFollowsDeleteRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: followBodySchema.optional(),
      query: followBodySchema.optional(),
      getSession: deps.getSession,
    },
    async ({ user, body, query }) => {
      const source = body ?? query ?? {};
      return unfollowUser(user.id, socialTarget(source), {
        db: deps.db,
        now: deps.now,
      });
    },
  );
}

export function createBookmarksGetRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user }) => {
      const items = await listBookmarkedPosts(user.id, { db: deps.db });
      return { items };
    },
  );
}

export function createBookmarksPostRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: bookmarkBodySchema, getSession: deps.getSession },
    async ({ user, body }) => {
      const targetType = body.targetType ?? 'post';
      const targetId = body.targetId ?? body.postId;
      if (!targetId) {
        throw new AppError('bad_request', 400, { detail: 'target_required' });
      }
      if (body.active === false) {
        return removeBookmark(user.id, targetType, targetId, { db: deps.db });
      }
      return addBookmark(user.id, targetType, targetId, {
        db: deps.db,
        now: deps.now,
      });
    },
  );
}

export function createBookmarksDeleteRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: bookmarkBodySchema.optional(),
      query: bookmarkQuerySchema.optional(),
      getSession: deps.getSession,
    },
    async ({ user, body, query }) => {
      const source = { ...(query ?? {}), ...(body ?? {}) } as {
        targetType?: 'post' | 'project' | 'document' | 'lesson' | 'course';
        targetId?: string;
        postId?: string;
      };
      const targetType = source.targetType ?? 'post';
      const targetId = source.targetId ?? source.postId;
      if (!targetId) {
        throw new AppError('bad_request', 400, { detail: 'target_required' });
      }
      return removeBookmark(user.id, targetType, targetId, { db: deps.db });
    },
  );
}

export function createCommunityActivityGetRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user }) => {
      const count = await getActivityCount(user.id, { db: deps.db });
      const items = await listActivity(user.id, { db: deps.db });
      await markActivitySeen(user.id, { db: deps.db, now: deps.now });
      return { items, count };
    },
  );
}

export const communityEmptyQuerySchema = emptyQuerySchema;
