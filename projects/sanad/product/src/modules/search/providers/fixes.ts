import 'server-only';
import {
  and,
  asc,
  cosineDistance,
  desc,
  eq,
  isNotNull,
  lte,
  or,
  sql,
} from 'drizzle-orm';
import { fixLibrary } from '@/db/schema';
import type { LocaleCode, RiskLevel } from '@/db/schema';
import { normalizeSearch } from '@/lib/search-normalize';
import {
  buildSnippet,
  finalizeProviderHits,
  MAX_MEANING_DISTANCE,
  resolveCaller,
  resolveDefaultDb,
  SEARCH_WEIGHTS,
  type CandidateHit,
} from '../ranking';
import { sanitizeFixDisplayText } from '../display';
import { containsExactCode } from '../query';
import { logEvent } from '@/server/log';
import { buildWordTsQuery } from '../word-query';
import { countWordsInText, hasNumberSearchWord } from '../word-variants';
import type {
  Hit,
  ParsedQuery,
  SearchCaller,
  SearchProvider,
  SearchProviderContext,
  SearchUser,
} from '../types';

const CANDIDATE_LIMIT = 120;

function readOverview(value: unknown): Record<string, unknown> {
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value) as unknown;
      return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch (error) {
      logEvent('warn', 'search.fix_summary_read_failed', {
        reason: error instanceof Error ? error.name : 'unknown',
      });
      return {};
    }
  }
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function readText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

type FixRow = {
  id: string;
  categorySlug: string | null;
  productType: string;
  manufacturer: string | null;
  modelKey: string | null;
  faultKey: string;
  symptoms: string[];
  overview: unknown;
  locale: LocaleCode;
  riskLevel: RiskLevel;
  createdAt: Date;
  updatedAt: Date;
};

function modelMatchesCode(modelKey: string | null, code: string): boolean {
  if (!modelKey) return false;
  const key = modelKey.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const wanted = code.toLowerCase().replace(/[^a-z0-9]+/g, '');
  return wanted.length > 0 && (key === wanted || key.endsWith(wanted));
}

function fixFields(row: FixRow): {
  title: string;
  snippet: string;
  searchText: string;
  exact: boolean;
} {
  const overview = readOverview(row.overview);
  const symptoms = Array.isArray(row.symptoms)
    ? row.symptoms.filter((item): item is string => typeof item === 'string')
    : [];
  const summaryParts = [
    readText(overview.goal),
    readText(overview.finalResult),
    readText(overview.howItWorks),
  ].filter(Boolean);
  const searchText = [
    row.productType,
    row.manufacturer ?? '',
    row.faultKey,
    ...symptoms,
    ...summaryParts,
  ]
    .filter((part) => part.trim().length > 0)
    .join('\n');
  return {
    title: row.faultKey || row.productType,
    snippet: symptoms[0] || summaryParts[0] || row.productType,
    searchText,
    exact: false,
  };
}

