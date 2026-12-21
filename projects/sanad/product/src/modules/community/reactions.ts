import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  bookmarks,
  posts,
  reactions,
  type BookmarkTargetType,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import {
  canView,
  isBlockedBetween,
  resolveCommunityDb,
  visiblePostsWhere,
} from './feed';
import { toCardViews } from './view-helpers';
import type { CommunityPostCardView } from './types';

export type InteractionOptions = { db?: Db; now?: Date };

async function loadVisiblePost(
  db: Db,
  userId: string,
  postId: string,
  options: { blockIsForbidden?: boolean } = {},
): Promise<typeof posts.$inferSelect> {
  const [postRow] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!postRow) {
    throw new AppError('not_found', 404);
  }
  if (postRow.userId !== userId && (await isBlockedBetween(db, userId, postRow.userId))) {
    if (options.blockIsForbidden) {
      throw new AppError('forbidden', 403, { detail: 'blocked' });
    }
    throw new AppError('not_found', 404);
  }
  if (postRow.userId !== userId) {
    const visible = await canView(userId, postRow, { db });
    if (!visible) throw new AppError('not_found', 404);
  }
  return postRow;
}

export async function setReaction(
  userId: string,
  postId: string,
  activeInput: boolean | undefined,
  opts: InteractionOptions = {},
): Promise<{ liked: boolean; likeCount: number }> {
  const db = await resolveCommunityDb(opts.db);
  const now = opts.now ?? new Date();
  await loadVisiblePost(db, userId, postId, { blockIsForbidden: true });

  let active = activeInput;
  if (active === undefined) {
    const [existing] = await db
      .select({ id: reactions.id })
      .from(reactions)
      .where(
        and(
          eq(reactions.postId, postId),
          eq(reactions.userId, userId),
          eq(reactions.kind, 'helpful'),
        ),
      )
      .limit(1);
    active = !existing;
  }

  if (active) {
    await db
      .insert(reactions)
      .values({
        id: crypto.randomUUID(),
        postId,
        userId,
        kind: 'helpful',
        createdAt: now,
      })
      .onConflictDoNothing({
        target: [reactions.postId, reactions.userId],
      });
  } else {
    await db
      .delete(reactions)
      .where(
        and(
          eq(reactions.postId, postId),
          eq(reactions.userId, userId),
          eq(reactions.kind, 'helpful'),
        ),
      );
  }

  const [countRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(reactions)
    .where(and(eq(reactions.postId, postId), eq(reactions.kind, 'helpful')));
  return { liked: Boolean(active), likeCount: Number(countRow?.count ?? 0) };
}

export const likePost = (userId: string, postId: string, opts: InteractionOptions = {}) =>
  setReaction(userId, postId, true, opts);
export const unlikePost = (userId: string, postId: string, opts: InteractionOptions = {}) =>
  setReaction(userId, postId, false, opts);

export async function addBookmark(
  userId: string,
  targetType: BookmarkTargetType,
  targetId: string,
  opts: InteractionOptions = {},
): Promise<{ bookmarked: true; targetType: BookmarkTargetType; targetId: string }> {
  const db = await resolveCommunityDb(opts.db);
  const now = opts.now ?? new Date();
  if (targetType === 'post') {
    await loadVisiblePost(db, userId, targetId, { blockIsForbidden: true });
  }
  await db
    .insert(bookmarks)
    .values({
      id: crypto.randomUUID(),
      userId,
      targetType,
      targetId,
      createdAt: now,
    })
    .onConflictDoNothing({
      target: [bookmarks.userId, bookmarks.targetType, bookmarks.targetId],
    });
  return { bookmarked: true, targetType, targetId };
}

export async function removeBookmark(
  userId: string,
  targetType: BookmarkTargetType,
  targetId: string,
  opts: InteractionOptions = {},
): Promise<{ bookmarked: false; targetType: BookmarkTargetType; targetId: string }> {
  const db = await resolveCommunityDb(opts.db);
  await db
    .delete(bookmarks)
    .where(
      and(
        eq(bookmarks.userId, userId),
        eq(bookmarks.targetType, targetType),
        eq(bookmarks.targetId, targetId),
      ),
    );
  return { bookmarked: false, targetType, targetId };
}

export async function listBookmarkedPosts(
  viewerId: string,
  opts: InteractionOptions = {},
): Promise<CommunityPostCardView[]> {
  const db = await resolveCommunityDb(opts.db);
  const rows = await db
    .select({ post: posts, createdAt: bookmarks.createdAt })
    .from(bookmarks)
    .innerJoin(posts, eq(bookmarks.targetId, posts.id))
    .where(
      and(
        eq(bookmarks.userId, viewerId),
        eq(bookmarks.targetType, 'post'),
        visiblePostsWhere(viewerId),
      ),
    )
    .orderBy(desc(bookmarks.createdAt));
  return toCardViews(
    db,
    viewerId,
    rows.map((row) => row.post),
  );
}

export const listSavedPosts = listBookmarkedPosts;
