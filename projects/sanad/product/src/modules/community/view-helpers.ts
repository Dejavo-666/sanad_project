import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  bookmarks,
  comments,
  communityPostMedia,
  communityProfiles,
  follows,
  posts,
  reactions,
  uploads,
} from '@/db/schema';
import type { TrustLevel } from '@/db/schema';
import { isVerifiedHashValid } from '@/modules/moderation/verify-hash';
import { getUploadThumbUrl, getUploadUrl } from '@/modules/uploads/types';
import { visibleCommentsWhere } from './feed';
import type {
  AuthorModerationInfo,
  CommunityAuthor,
  CommunityMediaView,
  CommunityPostCardView,
  ModerationReason,
  PostSection,
  ShareOutcome,
  ShareSnapshot,
} from './types';
import { SHARE_OUTCOMES } from './types';

export type PostRow = typeof posts.$inferSelect;

export function derivePostAuthorStatus(
  row: PostRow,
): 'checking' | 'waiting' | 'published' | 'limited' | 'rejected' | 'removed' | 'held' {
  if (row.heldAt !== null) return 'held';
  if (row.status === 'pending') {
    return row.moderationReason !== null ? 'waiting' : 'checking';
  }
  return row.status;
}

export function derivePostAuthorModeration(
  row: PostRow,
): AuthorModerationInfo {
  const reason = (row.moderationReason ?? null) as ModerationReason | null;
  return {
    status: derivePostAuthorStatus(row),
    reason,
    canEdit: row.status !== 'removed',
    canRequestReview:
      (row.status === 'rejected' || row.status === 'limited') &&
      row.reviewRequestedAt === null,
    reviewRequested: row.reviewRequestedAt !== null,
  };
}

export function effectivePostTrust(row: PostRow): TrustLevel {
  if (isVerifiedHashValid(row)) return row.trust;
  return row.trust === 'expert' ? 'community' : row.trust;
}

export function isPostVerifiedRow(row: PostRow): boolean {
  return isVerifiedHashValid(row);
}

export function parseShareSnapshot(value: unknown): ShareSnapshot | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }
  return value as ShareSnapshot;
}

export function asShareOutcome(value: unknown): ShareOutcome | null {
  return typeof value === 'string' &&
    (SHARE_OUTCOMES as readonly string[]).includes(value)
    ? (value as ShareOutcome)
    : null;
}

export async function loadAuthorMap(
  db: Db,
  userIds: readonly string[],
): Promise<Map<string, CommunityAuthor>> {
  const unique = Array.from(new Set(userIds.filter(Boolean)));
  if (unique.length === 0) return new Map();
  const rows = await db
    .select({
      userId: communityProfiles.userId,
      handle: communityProfiles.handle,
      displayName: communityProfiles.displayName,
    })
    .from(communityProfiles)
    .where(inArray(communityProfiles.userId, unique));
  return new Map(
    rows.map((row) => [
      row.userId,
      { handle: row.handle, displayName: row.displayName },
    ]),
  );
}

export async function loadMediaMap(
  db: Db,
  postIds: readonly string[],
): Promise<Map<string, CommunityMediaView[]>> {
  const unique = Array.from(new Set(postIds.filter(Boolean)));
  const result = new Map<string, CommunityMediaView[]>();
  if (unique.length === 0) return result;
  const rows = await db
    .select({
      id: communityPostMedia.id,
      postId: communityPostMedia.postId,
      role: communityPostMedia.role,
      position: communityPostMedia.position,
      uploadId: uploads.id,
      mime: uploads.mime,
      width: uploads.width,
      height: uploads.height,
      thumbKey: uploads.thumbKey,
    })
    .from(communityPostMedia)
    .innerJoin(uploads, eq(communityPostMedia.uploadId, uploads.id))
    .where(inArray(communityPostMedia.postId, unique))
    .orderBy(
      asc(communityPostMedia.postId),
      asc(communityPostMedia.role),
      asc(communityPostMedia.position),
      asc(communityPostMedia.createdAt),
    );
  for (const row of rows) {
    const list = result.get(row.postId) ?? [];
    list.push({
      id: row.id,
      role: row.role,
      position: row.position,
      url: getUploadUrl(row.uploadId),
      thumbUrl: row.thumbKey ? getUploadThumbUrl(row.uploadId) : null,
      mime: row.mime,
      width: row.width,
      height: row.height,
    });
    result.set(row.postId, list);
  }
  return result;
}

export type PostCounts = {
  likeCount: number;
  commentCount: number;
  liked: boolean;
  bookmarked: boolean;
  followingAuthor: boolean;
};

