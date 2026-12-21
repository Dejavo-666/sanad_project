import 'server-only';
import crypto from 'node:crypto';
import { and, asc, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { comments, posts as postsTable } from '@/db/schema';
import { AppError } from '@/lib/errors';
import {
  canView,
  isBlockedBetween,
  resolveCommunityDb,
  visibleCommentsWhere,
} from './feed';
import { requireCommunityProfile } from './profile';
import { loadAuthorMap } from './view-helpers';
import type { CommunityCommentView } from './types';
import {
  COMMENT_RATE_LIMIT_KEY_PREFIX,
  COMMENTS_PER_DAY,
  MAX_COMMENT_CHARS,
} from './types';
import { rateLimit } from '@/server/rate-limit';

export type CommentServiceOptions = { db?: Db; now?: Date };
export type CommentInput = { body?: string; text?: string; parentCommentId?: string | null };

function characterLength(value: string): number {
  return Array.from(value).length;
}

export async function listComments(
  db: Db,
  viewerId: string,
  postId: string,
  postAuthorId: string,
): Promise<CommunityCommentView[]> {
  const rows = await db
    .select()
    .from(comments)
    .where(and(eq(comments.postId, postId), visibleCommentsWhere(viewerId)))
    .orderBy(asc(comments.createdAt), asc(comments.id));
  if (rows.length === 0) return [];
  const authorMap = await loadAuthorMap(
    db,
    rows.map((row) => row.userId),
  );
  const viewById = new Map<string, CommunityCommentView>();
  const topLevel: CommunityCommentView[] = [];
  for (const row of rows) {
    viewById.set(row.id, {
      id: row.id,
      postId: row.postId,
      parentCommentId: row.parentCommentId,
      body: row.body,
      status: row.status,
      author: authorMap.get(row.userId) ?? { handle: 'unknown', displayName: '' },
      createdAt: row.createdAt.toISOString(),
      canDelete: viewerId === row.userId || viewerId === postAuthorId,
      replies: [],
    });
  }
  for (const row of rows) {
    const view = viewById.get(row.id)!;
    if (row.parentCommentId) {
      const parent = viewById.get(row.parentCommentId);
      if (parent) {
        parent.replies.push(view);
        continue;
      }
    }
    topLevel.push(view);
  }
  return topLevel;
}

export async function createComment(
  userId: string,
  postId: string,
  input: CommentInput,
  opts: CommentServiceOptions = {},
): Promise<CommunityCommentView> {
  const db = await resolveCommunityDb(opts.db);
  const now = opts.now ?? new Date();
  const authorProfile = await requireCommunityProfile(userId, { db });

  const [postRow] = await db
    .select()
    .from(postsTable)
    .where(eq(postsTable.id, postId))
    .limit(1);
  if (!postRow) {
    throw new AppError('not_found', 404);
  }
  if (postRow.userId !== userId) {
    if (await isBlockedBetween(db, userId, postRow.userId)) {
      throw new AppError('forbidden', 403, { detail: 'blocked' });
    }
    const visible = await canView(userId, postRow, { db });
    if (!visible) {
      throw new AppError('not_found', 404);
    }
  }

  const trimmed = (input.body ?? input.text ?? '').trim();
  if (trimmed.length === 0) {
    throw new AppError('bad_request', 400, { detail: 'comment_empty' });
  }
  if (characterLength(trimmed) > MAX_COMMENT_CHARS) {
    throw new AppError('bad_request', 400, { detail: 'comment_too_long' });
  }

  let parentCommentId: string | null = null;
  if (input.parentCommentId !== undefined && input.parentCommentId !== null) {
    const candidate = input.parentCommentId.trim();
    if (!candidate) {
      throw new AppError('bad_request', 400, { detail: 'parent_not_found' });
    }
    const [parent] = await db
      .select()
      .from(comments)
      .where(and(eq(comments.id, candidate), eq(comments.postId, postId)))
      .limit(1);
    if (!parent) {
      throw new AppError('not_found', 404, { detail: 'parent_not_found' });
    }
    if (parent.parentCommentId !== null) {
      throw new AppError('bad_request', 400, { detail: 'reply_to_reply' });
    }
    if (
      parent.userId !== userId &&
      (await isBlockedBetween(db, userId, parent.userId))
    ) {
      throw new AppError('forbidden', 403, { detail: 'blocked' });
    }
    parentCommentId = parent.id;
  }

  const limit = await rateLimit(
    `${COMMENT_RATE_LIMIT_KEY_PREFIX}${userId}`,
    COMMENTS_PER_DAY,
    86400,
    { db, now },
  );
  if (!limit.allowed) {
    throw new AppError('rate_limited', 429, {
      detail: 'comment_daily_limit',
      retryAfterSeconds: limit.retryAfterSeconds,
    });
  }

  const id = crypto.randomUUID();
  const [inserted] = await db
    .insert(comments)
    .values({
      id,
      postId,
      userId,
      parentCommentId,
      body: trimmed,
      status: 'published',
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!inserted) throw new AppError('internal', 500);
  return {
    id: inserted.id,
    postId: inserted.postId,
    parentCommentId: inserted.parentCommentId,
    body: inserted.body,
    status: inserted.status,
    author: { handle: authorProfile.handle, displayName: authorProfile.displayName },
    createdAt: inserted.createdAt.toISOString(),
    canDelete: true,
    replies: [],
  };
}

export async function deleteComment(
  userId: string,
  commentId: string,
  opts: CommentServiceOptions = {},
): Promise<{ deleted: true; id: string }> {
  const db = await resolveCommunityDb(opts.db);
  const [commentRow] = await db
    .select()
    .from(comments)
    .where(eq(comments.id, commentId))
    .limit(1);
  if (!commentRow) {
    throw new AppError('not_found', 404);
  }
  const [postRow] = await db
    .select({ userId: postsTable.userId })
    .from(postsTable)
    .where(eq(postsTable.id, commentRow.postId))
    .limit(1);
  if (!postRow) {
    throw new AppError('not_found', 404);
  }
  if (commentRow.userId !== userId && postRow.userId !== userId) {
    throw new AppError('forbidden', 403, { detail: 'not_allowed' });
  }
  await db.delete(comments).where(eq(comments.id, commentId));
  return { deleted: true, id: commentId };
}

