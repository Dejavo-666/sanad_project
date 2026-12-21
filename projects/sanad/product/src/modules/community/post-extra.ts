import 'server-only';
import { and, desc, eq, inArray } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { follows, posts } from '@/db/schema';
import { resolveCommunityDb, visiblePostsWhere } from './feed';
import { toCardViews } from './view-helpers';
import type { CommunityPostCardView } from './types';

export async function listProfilePosts(
  viewerId: string,
  authorUserId: string,
  opts: { db?: Db; limit?: number } = {},
): Promise<CommunityPostCardView[]> {
  const db = await resolveCommunityDb(opts.db);
  const ownView = viewerId === authorUserId;
  const rows = await db
    .select()
    .from(posts)
    .where(
      and(
        eq(posts.userId, authorUserId),
        ...(ownView
          ? []
          : [inArray(posts.status, ['published', 'limited'])]),
        visiblePostsWhere(viewerId),
      ),
    )
    .orderBy(desc(posts.publishedAt), desc(posts.id))
    .limit(opts.limit ?? 50);
  return toCardViews(db, viewerId, rows);
}

export async function listHomePosts(
  viewerId: string,
  limit = 3,
  opts: { db?: Db } = {},
): Promise<CommunityPostCardView[]> {
  const db = await resolveCommunityDb(opts.db);
  const rows = await db
    .select()
    .from(posts)
    .where(and(visiblePostsWhere(viewerId)!, eq(posts.status, 'published')))
    .orderBy(desc(posts.publishedAt), desc(posts.id))
    .limit(Math.max(1, Math.min(10, limit)));
  return toCardViews(db, viewerId, rows);
}

export async function listOwnProjectPosts(
  userId: string,
  opts: { db?: Db } = {},
): Promise<Array<{ id: string; title: string }>> {
  const db = await resolveCommunityDb(opts.db);
  const rows = await db
    .select({ id: posts.id, title: posts.title })
    .from(posts)
    .where(and(eq(posts.userId, userId), eq(posts.kind, 'project')))
    .orderBy(desc(posts.createdAt), desc(posts.id))
    .limit(50);
  return rows;
}

export async function listFollowingIds(
  viewerId: string,
  opts: { db?: Db } = {},
): Promise<string[]> {
  const db = await resolveCommunityDb(opts.db);
  const rows = await db
    .select({ followedId: follows.followedId })
    .from(follows)
    .where(eq(follows.followerId, viewerId));
  return rows.map((row) => row.followedId);
}
