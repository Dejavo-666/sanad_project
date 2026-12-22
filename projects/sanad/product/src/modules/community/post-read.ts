import 'server-only';
import { and, asc, desc, eq, sql, type SQL } from 'drizzle-orm';
// FeedQuery is defined in schemas.ts alongside the other Zod request shapes.
import type { Db } from '@/db/client';
import { posts, userProfiles, type UserRole } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { listComments } from './comments';
import {
  canView,
  resolveCommunityDb,
  visiblePostsWhere,
} from './feed';
import { listActivity } from './social';
import { searchCommunityPostRows } from './search-provider';
import {
  buildSections,
  derivePostAuthorModeration,
  isPostVerifiedRow,
  loadAuthorMap,
  loadMediaMap,
  loadPostCounts,
  parseShareSnapshot,
  asShareOutcome,
  toCardViews,
  type PostRow,
} from './view-helpers';
import type { FeedQuery } from './schemas';
import type {
  ActivityItem,
  CommunityPostDetailView,
  FeedResult,
  FeedTab,
  TimelineEntry,
} from './types';
import { POST_PAGE_SIZE } from './types';

export type PostReadOptions = {
  db?: Db;
  role?: UserRole;
};

type ListFilters = {
  tab?: FeedTab;
  category?: string;
  kind?: string;
  q?: string;
  cursor?: string;
  limit?: number;
};

type CursorPayload = { t: string; i: string };

function encodeCursor(date: Date, id: string): string {
  return Buffer.from(JSON.stringify({ t: date.toISOString(), i: id }), 'utf8').toString(
    'base64url',
  );
}

function decodeCursor(raw: string): CursorPayload {
  let parsed: Partial<CursorPayload>;
  try {
    parsed = JSON.parse(
      Buffer.from(raw, 'base64url').toString('utf8'),
    ) as Partial<CursorPayload>;
  } catch {
    throw new AppError('bad_request', 400, { detail: 'invalid_cursor' });
  }
  if (
    typeof parsed.t === 'string' &&
    typeof parsed.i === 'string' &&
    !Number.isNaN(Date.parse(parsed.t))
  ) {
    return { t: parsed.t, i: parsed.i };
  }
  throw new AppError('bad_request', 400, { detail: 'invalid_cursor' });
}

async function resolveRole(
  db: Db,
  viewerId: string,
  explicit?: UserRole,
): Promise<UserRole> {
  if (explicit) return explicit;
  const [row] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, viewerId))
    .limit(1);
  return row?.role ?? 'user';
}

function timelineEntry(row: PostRow): TimelineEntry {
  const share = parseShareSnapshot(row.share);
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    body: row.body,
    status: row.status,
    outcome: asShareOutcome(share?.outcome),
    createdAt: row.createdAt.toISOString(),
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
  };
}

async function loadTimeline(
  db: Db,
  viewerId: string,
  row: PostRow,
): Promise<TimelineEntry[]> {
  if (row.kind !== 'project' && row.kind !== 'progress') return [];
  const rootId = row.kind === 'progress' && row.parentPostId ? row.parentPostId : row.id;
  const [root] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, rootId))
    .limit(1);
  if (!root) return [timelineEntry(row)];
  if (!(await canView(viewerId, root, { db }))) {
    return [];
  }
  const children = await db
    .select()
    .from(posts)
    .where(
      and(
        eq(posts.parentPostId, root.id),
        visiblePostsWhere(viewerId),
      ),
    )
    .orderBy(asc(posts.createdAt), asc(posts.id));
  const ordered = [root, ...children.filter((child) => child.id !== root.id)];
  return ordered.map(timelineEntry);
}

