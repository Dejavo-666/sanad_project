import 'server-only';
import { and, eq, inArray, isNull, or, sql, type SQL } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  blocks,
  comments,
  communityProfiles,
  follows,
  posts,
  userProfiles,
  type PostAudience,
  type PostStatus,
  type ProfileVisibility,
  type UserRole,
} from '@/db/schema';

export async function resolveCommunityDb(db?: Db): Promise<Db> {
  if (db) return db;
  const remembered = (globalThis as { __sanadActiveTestDb__?: Db })
    .__sanadActiveTestDb__;
  return remembered ?? (await getDb());
}

export type ViewablePost = {
  userId: string;
  status: PostStatus;
  heldAt?: Date | string | null;
  audience?: PostAudience | null;
  authorVisibility?: ProfileVisibility | null;
  visibility?: ProfileVisibility | null;
  profileVisibility?: ProfileVisibility | null;
};

export type CanViewOptions = {
  db?: Db;
  actorRole?: UserRole;
  viewerIsAdmin?: boolean;
  profileVisibility?: ProfileVisibility | null;
  blocked?: boolean;
  follows?: boolean;
};

/**
 * SQL twin of canView(). Used by every query that lists posts so a pending,
 * rejected, hidden, blocked or followers-only post never leaks.
 */
export function visiblePostsWhere(viewerId: string): SQL | undefined {
  return or(
    eq(posts.userId, viewerId),
    sql`exists (select 1 from user_profiles _viewer where _viewer.user_id = ${viewerId} and _viewer.role = 'admin')`,
    and(
      inArray(posts.status, ['published', 'limited']),
      isNull(posts.heldAt),
      sql`not exists (
        select 1 from blocks _viewer_block
        where (_viewer_block.blocker_id = ${viewerId} and _viewer_block.blocked_id = ${posts.userId})
           or (_viewer_block.blocker_id = ${posts.userId} and _viewer_block.blocked_id = ${viewerId})
      )`,
      sql`exists (
        select 1 from community_profiles _author_profile
        where _author_profile.user_id = ${posts.userId}
          and _author_profile.visibility in ('everyone', 'followers')
      )`,
      or(
        and(
          eq(posts.audience, 'everyone'),
          sql`exists (
            select 1 from community_profiles _everyone_profile
            where _everyone_profile.user_id = ${posts.userId}
              and _everyone_profile.visibility = 'everyone'
          )`,
        ),
        sql`exists (
          select 1 from follows _viewer_follow
          where _viewer_follow.follower_id = ${viewerId}
            and _viewer_follow.followed_id = ${posts.userId}
        )`,
      ),
    ),
  );
}

export function visibleCommentsWhere(viewerId: string): SQL | undefined {
  return or(
    and(
      eq(comments.status, 'published'),
      sql`not exists (
        select 1 from blocks _comment_block
        where (_comment_block.blocker_id = ${viewerId} and _comment_block.blocked_id = ${comments.userId})
           or (_comment_block.blocker_id = ${comments.userId} and _comment_block.blocked_id = ${viewerId})
      )`,
    ),
    eq(comments.userId, viewerId),
  );
}

export async function canView(
  viewerId: string,
  post: ViewablePost,
  options: CanViewOptions = {},
): Promise<boolean> {
  if (!viewerId || !post) {
    return false;
  }
  if (viewerId === post.userId) {
    return true;
  }

  const db = await resolveCommunityDb(options.db);
  let isAdmin =
    options.viewerIsAdmin ?? (options.actorRole === 'admin');
  if (!isAdmin) {
    const [viewerProfile] = await db
      .select({ role: userProfiles.role })
      .from(userProfiles)
      .where(eq(userProfiles.userId, viewerId))
      .limit(1);
    isAdmin = viewerProfile?.role === 'admin';
  }
  if (isAdmin) {
    return true;
  }

  if (post.heldAt !== null && post.heldAt !== undefined) {
    return false;
  }
  if (post.status !== 'published' && post.status !== 'limited') {
    return false;
  }

  let blocked = options.blocked;
  if (blocked === undefined) {
    const [blockRow] = await db
      .select({ id: blocks.id })
      .from(blocks)
      .where(
        or(
          and(eq(blocks.blockerId, viewerId), eq(blocks.blockedId, post.userId)),
          and(eq(blocks.blockerId, post.userId), eq(blocks.blockedId, viewerId)),
        ),
      )
      .limit(1);
    blocked = Boolean(blockRow);
  }
  if (blocked) {
    return false;
  }

  let visibility =
    options.profileVisibility ??
    post.authorVisibility ??
    post.visibility ??
    post.profileVisibility;
  if (visibility === undefined) {
    const [profile] = await db
      .select({ visibility: communityProfiles.visibility })
      .from(communityProfiles)
      .where(eq(communityProfiles.userId, post.userId))
      .limit(1);
    visibility = profile?.visibility ?? null;
  }
  if (visibility === null || visibility === 'nobody') {
    return false;
  }

  let followsAuthor = options.follows;
  if (followsAuthor === undefined) {
    const [followRow] = await db
      .select({ id: follows.id })
      .from(follows)
      .where(
        and(
          eq(follows.followerId, viewerId),
          eq(follows.followedId, post.userId),
        ),
      )
      .limit(1);
    followsAuthor = Boolean(followRow);
  }

  if ((post.audience ?? 'everyone') === 'everyone' && visibility === 'everyone') {
    return true;
  }
  return Boolean(followsAuthor);
}

export function isBlockedBetween(
  db: Db,
  firstUserId: string,
  secondUserId: string,
): Promise<boolean> {
  if (!firstUserId || !secondUserId || firstUserId === secondUserId) {
    return Promise.resolve(false);
  }
  return db
    .select({ id: blocks.id })
    .from(blocks)
    .where(
      or(
        and(
          eq(blocks.blockerId, firstUserId),
          eq(blocks.blockedId, secondUserId),
        ),
        and(
          eq(blocks.blockerId, secondUserId),
          eq(blocks.blockedId, firstUserId),
        ),
      ),
    )
    .limit(1)
    .then((rows) => rows.length > 0);
}

export function hasBlocked(
  db: Db,
  blockerId: string,
  blockedId: string,
): Promise<boolean> {
  return db
    .select({ id: blocks.id })
    .from(blocks)
    .where(and(eq(blocks.blockerId, blockerId), eq(blocks.blockedId, blockedId)))
    .limit(1)
    .then((rows) => rows.length > 0);
}

export function followExists(
  db: Db,
  followerId: string,
  followedId: string,
): Promise<boolean> {
  return db
    .select({ id: follows.id })
    .from(follows)
    .where(
      and(
        eq(follows.followerId, followerId),
        eq(follows.followedId, followedId),
      ),
    )
    .limit(1)
    .then((rows) => rows.length > 0);
}
