import 'server-only';
import { eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { userProfiles, type LocaleCode } from '@/db/schema';
import { normalizeSearch } from '@/db/text';
import {
  aiStatus,
  createAi,
  getAi,
  type Ai,
  type AiStatus,
} from '@/server/ai';
import { logEvent } from '@/server/log';
import {
  cleanQueryText,
  normalizeSearchFilters,
  parseQuery,
} from './query';
import { loadQueryContext } from './query-context';
import {
  readCachedEmbedding,
  writeCachedEmbedding,
} from './embedding-cache';
import { searchProviders } from './providers';
import { hitMatchesFilters, officialGroupForType, resolveCaller } from './ranking';
import { allowSearchQueryEmbedding } from './rate-limit';
import {
  SEARCH_DEFAULT_LIMIT,
  SEARCH_GROUP_KEYS,
  SEARCH_HIT_TYPES,
  SEARCH_PROVIDER_KEYS,
  SEARCH_QUERY_PURPOSE,
  type Hit,
  type NormalizedSearchFilters,
  type ParsedQuery,
  type SearchCaller,
  type SearchFilters,
  type SearchGroup,
  type SearchGroupKey,
  type SearchHitType,
  type SearchProviderContext,
  type SearchProviderKey,
  type SearchResult,
  type SearchUser,
} from './types';

export { suggestSearchForUser, suggestForUser } from './suggestions';
export { getSearchPhotoRateLimitKey } from './rate-limit';

export type SearchOptions = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  now?: Date;
  limit?: number;
  disableMeaning?: boolean;
  /** The language of the page that made the request. Takes priority over the saved profile language. */
  locale?: LocaleCode;
};

export {
  clearSearchEmbeddingCacheForTests,
  searchEmbeddingCacheSizeForTests,
} from './embedding-cache';

function isUnitVector(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === 768 &&
    value.every((item) => typeof item === 'number' && Number.isFinite(item))
  );
}

async function resolveCallerWithProfile(
  db: Db,
  user: SearchCaller | SearchUser | string,
): Promise<SearchCaller> {
  const base = resolveCaller(user);
  const [profile] = await db
    .select({
      locale: userProfiles.locale,
      country: userProfiles.country,
    })
    .from(userProfiles)
    .where(eq(userProfiles.userId, base.id))
    .limit(1);
  const userProfile =
    typeof user !== 'string' && 'profile' in user ? user.profile : undefined;
  const profileUserLocale = userProfile?.locale;
  const explicitLocale =
    typeof user !== 'string'
      ? (user.locale === 'ar' || user.locale === 'en'
          ? user.locale
          : profileUserLocale === 'ar' || profileUserLocale === 'en'
            ? profileUserLocale
            : null)
      : null;
  const profileLocale =
    profile?.locale === 'ar' ? 'ar' : profile ? 'en' : base.locale;
  const profileCountry =
    profile?.country && profile.country.trim().length > 0
      ? profile.country.trim().toUpperCase()
      : null;
  return {
    id: base.id,
    locale: explicitLocale ?? profileLocale,
    country: base.country ?? profileCountry,
  };
}

function allowedProviderKeys(
  filters: NormalizedSearchFilters,
): Set<SearchProviderKey> {
  const all = new Set<SearchProviderKey>(SEARCH_PROVIDER_KEYS);
  if (filters.onlyMine) {
    return new Set<SearchProviderKey>([
      'projects',
      'records',
      'facts',
      'documents',
      'guides',
    ]);
  }
  return all;
}

function providerKeysForType(
  type: string | undefined,
): Set<SearchProviderKey> | null {
  if (!type) return null;
  const key = type.toLowerCase();
  if (key === 'all' || key === 'any') return null;
  const groups: Record<string, SearchProviderKey[]> = {
    projects: ['projects', 'records', 'facts'],
    documents: ['documents'],
    guides: ['guides'],
    fixes: ['fixes'],
    lessons: ['lessons'],
    categories: ['categories'],
    community: ['community'],
  };
  if (groups[key]) return new Set(groups[key]);
  if ((SEARCH_PROVIDER_KEYS as readonly string[]).includes(key)) {
    return new Set([key as SearchProviderKey]);
  }
  const hitMap: Record<string, SearchProviderKey> = {
    project: 'projects',
    record: 'records',
    fact: 'facts',
    document: 'documents',
    guide: 'guides',
    fix: 'fixes',
    lesson: 'lessons',
    course: 'lessons',
    category: 'categories',
  };
  if (hitMap[key]) return new Set([hitMap[key]]);
  return new Set();
}

