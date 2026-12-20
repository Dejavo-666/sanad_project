import 'server-only';
import type { Db } from '@/db/client';
import type { LocaleCode } from '@/db/schema';
import { normalizeSearch } from '@/db/text';
import { cleanQueryText } from './query';
import { normalizeFilterWord } from './query';
import type {
  Hit,
  NormalizedSearchFilters,
  SearchCaller,
  SearchHitType,
  SearchMeta,
  SearchTrust,
  SearchUser,
} from './types';

export const RRF_K = 60;
export const MAX_MEANING_DISTANCE = 0.6;

export const SEARCH_WEIGHTS = {
  projects: 1.2,
  records: 1.2,
  facts: 1.2,
  documents: 1.15,
  guides: 1.0,
  fixes: 0.97,
  lessons: 0.95,
  categories: 0.8,
  community: 0.9,
} as const;

export function resolveCaller(
  user: SearchCaller | SearchUser | string,
): SearchCaller {
  if (typeof user === 'string') {
    return { id: user, locale: 'en', country: null };
  }
  const profile = 'profile' in user ? user.profile : undefined;
  const profileLocale = profile?.locale;
  const locale: LocaleCode =
    user.locale === 'ar' || user.locale === 'en'
      ? user.locale
      : profileLocale === 'ar' || profileLocale === 'en'
        ? profileLocale
        : 'en';
  const countryRaw = profile?.country;
  const country =
    typeof countryRaw === 'string' && countryRaw.trim().length > 0
      ? countryRaw.trim().toUpperCase()
      : null;
  return { id: user.id, locale, country };
}

export function normalizedText(text: string): string {
  return normalizeSearch(cleanQueryText(text));
}

export type CandidateHit = {
  key: string;
  type: SearchHitType;
  title: string;
  snippet: string;
  href: string;
  trust: SearchTrust;
  meta: SearchMeta;
  exact?: boolean;
  wordRank?: number | null;
  meaningRank?: number | null;
};

