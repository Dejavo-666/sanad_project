import 'server-only';
import { and, desc, eq, ne, or, sql } from 'drizzle-orm';
import {
  comments,
  communityProfiles,
  follows,
  posts,
} from '@/db/schema';
import { resolveCommunityDb } from './feed';
import type { SocialServiceOptions } from './social-common';
import { loadAuthorMap } from './view-helpers';
import type { ActivityItem, CommunityAuthor } from './types';

function extractRows<T>(result: unknown): T[] {
  if (
    typeof result === 'object' &&
    result !== null &&
    'rows' in result &&
    Array.isArray((result as { rows: unknown }).rows)
  ) {
    return (result as { rows: T[] }).rows;
  }
  if (Array.isArray(result)) return result as T[];
  return [];
}

export async function getActivityCount(
  userId: string,
  opts: SocialServiceOptions = {},
): Promise<number> {
  const db = await resolveCommunityDb(opts.db);
  const result = await db.execute(sql`
    select count(*)::int as count
    from (
      select 'c:' || c.id as event_key
      from comments c
      join posts p on p.id = c.post_id
      left join comments parent on parent.id = c.parent_comment_id
      where c.user_id <> ${userId}
        and c.status = 'published'
        and c.created_at > coalesce(
          (select seen_at from community_profiles where user_id = ${userId}),
          '-infinity'::timestamptz
        )
        and (p.user_id = ${userId} or parent.user_id = ${userId})
        and not exists (
          select 1 from blocks b
          where (b.blocker_id = ${userId} and b.blocked_id = c.user_id)
             or (b.blocker_id = c.user_id and b.blocked_id = ${userId})
        )
      union
      select 'f:' || f.id as event_key
      from follows f
      where f.followed_id = ${userId}
        and f.follower_id <> ${userId}
        and f.created_at > coalesce(
          (select seen_at from community_profiles where user_id = ${userId}),
          '-infinity'::timestamptz
        )
        and not exists (
          select 1 from blocks b
          where (b.blocker_id = ${userId} and b.blocked_id = f.follower_id)
             or (b.blocker_id = f.follower_id and b.blocked_id = ${userId})
        )
    ) events
  `);
  const rows = extractRows<{ count: number }>(result);
  return Number(rows[0]?.count ?? 0);
}

export async function listActivity(
  userId: string,
  opts: SocialServiceOptions = {},
): Promise<ActivityItem[]> {
  const db = await resolveCommunityDb(opts.db);
  const blockedCondition = sql`not exists (
    select 1 from blocks b
    where (b.blocker_id = ${userId} and b.blocked_id = ${comments.userId})
       or (b.blocker_id = ${comments.userId} and b.blocked_id = ${userId})
  )`;

  const commentRows = await db
    .select({
      id: comments.id,
      actorId: comments.userId,
      postId: comments.postId,
      postTitle: posts.title,
      postUserId: posts.userId,
      parentCommentId: comments.parentCommentId,
      parentUserId: sql<string | null>`(select pc.user_id from comments pc where pc.id = ${comments.parentCommentId})`,
      createdAt: comments.createdAt,
    })
    .from(comments)
    .innerJoin(posts, eq(comments.postId, posts.id))
    .where(
      and(
        ne(comments.userId, userId),
        eq(comments.status, 'published'),
        or(
          eq(posts.userId, userId),
          sql`exists (select 1 from comments pc where pc.id = ${comments.parentCommentId} and pc.user_id = ${userId})`,
        ),
        blockedCondition,
      ),
    )
    .orderBy(desc(comments.createdAt))
    .limit(50);

  const followRows = await db
    .select({
      id: follows.id,
      actorId: follows.followerId,
      createdAt: follows.createdAt,
    })
    .from(follows)
    .where(
      and(
        eq(follows.followedId, userId),
        ne(follows.followerId, userId),
        sql`not exists (
          select 1 from blocks b
          where (b.blocker_id = ${userId} and b.blocked_id = ${follows.followerId})
             or (b.blocker_id = ${follows.followerId} and b.blocked_id = ${userId})
        )`,
      ),
    )
    .orderBy(desc(follows.createdAt))
    .limit(50);

  const actorIds = [
    ...commentRows.map((row) => row.actorId),
    ...followRows.map((row) => row.actorId),
  ];
  const authorMap = await loadAuthorMap(db, actorIds);
  const fallbackAuthor: CommunityAuthor = { handle: 'unknown', displayName: '' };
  const items: ActivityItem[] = [];
  for (const row of commentRows) {
    const isReply = row.parentCommentId !== null && row.parentUserId === userId;
    items.push({
      id: `comment:${row.id}`,
      type: isReply ? 'reply' : 'comment',
      actor: authorMap.get(row.actorId) ?? fallbackAuthor,
      postId: row.postId,
      postTitle: row.postTitle,
      createdAt: row.createdAt.toISOString(),
    });
  }
  for (const row of followRows) {
    items.push({
      id: `follow:${row.id}`,
      type: 'follow',
      actor: authorMap.get(row.actorId) ?? fallbackAuthor,
      postId: null,
      postTitle: null,
      createdAt: row.createdAt.toISOString(),
    });
  }
  items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return items.slice(0, 50);
}

export async function markActivitySeen(
  userId: string,
  opts: SocialServiceOptions = {},
): Promise<void> {
  const db = await resolveCommunityDb(opts.db);
  const now = opts.now ?? new Date();
  await db
    .update(communityProfiles)
    .set({ seenAt: now, updatedAt: now })
    .where(eq(communityProfiles.userId, userId));
}
