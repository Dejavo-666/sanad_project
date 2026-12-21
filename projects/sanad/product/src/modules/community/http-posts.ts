import 'server-only';
import { NextResponse } from 'next/server';
import { AppError } from '@/lib/errors';
import {
  apiRoute,
  MAX_JSON_BODY_BYTES,
  readBoundedText,
} from '@/server/http';
import { MAX_MULTIPART_REQUEST_BYTES } from '@/modules/uploads/types';
import { readBoundedMultipartFormData } from '@/modules/uploads/http';
import {
  createComment,
  createPost,
  deleteComment,
  deletePost,
  editComment,
  editPost,
  getFeed,
  getPostDetail,
  markActivitySeen,
  previewShare,
  setReaction,
  uploadCommunityVideo,
} from './service';
import {
  moderatePostDirect,
} from '@/modules/moderation/service';
import {
  commentBodySchema,
  createPostBodySchema,
  editCommentBodySchema,
  editPostBodySchema,
  feedQuerySchema,
  previewPostBodySchema,
  publishPostBodySchema,
  reactBodySchema,
} from './schemas';
import type { CommunityRouteDeps } from './http-types';

function requireId(params: Record<string, string>, key = 'id'): string {
  const value = params[key]?.trim();
  if (!value) throw new AppError('not_found', 404);
  return value;
}

function isFileLike(value: unknown): value is Blob & { name?: string; type?: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'arrayBuffer' in value &&
    typeof (value as { arrayBuffer?: unknown }).arrayBuffer === 'function'
  );
}

export function createCommunityPostsGetRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', query: feedQuerySchema, getSession: deps.getSession },
    async ({ user, query }) => {
      const result = await getFeed(user.id, query, {
        db: deps.db,
        role: user.role,
      });
      if (query.tab === 'activity') {
        await markActivitySeen(user.id, { db: deps.db, now: deps.now });
        return { ...result, count: 0 };
      }
      return result;
    },
  );
}

export function createCommunityPostsPostRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: createPostBodySchema, getSession: deps.getSession },
    async ({ user, body }) => {
      const post = await createPost(user.id, body, {
        db: deps.db,
        storage: deps.storage,
        now: deps.now,
        locale: user.locale,
      });
      return NextResponse.json({ post }, { status: 201 });
    },
  );
}

export function createCommunityPreviewPostRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', body: previewPostBodySchema, getSession: deps.getSession },
    async ({ user, body }) => {
      return previewShare(
        user.id,
        { projectId: body.projectId, choices: body.choices },
        { db: deps.db },
      );
    },
  );
}

export function createCommunityPostGetRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const post = await getPostDetail(user.id, requireId(params), {
        db: deps.db,
        role: user.role,
      });
      return { post };
    },
  );
}

export function createCommunityPostDeleteRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      return deletePost(user.id, requireId(params), {
        db: deps.db,
        storage: deps.storage,
      });
    },
  );
}

export function createCommunityPostReactRoute(deps: CommunityRouteDeps = {}) {
  const handler = apiRoute(
    {
      auth: 'user',
      body: reactBodySchema.optional(),
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const postId = requireId(params);
      const parsed = body ?? ({} as { active?: boolean; liked?: boolean });
      const active = parsed.active ?? parsed.liked;
      return setReaction(user.id, postId, active, {
        db: deps.db,
        now: deps.now,
      });
    },
  );
  return handler;
}

export function createCommunityPostLikeRoute(deps: CommunityRouteDeps = {}) {
  return createCommunityPostReactRoute(deps);
}

export function createCommunityPostUnreactRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      return setReaction(user.id, requireId(params), false, {
        db: deps.db,
        now: deps.now,
      });
    },
  );
}

export function createCommunityPostPublishRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'reviewer',
      body: publishPostBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const post = await moderatePostDirect(
        { id: user.id, role: user.role },
        requireId(params),
        body.status,
        { db: deps.db, now: deps.now, reason: body.reason },
      );
      return { post };
    },
  );
}

export function createCommunityPostPatchRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: editPostBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const postId = requireId(params);
      await editPost(user.id, postId, body, {
        db: deps.db,
        now: deps.now,
      });
      const post = await getPostDetail(user.id, postId, {
        db: deps.db,
        role: user.role,
      });
      return { post };
    },
  );
}

export function createCommunityCommentPatchRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: editCommentBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const commentId = requireId(
        params,
        'commentId' in params ? 'commentId' : 'id',
      );
      const updated = await editComment(
        user.id,
        commentId,
        { body: body.body },
        { db: deps.db, now: deps.now },
      );
      return {
        comment: {
          id: updated.id,
          postId: updated.postId,
          parentCommentId: updated.parentCommentId,
          body: updated.body,
          status: updated.status,
          version: updated.version,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        },
      };
    },
  );
}

export function createCommunityPostCommentsGetRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      const post = await getPostDetail(user.id, requireId(params), {
        db: deps.db,
        role: user.role,
      });
      return { comments: post.comments };
    },
  );
}

export function createCommunityPostCommentsPostRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    {
      auth: 'user',
      body: commentBodySchema,
      getSession: deps.getSession,
    },
    async ({ user, params, body }) => {
      const comment = await createComment(user.id, requireId(params), body, {
        db: deps.db,
        now: deps.now,
      });
      return NextResponse.json({ comment }, { status: 201 });
    },
  );
}

export function createCommunityCommentDeleteRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, params }) => {
      return deleteComment(user.id, requireId(params, 'commentId' in params ? 'commentId' : 'id'), {
        db: deps.db,
      });
    },
  );
}

export function createCommunityVideosPostRoute(deps: CommunityRouteDeps = {}) {
  return apiRoute(
    { auth: 'user', getSession: deps.getSession },
    async ({ user, req }) => {
      const formData = await readBoundedMultipartFormData(
        req,
        MAX_MULTIPART_REQUEST_BYTES,
      );
      const fileEntry = formData.get('file');
      if (!isFileLike(fileEntry)) {
        throw new AppError('bad_request', 400, { detail: 'missing_file' });
      }
      const posterEntry = formData.get('poster');
      let posterData: Buffer | null = null;
      if (isFileLike(posterEntry) && posterEntry.size > 0) {
        posterData = Buffer.from(await posterEntry.arrayBuffer());
      }
      const rawType = typeof fileEntry.type === 'string' ? fileEntry.type : '';
      const data = Buffer.from(await fileEntry.arrayBuffer());
      const result = await uploadCommunityVideo(
        user.id,
        {
          data,
          posterData,
          originalName:
            typeof fileEntry.name === 'string' && fileEntry.name.length > 0
              ? fileEntry.name
              : 'video.mp4',
          mimeType: rawType,
        },
        { db: deps.db, storage: deps.storage, now: deps.now },
      );
      return NextResponse.json(
        {
          ...result,
          upload: result.video,
        },
        { status: 201 },
      );
    },
  );
}

// Keep the JSON helper imported in case a route needs a raw body later.
export const communityMaxJsonBytes = MAX_JSON_BODY_BYTES;
export const readCommunityRawBody = readBoundedText;
