import 'server-only';
import { asc, eq, or } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  blocks,
  bookmarks,
  comments,
  communityProfiles,
  follows,
  posts,
  reactions,
} from '@/db/schema';
import { registerUserData } from '@/modules/accounts/export-registry';
import { deleteRateLimitKeys, getReportRateLimitKey } from '@/server/rate-limit';
import {
  MODERATION_EDIT_RATE_LIMIT_KEY_PREFIX,
} from '@/modules/moderation/types';
import {
  COMMENT_RATE_LIMIT_KEY_PREFIX,
  POST_RATE_LIMIT_KEY_PREFIX,
} from './types';

function iso(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

export async function exportCommunityUserData(
  userId: string,
  dbOverride?: Db,
): Promise<{
  profile: Record<string, unknown> | null;
  posts: Array<Record<string, unknown>>;
  comments: Array<Record<string, unknown>>;
  likes: Array<Record<string, unknown>>;
  bookmarks: Array<Record<string, unknown>>;
  follows: Array<Record<string, unknown>>;
  blocks: Array<Record<string, unknown>>;
}> {
  const db = dbOverride ?? (await getDb());
  const [profileRow] = await db
    .select()
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, userId))
    .limit(1);
  const postRows = await db
    .select()
    .from(posts)
    .where(eq(posts.userId, userId))
    .orderBy(asc(posts.createdAt));
  const commentRows = await db
    .select()
    .from(comments)
    .where(eq(comments.userId, userId))
    .orderBy(asc(comments.createdAt));
  const likeRows = await db
    .select()
    .from(reactions)
    .where(eq(reactions.userId, userId))
    .orderBy(asc(reactions.createdAt));
  const bookmarkRows = await db
    .select()
    .from(bookmarks)
    .where(eq(bookmarks.userId, userId))
    .orderBy(asc(bookmarks.createdAt));
  const followRows = await db
    .select()
    .from(follows)
    .where(or(eq(follows.followerId, userId), eq(follows.followedId, userId)))
    .orderBy(asc(follows.createdAt));
  const blockRows = await db
    .select()
    .from(blocks)
    .where(or(eq(blocks.blockerId, userId), eq(blocks.blockedId, userId)))
    .orderBy(asc(blocks.createdAt));

  return {
    profile: profileRow
      ? {
          handle: profileRow.handle,
          displayName: profileRow.displayName,
          bio: profileRow.bio,
          visibility: profileRow.visibility,
          seenAt: iso(profileRow.seenAt),
          createdAt: profileRow.createdAt.toISOString(),
          updatedAt: profileRow.updatedAt.toISOString(),
        }
      : null,
    posts: postRows.map((row) => ({
      ...row,
      share: row.share,
      // Another person's account id is not part of this user's data.
      verifiedBy: undefined,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      publishedAt: iso(row.publishedAt),
    })),
    comments: commentRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    })),
    likes: likeRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
    bookmarks: bookmarkRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
    follows: followRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
    blocks: blockRows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    })),
  };
}

async function deleteCommunityUserFiles(
  userId: string,
  dbOverride?: Db,
): Promise<void> {
  const db = dbOverride ?? (await getDb());
  await deleteRateLimitKeys(
    [
      `${POST_RATE_LIMIT_KEY_PREFIX}${userId}`,
      `${COMMENT_RATE_LIMIT_KEY_PREFIX}${userId}`,
      `${MODERATION_EDIT_RATE_LIMIT_KEY_PREFIX}${userId}`,
      getReportRateLimitKey(userId),
    ],
    db,
  );
}

registerUserData({
  key: 'community',
  export: (userId, db) => exportCommunityUserData(userId, db),
  deleteFiles: (userId, db) => deleteCommunityUserFiles(userId, db),
});
