import 'server-only';
import { and, desc, eq, sql, type SQL } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { posts } from '@/db/schema';
import {
  buildSnippet,
  finalizeProviderHits,
  resolveCaller,
  resolveDefaultDb,
  SEARCH_WEIGHTS,
  type CandidateHit,
} from '@/modules/search/ranking';
import type {
  Hit,
  ParsedQuery,
  SearchCaller,
  SearchProvider,
  SearchProviderContext,
  SearchUser,
} from '@/modules/search/types';
import { isVerifiedHashValid } from '@/modules/moderation/verify-hash';
import { visiblePostsWhere } from './feed';
import { postSnippet, type PostRow } from './view-helpers';

export type CommunitySearchOptions = {
  db?: Db;
  tab?: 'newest' | 'following' | 'pending' | 'activity';
  category?: string;
  kind?: string;
  onlyMine?: boolean;
  before?: { t: string; i: string };
  order?: 'relevance' | 'published' | 'created';
};

function callerIdOf(user: SearchCaller | SearchUser | string | { id: string }): string {
  if (typeof user === 'string') return user;
  return user.id;
}

function callerLocaleOf(
  user: SearchCaller | SearchUser | string | { id: string; locale?: 'en' | 'ar' },
): 'en' | 'ar' {
  if (typeof user === 'string') return 'en';
  if ('locale' in user && (user.locale === 'ar' || user.locale === 'en')) {
    return user.locale;
  }
  if ('profile' in user && user.profile?.locale === 'ar') return 'ar';
  return 'en';
}

export async function searchCommunityPostRows(
  caller: SearchCaller | SearchUser | string | { id: string; locale?: 'en' | 'ar' },
  query: string,
  limit = 10,
  opts: CommunitySearchOptions = {},
): Promise<PostRow[]> {
  const cleaned = typeof query === 'string' ? query.trim() : '';
  if (!cleaned) return [];
  const boundedLimit = Math.min(100, Math.floor(limit));
  if (!Number.isFinite(boundedLimit) || boundedLimit <= 0) return [];
  const db = opts.db ?? (await resolveDefaultDb());
  const callerId = callerIdOf(caller);
  const pending = opts.tab === 'pending';
  const shareText = sql<string>`coalesce(
    jsonb_path_query_array(${posts.share}, '$.** ? (@.type() == "string")')::text,
    ''
  )`;
  const documentText = sql<string>`coalesce(${posts.title}, '') || ' ' || coalesce(${posts.body}, '') || ' ' || ${shareText} || ' ' || coalesce(${posts.videoDescription}, '')`;
  const document = sql`to_tsvector('simple', sanad_search_normalize(${documentText}))`;
  const plainQuery = sql`plainto_tsquery('simple', sanad_search_normalize(${cleaned}))`;
  const rank = sql<number>`ts_rank_cd(${document}, ${plainQuery})`;
  const conditions: SQL[] = [
    visiblePostsWhere(callerId)!,
    eq(posts.status, pending ? 'pending' : 'published'),
    sql`${document} @@ ${plainQuery}`,
  ];
  if (opts.category) {
    conditions.push(eq(posts.categorySlug, opts.category));
  }
  if (opts.kind) {
    conditions.push(sql`${posts.kind} = ${opts.kind}`);
  }
  if (opts.tab === 'following') {
    conditions.push(
      sql`exists (select 1 from follows _search_follow where _search_follow.follower_id = ${callerId} and _search_follow.followed_id = ${posts.userId})`,
    );
  }
  if (opts.onlyMine) {
    conditions.push(eq(posts.userId, callerId));
  }
  if (opts.before && opts.order === 'created') {
    conditions.push(
      sql`(${posts.createdAt}, ${posts.id}) < (${opts.before.t}::timestamptz, ${opts.before.i})`,
    );
  } else if (opts.before && opts.order === 'published') {
    conditions.push(
      sql`(${posts.publishedAt}, ${posts.id}) < (${opts.before.t}::timestamptz, ${opts.before.i})`,
    );
  }
  const orderBy: SQL[] =
    opts.order === 'published'
      ? [desc(posts.publishedAt), desc(posts.id)]
      : opts.order === 'created'
        ? [desc(posts.createdAt), desc(posts.id)]
        : [desc(rank), desc(posts.publishedAt), desc(posts.id)];
  const rows = await db
    .select({ post: posts, rank })
    .from(posts)
    .where(and(...conditions))
    .orderBy(...orderBy)
    .limit(boundedLimit);
  return rows.map((row) => row.post);
}

async function searchCommunity(
  user: SearchCaller | SearchUser | string,
  q: ParsedQuery,
  limit: number,
  ctx?: SearchProviderContext,
): Promise<Hit[]> {
  const caller = resolveCaller(user);
  const db = await resolveDefaultDb(ctx?.db);
  const filters = ctx?.filters ?? { onlyMine: false, sort: 'best' as const };
  const searchText =
    (typeof q.cleaned === 'string' && q.cleaned.trim()) ||
    (typeof q.text === 'string' && q.text.trim()) ||
    (Array.isArray(q.words) ? q.words.join(' ').trim() : '');
  if (!searchText) return [];

  const rows = await searchCommunityPostRows(
    { id: caller.id, locale: caller.locale },
    searchText,
    Math.max(limit * 2, limit),
    {
      db,
      category: ctx?.filters.category,
      onlyMine: ctx?.filters.onlyMine,
    },
  );
  const verifiedCandidates: CandidateHit[] = [];
  const otherCandidates: CandidateHit[] = [];
  rows.forEach((row, index) => {
    const verified = isVerifiedHashValid(row);
    const candidate: CandidateHit = {
      key: `community:${row.id}`,
      type: 'community',
      title: row.title,
      snippet: buildSnippet(postSnippet(row), [searchText]),
      href: `/${caller.locale}/community/${row.id}`,
      trust: verified ? 'expert' : 'community',
      wordRank: index + 1,
      meta: {
        id: row.id,
        kind: row.kind,
        status: row.status,
        categorySlug: row.categorySlug,
        locale: row.locale,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
        publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
      },
    };
    if (verified) verifiedCandidates.push(candidate);
    else otherCandidates.push(candidate);
  });
  const verifiedHits = finalizeProviderHits(verifiedCandidates, {
    weight: 1.05,
    limit: Math.max(limit * 2, limit),
    filters,
    sort: filters.sort,
  });
  const otherHits = finalizeProviderHits(otherCandidates, {
    weight: SEARCH_WEIGHTS.community,
    limit: Math.max(limit * 2, limit),
    filters,
    sort: filters.sort,
  });
  const merged = [...verifiedHits, ...otherHits];
  if (filters.sort === 'newest') {
    merged.sort((left, right) => {
      const leftTime = Date.parse(
        String(left.meta.updatedAt ?? left.meta.createdAt ?? ''),
      );
      const rightTime = Date.parse(
        String(right.meta.updatedAt ?? right.meta.createdAt ?? ''),
      );
      return (
        (Number.isFinite(rightTime) ? rightTime : 0) -
          (Number.isFinite(leftTime) ? leftTime : 0) ||
        right.score - left.score
      );
    });
  } else {
    merged.sort((left, right) => right.score - left.score);
  }
  return merged.slice(0, limit);
}

export const communitySearchProvider: SearchProvider = {
  key: 'community',
  weight: SEARCH_WEIGHTS.community,
  group: 'community',
  search: (user, q, limit, ctx) => searchCommunity(user, q, limit, ctx),
};

export { callerLocaleOf };