function hitTimestamp(hit: Hit): number {
  const raw = hit.meta.updatedAt ?? hit.meta.createdAt;
  if (typeof raw !== 'string') return 0;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

function compareHits(
  a: Hit,
  b: Hit,
  sort: 'best' | 'newest',
): number {
  if (sort === 'newest') {
    const diff = hitTimestamp(b) - hitTimestamp(a);
    if (diff !== 0) return diff;
  }
  if (b.score !== a.score) return b.score - a.score;
  return `${a.type}:${a.href}:${a.title}`.localeCompare(
    `${b.type}:${b.href}:${b.title}`,
  );
}

export async function search(
  user: SearchCaller | SearchUser | string,
  q: string | ParsedQuery,
  filtersInput: (SearchFilters & Partial<SearchOptions>) | undefined = {},
  options: SearchOptions = {},
): Promise<SearchResult> {
  const inlineOptions = filtersInput ?? {};
  const opts: SearchOptions = {
    db: options.db ?? inlineOptions.db,
    ai: options.ai ?? inlineOptions.ai,
    aiStatusOverride:
      options.aiStatusOverride ?? inlineOptions.aiStatusOverride,
    now: options.now ?? inlineOptions.now,
    limit: options.limit ?? inlineOptions.limit,
    disableMeaning: options.disableMeaning ?? inlineOptions.disableMeaning,
    locale: options.locale ?? inlineOptions.locale,
  };
  const remembered = (globalThis as { __sanadActiveTestDb__?: Db })
    .__sanadActiveTestDb__;
  const db = opts.db ?? remembered ?? (await getDb());
  const resolvedCaller = await resolveCallerWithProfile(db, user);
  const caller: SearchCaller =
    opts.locale === 'ar' || opts.locale === 'en'
      ? { ...resolvedCaller, locale: opts.locale }
      : resolvedCaller;
  const filters = normalizeSearchFilters(inlineOptions);
  const now = opts.now ?? new Date();
  const rawQuery = typeof q === 'string' ? q : q.cleaned;
  const cleaned = cleanQueryText(rawQuery);
  const limitRaw = opts.limit ?? SEARCH_DEFAULT_LIMIT;
  const limit = Number.isFinite(limitRaw)
    ? Math.max(1, Math.min(50, Math.floor(limitRaw)))
    : SEARCH_DEFAULT_LIMIT;

  const status = opts.aiStatusOverride ?? aiStatus();
  const aiAvailable = opts.ai
    ? (opts.aiStatusOverride?.available ?? true)
    : status.available;
  const meaningDisabled = opts.disableMeaning === true;

  const emptyResult = (
    meaningUnavailable: boolean,
  ): SearchResult => ({
    query: cleaned,
    groups: [],
    hits: [],
    total: 0,
    limit,
    aiAvailable,
    meaningUsed: false,
    meaningUnavailable,
    meaningDisabled,
  });

  if (!cleaned) {
    return emptyResult(!aiAvailable);
  }

  const queryContext = await loadQueryContext(db, caller.country);
  const parsed =
    typeof q === 'string' ? parseQuery(cleaned, queryContext) : q;
  if (
    parsed.words.length === 0 &&
    parsed.codes.length === 0 &&
    parsed.sizes.length === 0
  ) {
    return emptyResult(!aiAvailable);
  }

  let queryVector: number[] | null = null;
  let embedFailed = false;
  const shouldEmbed =
    !meaningDisabled && aiAvailable && parsed.meaningWords.length > 0;
  if (shouldEmbed) {
    const cacheKey = normalizeSearch(cleaned);
    const nowMs = now.getTime();
    queryVector = cacheKey ? readCachedEmbedding(cacheKey, nowMs) : null;
    if (
      !queryVector &&
      !(await allowSearchQueryEmbedding(caller.id, { db, now }))
    ) {
      embedFailed = true;
    } else if (!queryVector) {
      const ai = opts.ai ?? (opts.db ? createAi({ db: opts.db }) : getAi());
      try {
        const vectors = await ai.embed(
          { userId: caller.id, purpose: SEARCH_QUERY_PURPOSE },
          [cleaned],
          'query',
        );
        const candidate = vectors[0];
        if (isUnitVector(candidate)) {
          queryVector = candidate;
          if (cacheKey) writeCachedEmbedding(cacheKey, candidate, nowMs);
        } else {
          embedFailed = true;
          logEvent('warn', 'search.embed_failed', {
            reason: 'invalid_vector',
          });
        }
      } catch (error) {
        embedFailed = true;
        logEvent('warn', 'search.embed_failed', {
          reason: error instanceof Error ? error.name : 'unknown',
        });
      }
    }
  }

  const ctx: SearchProviderContext = {
    db,
    queryVector,
    queryContext,
    filters,
    locale: caller.locale,
    country: caller.country,
    now,
  };

  const typeProviderKeys = providerKeysForType(filters.type);
  const mineKeys = allowedProviderKeys(filters);
  const providers = searchProviders.filter((provider) => {
    if (!mineKeys.has(provider.key)) return false;
    if (typeProviderKeys && !typeProviderKeys.has(provider.key)) return false;
    return true;
  });

  const providerHits = await Promise.all(
    providers.map(async (provider) => {
      try {
        return await provider.search(caller, parsed, limit, ctx);
      } catch (error) {
        logEvent('error', 'search.provider_failed', {
          provider: provider.key,
          reason: error instanceof Error ? error.name : 'unknown',
        });
        return [];
      }
    }),
  );

  const exactTypeFilter =
    filters.type &&
    (SEARCH_HIT_TYPES as readonly string[]).includes(filters.type.toLowerCase())
      ? (filters.type.toLowerCase() as SearchHitType)
      : null;

  const filteredHits = providerHits
    .flat()
    .filter((hit) => hitMatchesFilters(hit, filters))
    .filter((hit) => !exactTypeFilter || hit.type === exactTypeFilter);

  const groupsByKey = new Map<SearchGroupKey, Hit[]>();
  for (const hit of filteredHits) {
    const key = officialGroupForType(hit.type);
    const list = groupsByKey.get(key) ?? [];
    list.push(hit);
    groupsByKey.set(key, list);
  }

  const groups: SearchGroup[] = [];
  for (const key of SEARCH_GROUP_KEYS) {
    const list = groupsByKey.get(key);
    if (!list || list.length === 0) continue;
    const sorted = [...list].sort((a, b) => compareHits(a, b, filters.sort));
    const limited = sorted.slice(0, limit);
    groups.push({
      key,
      hits: limited,
      total: limited.length,
      bestScore: Math.max(...limited.map((hit) => hit.score)),
    });
  }

  const groupOrder = new Map<SearchGroupKey, number>(
    SEARCH_GROUP_KEYS.map((key, index) => [key, index] as const),
  );
  groups.sort((a, b) => {
    if (filters.sort === 'newest') {
      const newestA = Math.max(...a.hits.map(hitTimestamp));
      const newestB = Math.max(...b.hits.map(hitTimestamp));
      if (newestB !== newestA) return newestB - newestA;
    }
    if (b.bestScore !== a.bestScore) return b.bestScore - a.bestScore;
    return (
      (groupOrder.get(a.key) ?? 99) - (groupOrder.get(b.key) ?? 99)
    );
  });

  const hits = groups
    .flatMap((group) => group.hits)
    .sort((a, b) => compareHits(a, b, filters.sort));

  return {
    query: cleaned,
    groups,
    hits,
    total: hits.length,
    limit,
    aiAvailable,
    meaningUsed: queryVector !== null,
    meaningUnavailable: !aiAvailable || embedFailed,
    meaningDisabled,
  };
}

export type { Hit, SearchGroup };
export type { SearchProvider, SearchTrust } from './types';
export type { ParsedQuery, SearchFilters, SearchResult };
export {
  SEARCH_DEFAULT_LIMIT,
  SEARCH_GROUP_KEYS,
  cleanQueryText,
  parseQuery,
};
