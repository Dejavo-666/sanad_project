import 'server-only';
import { and, eq, inArray } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  bookmarks,
  comments,
  communityPostMedia,
  posts,
  userProfiles,
  type UserRole,
} from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import { closeOpenCases } from '@/modules/moderation/case-cleanup';
import { deleteUpload } from '@/modules/uploads/service';
import { logEvent } from '@/server/log';
import type { Storage } from '@/server/storage';
import { resolveCommunityDb } from './feed';
import type { ModerationOutcome } from './types';
import { MODERATION_OUTCOMES } from './types';

export type CommunityActor =
  | string
  | {
      id: string;
      role?: UserRole;
    };

export type PostAdminOptions = {
  db?: Db;
  storage?: Storage;
  now?: Date;
};

async function resolveActor(
  db: Db,
  actor: CommunityActor,
): Promise<{ id: string; role: UserRole }> {
  if (typeof actor === 'string') {
    const [row] = await db
      .select({ role: userProfiles.role })
      .from(userProfiles)
      .where(eq(userProfiles.userId, actor))
      .limit(1);
    return { id: actor, role: row?.role ?? 'user' };
  }
  if (actor.role) {
    return { id: actor.id, role: actor.role };
  }
  const [row] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, actor.id))
    .limit(1);
  return { id: actor.id, role: row?.role ?? 'user' };
}

export async function publishPost(
  actor: CommunityActor,
  postId: string,
  status: ModerationOutcome,
  opts: PostAdminOptions = {},
): Promise<typeof posts.$inferSelect> {
  const db = await resolveCommunityDb(opts.db);
  const now = opts.now ?? new Date();
  const resolvedActor = await resolveActor(db, actor);
  if (resolvedActor.role !== 'admin') {
    throw new AppError('forbidden', 403, { detail: 'admin_only' });
  }
  if (!(MODERATION_OUTCOMES as readonly string[]).includes(status)) {
    throw new AppError('bad_request', 400, { detail: 'status_invalid' });
  }
  const [row] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  const publishedAt =
    status === 'published' ? (row.publishedAt ?? now) : row.publishedAt;
  const [updated] = await db
    .update(posts)
    .set({ status, publishedAt, updatedAt: now })
    .where(eq(posts.id, postId))
    .returning();
  if (!updated) {
    throw new AppError('not_found', 404);
  }
  logEvent('info', 'community.post_moderated', {
    postId,
    status,
    actorId: resolvedActor.id,
  });
  return updated;
}

async function collectDescendantPostIds(db: Db, postId: string): Promise<string[]> {
  const all = [postId];
  const seen = new Set(all);
  let frontier = [postId];
  let guard = 0;
  while (frontier.length > 0 && guard < 50) {
    guard += 1;
    const children = await db
      .select({ id: posts.id })
      .from(posts)
      .where(inArray(posts.parentPostId, frontier));
    const next: string[] = [];
    for (const child of children) {
      if (!seen.has(child.id)) {
        seen.add(child.id);
        all.push(child.id);
        next.push(child.id);
      }
    }
    frontier = next;
  }
  return all;
}

export async function deletePost(
  userId: string,
  postId: string,
  opts: PostAdminOptions = {},
): Promise<{ deleted: true; id: string; deletedMedia: number }> {
  const db = await resolveCommunityDb(opts.db);
  const storage = opts.storage;
  const [row] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  if (row.userId !== userId) {
    throw new AppError('not_found', 404);
  }
  const postIds = await collectDescendantPostIds(db, postId);
  const mediaRows = await db
    .select({ uploadId: communityPostMedia.uploadId })
    .from(communityPostMedia)
    .where(inArray(communityPostMedia.postId, postIds));
  const uploadIds = Array.from(new Set(mediaRows.map((media) => media.uploadId)));

  await db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await txDb
      .delete(bookmarks)
      .where(
        and(eq(bookmarks.targetType, 'post'), inArray(bookmarks.targetId, postIds)),
      );
    const commentRows = await txDb
      .select({ id: comments.id })
      .from(comments)
      .where(inArray(comments.postId, postIds));
    await closeOpenCases(txDb, { targetType: 'post', targetIds: postIds });
    await closeOpenCases(txDb, {
      targetType: 'comment',
      targetIds: commentRows.map((comment) => comment.id),
    });
    await txDb.delete(posts).where(eq(posts.id, postId));
  });

  logEvent('info', 'community.post_deleted', {
    postId,
    postCount: postIds.length,
    mediaCount: uploadIds.length,
  });

  let deletedMedia = 0;
  for (const uploadId of uploadIds) {
    try {
      await deleteUpload(userId, uploadId, { db, storage });
      deletedMedia += 1;
      logEvent('info', 'community.post_media_deleted', { postId, uploadId });
    } catch (error) {
      logEvent('error', 'community.post_media_delete_failed', {
        postId,
        uploadId,
        code: isAppError(error) ? error.code : 'unknown',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return { deleted: true, id: postId, deletedMedia };
}
