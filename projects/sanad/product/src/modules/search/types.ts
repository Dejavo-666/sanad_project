// Pure search types and schemas usable in both browser and server; intentionally omits 'server-only'.
import { z } from '@/lib/zod';
import type { Db } from '@/db/client';
import type { LocaleCode, LocalizedText, TrustLevel } from '@/db/schema';

export const SEARCH_QUERY_PURPOSE = 'search.query';
export const SEARCH_PHOTO_JOB_TYPE = 'search.photo';
export const SEARCH_PHOTO_CLEANUP_JOB_TYPE = 'search.photo-cleanup';
export const SEARCH_INDEX_LESSONS_JOB_TYPE = 'search.index-lessons';
export const SEARCH_PHOTO_PURPOSE = 'search.photo';
export const SEARCH_INDEX_LESSONS_PURPOSE = 'search.index-lessons';

export const SEARCH_PHOTO_RATE_LIMIT = 20;
export const SEARCH_PHOTO_RATE_WINDOW_SECONDS = 24 * 60 * 60;
export const SEARCH_QUERY_RATE_LIMIT = 120;
export const SEARCH_QUERY_RATE_WINDOW_SECONDS = 60 * 60;
export const SEARCH_PHOTO_TTL_HOURS = 24;
export const SEARCH_DEFAULT_LIMIT = 10;
export const SEARCH_SHOW_ALL_LIMIT = 50;
export const SEARCH_MAX_QUERY_CHARS = 200;

export const SEARCH_GROUP_KEYS = [
  'projects',
  'documents',
  'guides',
  'fixes',
  'lessons',
  'categories',
  'community',
] as const;
export type SearchGroupKey = (typeof SEARCH_GROUP_KEYS)[number];

export const SEARCH_HIT_TYPES = [
  'project',
  'record',
  'fact',
  'document',
  'guide',
  'fix',
  'lesson',
  'course',
  'category',
  'community',
] as const;
export type SearchHitType = (typeof SEARCH_HIT_TYPES)[number];

export const SEARCH_PROVIDER_KEYS = [
  'projects',
  'records',
  'facts',
  'documents',
  'guides',
  'fixes',
  'lessons',
  'categories',
  'community',
] as const;
export type SearchProviderKey = (typeof SEARCH_PROVIDER_KEYS)[number];

/** Trust labels shown on result cards. Existing trust levels plus own/shared/catalog. */
export type SearchTrust = TrustLevel | 'own' | 'shared' | 'catalog';

export type QuerySize = {
  raw: string;
  normalized: string;
  kind: 'pipe_class' | 'thread' | 'fraction' | 'range' | 'dimension';
};

export type ParsedQuery = {
  raw: string;
  cleaned: string;
  text: string;
  normalized: string;
  words: string[];
  meaningWords: string[];
  codes: string[];
  sizes: QuerySize[];
  manufacturers: string[];
  categories: string[];
  tools: string[];
  localTerms: string[];
};

export type SearchUser = {
  id: string;
  locale?: LocaleCode;
  profile?: {
    locale?: LocaleCode;
    country?: string | null;
  } | null;
};

export type SearchCaller = {
  id: string;
  locale: LocaleCode;
  country: string | null;
};

export type SearchHitTypeOrGroup = SearchHitType | SearchGroupKey | SearchProviderKey;

export type SearchFilters = {
  type?: string;
  category?: string;
  manufacturer?: string;
  onlyMine?: boolean;
  sort?: 'best' | 'newest';
};

export type NormalizedSearchFilters = {
  type?: string;
  category?: string;
  manufacturer?: string;
  manufacturerNormalized?: string;
  onlyMine: boolean;
  sort: 'best' | 'newest';
};

export type SearchMeta = {
  createdAt?: string;
  updatedAt?: string;
  categorySlug?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  languageTag?: string | null;
  locale?: string | null;
  [key: string]: unknown;
};

export type Hit = {
  type: SearchHitType;
  title: string;
  snippet: string;
  href: string;
  trust: SearchTrust;
  score: number;
  meta: SearchMeta;
};

export type QueryContext = {
  manufacturers: string[];
  categories: Array<{
    slug: string;
    name: LocalizedText;
    description: LocalizedText;
  }>;
  localTerms: Array<{
    key: string;
    en: string;
    ar: string;
    local: string[];
  }>;
};

export type SearchProviderContext = {
  db: Db;
  queryVector: number[] | null;
  queryContext: QueryContext;
  filters: NormalizedSearchFilters;
  locale: LocaleCode;
  country: string | null;
  now: Date;
};

export type SearchProvider = {
  key: SearchProviderKey;
  weight: number;
  group: SearchGroupKey;
  search: (
    user: SearchCaller | SearchUser | string,
    q: ParsedQuery,
    limit: number,
    ctx?: SearchProviderContext,
  ) => Promise<Hit[]>;
};

export type SearchGroup = {
  key: SearchGroupKey;
  hits: Hit[];
  total: number;
  bestScore: number;
};

export type SearchResult = {
  query: string;
  groups: SearchGroup[];
  hits: Hit[];
  total: number;
  limit: number;
  aiAvailable: boolean;
  meaningUsed: boolean;
  meaningUnavailable: boolean;
  meaningDisabled: boolean;
};

export type SearchSuggestionType =
  | 'project'
  | 'document'
  | 'model'
  | 'lesson'
  | 'category';

export type Suggestion = {
  type: SearchSuggestionType;
  title: string;
  label: string;
  text: string;
};

export const photoUnderstandingSchema = z
  .object({
    what: z
      .object({
        en: z.string().trim().min(1).max(240),
        ar: z.string().trim().min(1).max(240),
      })
      .strict(),
    codes: z.array(z.string().trim().min(1).max(80)).max(30),
    words: z
      .object({
        en: z.array(z.string().trim().min(1).max(160)).max(30),
        ar: z.array(z.string().trim().min(1).max(160)).max(30),
      })
      .strict(),
  })
  .strict();

export type PhotoUnderstanding = z.infer<typeof photoUnderstandingSchema>;

export const searchPhotoJobPayloadSchema = z
  .object({
    uploadId: z.string().trim().min(1).max(200),
    locale: z.enum(['en', 'ar']).optional(),
  })
  .strict();

export type SearchPhotoJobPayload = z.infer<typeof searchPhotoJobPayloadSchema>;

export const photoCleanupJobPayloadSchema = z.object({}).strict();

export const searchPhotoResultSchema = z.object({
  uploadId: z.string(),
  understood: photoUnderstandingSchema,
  query: z.string(),
  search: z.unknown(),
});

export type SearchPhotoJobResult = {
  uploadId: string;
  understood: PhotoUnderstanding;
  query: string;
  search: SearchResult;
};

export const photoSearchBodySchema = z
  .object({
    uploadId: z.string().trim().min(1).max(200),
  })
  .strict();

export type PhotoSearchBody = z.infer<typeof photoSearchBodySchema>;