export function buildSnippet(
  text: string,
  needles: readonly string[] = [],
  maxChars = 240,
): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxChars) return cleaned;
  const lower = cleaned.toLowerCase();
  let needleIndex = -1;
  for (const needle of needles) {
    const trimmed = needle.trim().toLowerCase();
    if (!trimmed) continue;
    const found = lower.indexOf(trimmed);
    if (found >= 0 && (needleIndex < 0 || found < needleIndex)) {
      needleIndex = found;
    }
  }
  if (needleIndex < 0) {
    return `${cleaned.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
  }
  const start = Math.max(0, needleIndex - Math.floor(maxChars / 3));
  const end = Math.min(cleaned.length, start + maxChars - 1);
  const slice = cleaned.slice(start, end).trim();
  return `${start > 0 ? '…' : ''}${slice}${end < cleaned.length ? '…' : ''}`;
}

export function scoreCandidate(
  candidate: Pick<CandidateHit, 'exact' | 'wordRank' | 'meaningRank'>,
  weight: number,
): number {
  if (candidate.exact) {
    return 1000 * weight;
  }
  const wordPart =
    candidate.wordRank && candidate.wordRank > 0
      ? 1 / (RRF_K + candidate.wordRank)
      : 0;
  const meaningPart =
    candidate.meaningRank && candidate.meaningRank > 0
      ? 1 / (RRF_K + candidate.meaningRank)
      : 0;
  return (wordPart + meaningPart) * weight;
}

export function hitMatchesFilters(
  hit: Pick<Hit, 'type' | 'meta' | 'trust'>,
  filters: NormalizedSearchFilters,
): boolean {
  if (filters.onlyMine) {
    const ownTypes: SearchHitType[] = [
      'project',
      'record',
      'fact',
      'document',
      'guide',
    ];
    if (!ownTypes.includes(hit.type)) {
      return false;
    }
  }
  if (filters.category) {
    const hitCategory = hit.meta.categorySlug;
    if (typeof hitCategory !== 'string' || hitCategory !== filters.category) {
      return false;
    }
  }
  if (filters.manufacturerNormalized) {
    const manufacturer =
      typeof hit.meta.manufacturer === 'string'
        ? hit.meta.manufacturer
        : '';
    if (!manufacturer) return false;
    const normalizedHit = normalizeFilterWord(manufacturer);
    const normalizedFilter = filters.manufacturerNormalized;
    if (
      normalizedHit !== normalizedFilter &&
      !normalizedHit.includes(normalizedFilter)
    ) {
      return false;
    }
  }
  return true;
}

function timestampValue(meta: SearchMeta): number {
  const raw = meta.updatedAt ?? meta.createdAt;
  if (typeof raw !== 'string') return 0;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function finalizeProviderHits(
  candidates: CandidateHit[],
  opts: {
    weight: number;
    limit: number;
    filters: NormalizedSearchFilters;
    sort: 'best' | 'newest';
  },
): Hit[] {
  const merged = new Map<string, CandidateHit>();
  for (const candidate of candidates) {
    const existing = merged.get(candidate.key);
    if (!existing) {
      merged.set(candidate.key, { ...candidate });
      continue;
    }
    existing.exact = existing.exact || candidate.exact;
    if (
      candidate.wordRank &&
      (!existing.wordRank || candidate.wordRank < existing.wordRank)
    ) {
      existing.wordRank = candidate.wordRank;
    }
    if (
      candidate.meaningRank &&
      (!existing.meaningRank || candidate.meaningRank < existing.meaningRank)
    ) {
      existing.meaningRank = candidate.meaningRank;
    }
    if (!existing.snippet && candidate.snippet) existing.snippet = candidate.snippet;
  }

  const scored = Array.from(merged.values())
    .map((candidate) => {
      const score = scoreCandidate(candidate, opts.weight);
      const hit: Hit = {
        type: candidate.type,
        title: candidate.title,
        snippet: candidate.snippet,
        href: candidate.href,
        trust: candidate.trust,
        score,
        meta: candidate.meta,
      };
      return { candidate, hit };
    })
    .filter(({ hit }) => hitMatchesFilters(hit, opts.filters));

  scored.sort((a, b) => {
    if (opts.sort === 'newest') {
      const timeDiff =
        timestampValue(b.hit.meta) - timestampValue(a.hit.meta);
      if (timeDiff !== 0) return timeDiff;
    }
    if (b.hit.score !== a.hit.score) return b.hit.score - a.hit.score;
    if ((a.candidate.wordRank ?? 9999) !== (b.candidate.wordRank ?? 9999)) {
      return (a.candidate.wordRank ?? 9999) - (b.candidate.wordRank ?? 9999);
    }
    if ((a.candidate.meaningRank ?? 9999) !== (b.candidate.meaningRank ?? 9999)) {
      return (
        (a.candidate.meaningRank ?? 9999) - (b.candidate.meaningRank ?? 9999)
      );
    }
    return a.candidate.key.localeCompare(b.candidate.key);
  });

  return scored.slice(0, Math.max(0, opts.limit)).map(({ hit }) => hit);
}

export function officialGroupForType(type: SearchHitType):
  | 'projects'
  | 'documents'
  | 'guides'
  | 'fixes'
  | 'lessons'
  | 'categories'
  | 'community' {
  switch (type) {
    case 'project':
    case 'record':
    case 'fact':
      return 'projects';
    case 'document':
      return 'documents';
    case 'guide':
      return 'guides';
    case 'fix':
      return 'fixes';
    case 'lesson':
    case 'course':
      return 'lessons';
    case 'category':
      return 'categories';
    case 'community':
      return 'community';
  }
}

export async function resolveDefaultDb(db?: Db): Promise<Db> {
  if (db) return db;
  const remembered = (globalThis as { __sanadActiveTestDb__?: Db })
    .__sanadActiveTestDb__;
  if (remembered) return remembered;
  const { getDb } = await import('@/db/client');
  return getDb();
}