export async function getPostDetail(
  viewerId: string,
  postId: string,
  opts: PostReadOptions = {},
): Promise<CommunityPostDetailView> {
  const db = await resolveCommunityDb(opts.db);
  const [row] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!row) throw new AppError('not_found', 404);
  const role = await resolveRole(db, viewerId, opts.role);
  const isAdmin = role === 'admin';
  const isOwner = viewerId === row.userId;
  // Reviewers decide on waiting and held posts, so they can open those.
  const reviewerDecides =
    role === 'reviewer' && (row.status === 'pending' || row.heldAt !== null);
  if (!isOwner && !isAdmin && !reviewerDecides) {
    const visible = await canView(viewerId, row, { db, actorRole: role });
    if (!visible) throw new AppError('not_found', 404);
  }

  const [authorMap, mediaMap, countsMap, comments] = await Promise.all([
    loadAuthorMap(db, [row.userId]),
    loadMediaMap(db, [row.id]),
    loadPostCounts(db, viewerId, [row]),
    listComments(db, viewerId, row.id, row.userId),
  ]);
  const counts = countsMap.get(row.id) ?? {
    likeCount: 0,
    commentCount: 0,
    liked: false,
    bookmarked: false,
    followingAuthor: false,
  };
  const share = parseShareSnapshot(row.share) ?? {
    title: row.title,
    outcome: 'running' as const,
  };
  const verified = isPostVerifiedRow(row);
  const detail: CommunityPostDetailView = {
    id: row.id,
    kind: row.kind,
    title: row.title,
    snippet: row.title,
    author: authorMap.get(row.userId) ?? { handle: 'unknown', displayName: '' },
    categorySlug: row.categorySlug,
    locale: row.locale,
    status: row.status,
    trust:
      verified ? row.trust : row.trust === 'expert' ? 'community' : row.trust,
    createdAt: row.createdAt.toISOString(),
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    likeCount: counts.likeCount,
    commentCount: counts.commentCount,
    liked: counts.liked,
    bookmarked: counts.bookmarked,
    followingAuthor: counts.followingAuthor,
    media: mediaMap.get(row.id) ?? [],
    body: row.body,
    share,
    videoDescription: row.videoDescription,
    sections: buildSections(row, share),
    timeline: await loadTimeline(db, viewerId, row),
    comments,
    isOwner,
    canModerate: (isAdmin || role === 'reviewer') && !isOwner,
    canVerify:
      (isAdmin || role === 'reviewer') &&
      !isOwner &&
      row.kind === 'project' &&
      row.status === 'published' &&
      row.heldAt === null,
    verified,
    version: row.version,
  };
  if (isOwner) {
    detail.moderation = derivePostAuthorModeration(row);
    detail.reviewRequestedAt = row.reviewRequestedAt
      ? row.reviewRequestedAt.toISOString()
      : null;
    detail.projectId = row.projectId;
  }
  return detail;
}