async function searchFixes(
  user: SearchCaller | SearchUser | string,
  q: ParsedQuery,
  limit: number,
  ctx?: SearchProviderContext,
): Promise<Hit[]> {
  const caller = resolveCaller(user);
  const db = await resolveDefaultDb(ctx?.db);
  const filters = ctx?.filters ?? { onlyMine: false, sort: 'best' as const };
  const queryVector = ctx?.queryVector ?? null;
  const wordQuery = buildWordTsQuery(q);
  const candidates: CandidateHit[] = [];

  const overviewColumn = sql<unknown>`${fixLibrary.content}->'overview'`;
  const overviewText = sql<string>`concat_ws(' ',
    coalesce(${fixLibrary.content}->'overview'->>'goal', ''),
    coalesce(${fixLibrary.content}->'overview'->>'finalResult', ''),
    coalesce(${fixLibrary.content}->'overview'->>'howItWorks', '')
  )`;
  const summarySearch = sql`to_tsvector('simple', sanad_search_normalize(${overviewText}))`;
  const baseSelect = {
    id: fixLibrary.id,
    categorySlug: fixLibrary.categorySlug,
    productType: fixLibrary.productType,
    manufacturer: fixLibrary.manufacturer,
    modelKey: fixLibrary.modelKey,
    faultKey: fixLibrary.faultKey,
    symptoms: fixLibrary.symptoms,
    overview: overviewColumn,
    locale: fixLibrary.locale,
    riskLevel: fixLibrary.riskLevel,
    createdAt: fixLibrary.createdAt,
    updatedAt: fixLibrary.updatedAt,
  } as const;

  const toCandidate = (
    row: FixRow,
    extra: Partial<CandidateHit> = {},
  ): CandidateHit => {
    const fields = fixFields(row);
    const title = sanitizeFixDisplayText(fields.title, caller.locale);
    const snippet = sanitizeFixDisplayText(fields.snippet, caller.locale);
    const exact =
      containsExactCode([fields.searchText], q.codes) ||
      q.codes.some((code) => modelMatchesCode(row.modelKey, code));
    return {
      key: `fix:${row.id}`,
      type: 'fix',
      title,
      snippet: buildSnippet(snippet, [...q.codes, ...q.words]),
      href: `/${caller.locale}/fixes/${row.id}`,
      trust: 'shared',
      exact,
      meta: {
        fixId: row.id,
        categorySlug: row.categorySlug,
        manufacturer: row.manufacturer,
        modelKey: row.modelKey,
        locale: row.locale,
        riskLevel: row.riskLevel,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      },
      ...extra,
    };
  };

  if (wordQuery) {
    const rankExpr = sql<number>`coalesce(ts_rank_cd(${fixLibrary.search}, ${wordQuery}), 0) + coalesce(ts_rank_cd(${summarySearch}, ${wordQuery}), 0)`;
    const wordRows = await db
      .select({ ...baseSelect, rank: rankExpr })
      .from(fixLibrary)
      .where(
        and(
          eq(fixLibrary.status, 'active'),
          or(
            sql`${fixLibrary.search} @@ ${wordQuery}`,
            sql`${summarySearch} @@ ${wordQuery}`,
          ),
        ),
      )
      .orderBy(desc(rankExpr), desc(fixLibrary.updatedAt))
      .limit(CANDIDATE_LIMIT);
    const guardedRows = hasNumberSearchWord(q.words)
      ? wordRows.filter(
          (row) =>
            countWordsInText(
              normalizeSearch(fixFields(row).searchText),
              q.words,
            ) > 0,
        )
      : wordRows;
    guardedRows.forEach((row, index) => {
      candidates.push(toCandidate(row, { wordRank: index + 1 }));
    });
  }

  if (queryVector) {
    const distance = cosineDistance(fixLibrary.embedding, queryVector);
    const meaningRows = await db
      .select({ ...baseSelect, distance })
      .from(fixLibrary)
      .where(
        and(
          eq(fixLibrary.status, 'active'),
          isNotNull(fixLibrary.embedding),
          lte(distance, MAX_MEANING_DISTANCE),
        ),
      )
      .orderBy(asc(distance), desc(fixLibrary.updatedAt))
      .limit(CANDIDATE_LIMIT);
    meaningRows.forEach((row, index) => {
      candidates.push(toCandidate(row, { meaningRank: index + 1 }));
    });
  }

  if (q.codes.length > 0) {
    const codeConditions = q.codes.map(
      (code) =>
        sql`${fixLibrary.modelKey} ILIKE ${`%${code.toLowerCase()}%`}`,
    );
    const exactRows = await db
      .select(baseSelect)
      .from(fixLibrary)
      .where(
        and(
          eq(fixLibrary.status, 'active'),
          or(...codeConditions),
        ),
      );
    for (const row of exactRows) {
      if (q.codes.some((code) => modelMatchesCode(row.modelKey, code))) {
        candidates.push(toCandidate(row, { exact: true }));
      }
    }
  }

  return finalizeProviderHits(candidates, {
    weight: SEARCH_WEIGHTS.fixes,
    limit,
    filters,
    sort: filters.sort,
  });
}

export const fixesSearchProvider: SearchProvider = {
  key: 'fixes',
  weight: SEARCH_WEIGHTS.fixes,
  group: 'fixes',
  search: (user, q, limit, ctx) => searchFixes(user, q, limit, ctx),
};
