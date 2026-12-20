import 'server-only';
import { eq, sql } from 'drizzle-orm';
import { identifications, projects } from '@/db/schema';
import { normalizeSearch } from '@/lib/search-normalize';
import {
  buildSnippet,
  finalizeProviderHits,
  resolveCaller,
  resolveDefaultDb,
  SEARCH_WEIGHTS,
  normalizedText,
  type CandidateHit,
} from '../ranking';
import {
  countWordsInText,
  hasNumberSearchWord,
} from '../word-variants';
import { extractProductFromResult } from '../product-context';
import { containsExactCode } from '../query';
import { resolveDisplayText } from '../display';
import { buildWordTsQuery } from '../word-query';
import type {
  Hit,
  ParsedQuery,
  SearchCaller,
  SearchProvider,
  SearchProviderContext,
  SearchUser,
} from '../types';

async function searchProjects(
  user: SearchCaller | SearchUser | string,
  q: ParsedQuery,
  limit: number,
  ctx?: SearchProviderContext,
): Promise<Hit[]> {
  const caller = resolveCaller(user);
  const db = await resolveDefaultDb(ctx?.db);
  const filters = ctx?.filters ?? {
    onlyMine: false,
    sort: 'best' as const,
  };
  const wordQuery = buildWordTsQuery(q);
  const wordScore = wordQuery
    ? sql<number>`CASE WHEN ${projects.search} @@ ${wordQuery} THEN ts_rank_cd(${projects.search}, ${wordQuery}) ELSE 0 END`
    : sql<number>`0`;

  const rows = await db
    .select({
      id: projects.id,
      title: projects.title,
      goal: projects.goal,
      kind: projects.kind,
      status: projects.status,
      categorySlug: projects.categorySlug,
      createdAt: projects.createdAt,
      updatedAt: projects.updatedAt,
      identificationResult: identifications.result,
      wordScore,
    })
    .from(projects)
    .leftJoin(
      identifications,
      eq(projects.confirmedIdentificationId, identifications.id),
    )
    .where(eq(projects.userId, caller.id));

  const wordMatches = rows
    .map((row) => {
      const product = extractProductFromResult(row.identificationResult);
      const productText = normalizedText(
        [product.manufacturer, product.model, product.itemType]
          .filter((part): part is string => Boolean(part))
          .join(' '),
      );
      const productWords = countWordsInText(productText, q.words);
      const textWords = countWordsInText(
        normalizeSearch([row.title, row.goal ?? ''].join(' ')),
        q.words,
      );
      const sqlScore = Number(row.wordScore) || 0;
      const sqlMatchAllowed =
        !hasNumberSearchWord(q.words) || textWords > 0 || productWords > 0;
      const relevance =
        (sqlMatchAllowed ? sqlScore : 0) + productWords;
      const exact = containsExactCode(
        [
          row.title,
          row.goal ?? '',
          product.manufacturer ?? '',
          product.model ?? '',
          product.itemType ?? '',
        ],
        q.codes,
      );
      return { row, product, relevance, exact };
    })
    .filter((item) => item.relevance > 0 || item.exact);

  const byRelevance = [...wordMatches].sort(
    (a, b) =>
      b.relevance - a.relevance ||
      b.row.updatedAt.getTime() - a.row.updatedAt.getTime(),
  );
  const wordRankById = new Map<string, number>();
  let wordRank = 0;
  for (const item of byRelevance) {
    if (item.relevance > 0) {
      wordRank += 1;
      wordRankById.set(item.row.id, wordRank);
    }
  }

  const candidates: CandidateHit[] = wordMatches.map((item) => {
    const { row, product } = item;
    const snippetSource = row.goal?.trim() || row.title;
    return {
      key: `project:${row.id}`,
      type: 'project',
      title: resolveDisplayText(row.title, caller.locale),
      snippet: buildSnippet(
        resolveDisplayText(snippetSource, caller.locale),
        [...q.codes, ...q.words],
      ),
      href: `/${caller.locale}/projects/${row.id}`,
      trust: 'own',
      exact: item.exact,
      wordRank: wordRankById.get(row.id) ?? null,
      meta: {
        id: row.id,
        projectId: row.id,
        kind: row.kind,
        status: row.status,
        categorySlug: row.categorySlug,
        manufacturer: product.manufacturer,
        model: product.model,
        itemType: product.itemType,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      },
    };
  });

  return finalizeProviderHits(candidates, {
    weight: SEARCH_WEIGHTS.projects,
    limit,
    filters,
    sort: filters.sort,
  });
}

export const projectsSearchProvider: SearchProvider = {
  key: 'projects',
  weight: SEARCH_WEIGHTS.projects,
  group: 'projects',
  search: (user, q, limit, ctx) => searchProjects(user, q, limit, ctx),
};