export async function loadPostCounts(
  db: Db,
  viewerId: string,
  rows: readonly PostRow[],
): Promise<Map<string, PostCounts>> {
  const result = new Map<string, PostCounts>();
  if (rows.length === 0) return result;
  const postIds = rows.map((row) => row.id);
  const authorIds = Array.from(new Set(rows.map((row) => row.userId)));

  const [likeRows, commentRows, likedRows, bookmarkRows, followRows] =
    await Promise.all([
      db
        .select({
          postId: reactions.postId,
          count: sql<number>`count(*)::int`,
        })
        .from(reactions)
        .where(
          and(
            inArray(reactions.postId, postIds),
            eq(reactions.kind, 'helpful'),
          ),
        )
        .groupBy(reactions.postId),
      db
        .select({
          postId: comments.postId,
          count: sql<number>`count(*)::int`,
        })
        .from(comments)
        .where(
          and(
            inArray(comments.postId, postIds),
            visibleCommentsWhere(viewerId),
          ),
        )
        .groupBy(comments.postId),
      db
        .select({ postId: reactions.postId })
        .from(reactions)
        .where(
          and(
            eq(reactions.userId, viewerId),
            eq(reactions.kind, 'helpful'),
            inArray(reactions.postId, postIds),
          ),
        ),
      db
        .select({ targetId: bookmarks.targetId })
        .from(bookmarks)
        .where(
          and(
            eq(bookmarks.userId, viewerId),
            eq(bookmarks.targetType, 'post'),
            inArray(bookmarks.targetId, postIds),
          ),
        ),
      db
        .select({ followedId: follows.followedId })
        .from(follows)
        .where(
          and(
            eq(follows.followerId, viewerId),
            inArray(follows.followedId, authorIds),
          ),
        ),
    ]);

  const likeCounts = new Map(
    likeRows.map((row) => [row.postId, Number(row.count)]),
  );
  const commentCounts = new Map(
    commentRows.map((row) => [row.postId, Number(row.count)]),
  );
  const likedIds = new Set(likedRows.map((row) => row.postId));
  const bookmarkedIds = new Set(bookmarkRows.map((row) => row.targetId));
  const followingIds = new Set(followRows.map((row) => row.followedId));

  for (const row of rows) {
    result.set(row.id, {
      likeCount: likeCounts.get(row.id) ?? 0,
      commentCount: commentCounts.get(row.id) ?? 0,
      liked: likedIds.has(row.id),
      bookmarked: bookmarkedIds.has(row.id),
      followingAuthor: followingIds.has(row.userId),
    });
  }
  return result;
}

export function postSnippet(row: PostRow): string {
  const share = parseShareSnapshot(row.share);
  let source = '';
  if (row.kind === 'project') {
    source = typeof share?.description === 'string' ? share.description : '';
  } else if (row.kind === 'video') {
    source = row.videoDescription ?? '';
  } else {
    source = row.body;
  }
  const cleaned = source.replace(/\s+/g, ' ').trim();
  if (!cleaned) return row.title;
  return cleaned.length > 180 ? `${cleaned.slice(0, 179).trimEnd()}…` : cleaned;
}

export function buildSections(row: PostRow, share: ShareSnapshot | null): PostSection[] {
  const sections: PostSection[] = [];
  if (row.kind === 'video') {
    sections.push({ key: 'video' });
    return sections;
  }
  if (row.kind === 'tip' || row.kind === 'progress') {
    if (row.body.trim() || (share && 'description' in share && share.description)) {
      sections.push({ key: 'description' });
    }
    return sections;
  }
  sections.push({ key: 'result' });
  const ordered = [
    'description',
    'beforePhotos',
    'afterPhotos',
    'steps',
    'tools',
    'problems',
    'notes',
    'product',
    'facts',
  ] as const;
  if (share) {
    const shareRecord = share as Record<string, unknown>;
    for (const key of ordered) {
      if (key in share && shareRecord[key] !== undefined) {
        sections.push({ key });
      }
    }
  }
  return sections;
}

export function toPostCardView(
  row: PostRow,
  authorMap: Map<string, CommunityAuthor>,
  mediaMap: Map<string, CommunityMediaView[]>,
  counts: PostCounts,
  extras?: {
    verified?: boolean;
    trust?: TrustLevel;
    authorStatus?: CommunityPostCardView['authorStatus'];
    moderation?: CommunityPostCardView['moderation'];
  },
): CommunityPostCardView {
  const verified = extras?.verified ?? isVerifiedHashValid(row);
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    snippet: postSnippet(row),
    author: authorMap.get(row.userId) ?? { handle: 'unknown', displayName: '' },
    categorySlug: row.categorySlug,
    locale: row.locale,
    status: row.status,
    trust:
      extras?.trust ??
      (verified
        ? row.trust
        : row.trust === 'expert'
          ? 'community'
          : row.trust),
    createdAt: row.createdAt.toISOString(),
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    likeCount: counts.likeCount,
    commentCount: counts.commentCount,
    liked: counts.liked,
    bookmarked: counts.bookmarked,
    followingAuthor: counts.followingAuthor,
    media: mediaMap.get(row.id) ?? [],
    verified,
    ...(extras?.authorStatus ? { authorStatus: extras.authorStatus } : {}),
    ...(extras?.moderation ? { moderation: extras.moderation } : {}),
  };
}

export async function toCardViews(
  db: Db,
  viewerId: string,
  rows: readonly PostRow[],
): Promise<CommunityPostCardView[]> {
  if (rows.length === 0) return [];
  const [authorMap, mediaMap, countsMap] = await Promise.all([
    loadAuthorMap(db, rows.map((row) => row.userId)),
    loadMediaMap(db, rows.map((row) => row.id)),
    loadPostCounts(db, viewerId, rows),
  ]);
  const fallbackCounts: PostCounts = {
    likeCount: 0,
    commentCount: 0,
    liked: false,
    bookmarked: false,
    followingAuthor: false,
  };
  return rows.map((row) => {
    const verified = isVerifiedHashValid(row);
    return toPostCardView(
      row,
      authorMap,
      mediaMap,
      countsMap.get(row.id) ?? fallbackCounts,
      {
        verified,
        trust: verified
          ? row.trust
          : row.trust === 'expert'
            ? 'community'
            : row.trust,
        authorStatus:
          row.userId === viewerId ? derivePostAuthorStatus(row) : undefined,
        moderation:
          row.userId === viewerId ? derivePostAuthorModeration(row) : undefined,
      },
    );
  });
}