export async function listFeed(
  viewerId: string,
  filters: ListFilters = {},
  opts: PostReadOptions = {},
): Promise<FeedResult> {
  const db = await resolveCommunityDb(opts.db);
  const tab: FeedTab = filters.tab ?? 'newest';
  const pageSize = Math.max(1, Math.min(50, filters.limit ?? POST_PAGE_SIZE));
  const role = await resolveRole(db, viewerId, opts.role);

  if (tab === 'activity') {
    const activity: ActivityItem[] = await listActivity(viewerId, { db });
    return { items: [], nextCursor: null, activity };
  }

  const q = typeof filters.q === 'string' ? filters.q.trim() : '';

  if (tab === 'pending') {
    if (role !== 'admin' && role !== 'reviewer') {
      throw new AppError('forbidden', 403, { detail: 'admin_only' });
    }
    if (q) {
      const before = filters.cursor ? decodeCursor(filters.cursor) : undefined;
      const rows = await searchCommunityPostRows(
        { id: viewerId, locale: 'en' },
        q,
        pageSize + 1,
        {
          db,
          tab,
          category: filters.category,
          kind: filters.kind,
          order: 'created',
          before,
        },
      );
      const hasMore = rows.length > pageSize;
      const pageRows = rows.slice(0, pageSize);
      const last = pageRows.at(-1);
      return {
        items: await toCardViews(db, viewerId, pageRows),
        nextCursor: hasMore && last ? encodeCursor(last.createdAt, last.id) : null,
      };
    }
    const conditions: SQL[] = [eq(posts.status, 'pending')];
    if (filters.category) conditions.push(eq(posts.categorySlug, filters.category));
    if (filters.kind) conditions.push(sql`${posts.kind} = ${filters.kind}`);
    if (filters.cursor) {
      const cursor = decodeCursor(filters.cursor);
      conditions.push(
        sql`(${posts.createdAt}, ${posts.id}) < (${cursor.t}::timestamptz, ${cursor.i})`,
      );
    }
    const rows = await db
      .select()
      .from(posts)
      .where(and(...conditions))
      .orderBy(desc(posts.createdAt), desc(posts.id))
      .limit(pageSize + 1);
    const hasMore = rows.length > pageSize;
    const pageRows = rows.slice(0, pageSize);
    const last = pageRows.at(-1);
    return {
      items: await toCardViews(db, viewerId, pageRows),
      nextCursor: hasMore && last ? encodeCursor(last.createdAt, last.id) : null,
    };
  }

  if (q) {
    const before = filters.cursor ? decodeCursor(filters.cursor) : undefined;
    const rows = await searchCommunityPostRows(
      { id: viewerId, locale: 'en' },
      q,
      pageSize + 1,
      {
        db,
        tab,
        category: filters.category,
        kind: filters.kind,
        order: 'published',
        before,
      },
    );
    const hasMore = rows.length > pageSize;
    const pageRows = rows.slice(0, pageSize);
    const last = pageRows.at(-1);
    return {
      items: await toCardViews(db, viewerId, pageRows),
      nextCursor:
        hasMore && last && last.publishedAt
          ? encodeCursor(last.publishedAt, last.id)
          : null,
    };
  }

  const conditions: SQL[] = [
    visiblePostsWhere(viewerId)!,
    eq(posts.status, 'published'),
  ];
  if (filters.category) conditions.push(eq(posts.categorySlug, filters.category));
  if (filters.kind) conditions.push(sql`${posts.kind} = ${filters.kind}`);
  if (tab === 'following') {
    conditions.push(
      sql`exists (select 1 from follows _feed_follow where _feed_follow.follower_id = ${viewerId} and _feed_follow.followed_id = ${posts.userId})`,
    );
  }
  if (filters.cursor) {
    const cursor = decodeCursor(filters.cursor);
    conditions.push(
      sql`(${posts.publishedAt}, ${posts.id}) < (${cursor.t}::timestamptz, ${cursor.i})`,
    );
  }
  const rows = await db
    .select()
    .from(posts)
    .where(and(...conditions))
    .orderBy(desc(posts.publishedAt), desc(posts.id))
    .limit(pageSize + 1);
  const hasMore = rows.length > pageSize;
  const pageRows = rows.slice(0, pageSize);
  const last = pageRows.at(-1);
  return {
    items: await toCardViews(db, viewerId, pageRows),
    nextCursor:
      hasMore && last && last.publishedAt
        ? encodeCursor(last.publishedAt, last.id)
        : null,
  };
}

export async function listPublishedPosts(
  viewerId: string,
  filters: ListFilters = {},
  opts: PostReadOptions = {},
): Promise<FeedResult> {
  return listFeed(viewerId, { ...filters, tab: 'newest' }, opts);
}

export async function getPostForModeration(
  postId: string,
  opts: { db?: Db } = {},
): Promise<PostRow | null> {
  const db = await resolveCommunityDb(opts.db);
  const [row] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  return row ?? null;
}

export async function getFeed(
  viewerId: string,
  query: FeedQuery = {},
  opts: PostReadOptions = {},
): Promise<FeedResult> {
  return listFeed(
    viewerId,
    {
      tab: query.tab ?? 'newest',
      category: query.category,
      kind: query.kind,
      q: query.q,
      cursor: query.cursor,
      limit: query.limit,
    },
    opts,
  );
}
