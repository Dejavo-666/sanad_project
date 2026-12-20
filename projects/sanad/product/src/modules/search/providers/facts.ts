import 'server-only';
import { and, eq } from 'drizzle-orm';
import { facts, identifications, projects } from '@/db/schema';
import {
  buildSnippet,
  finalizeProviderHits,
  normalizedText,
  resolveCaller,
  resolveDefaultDb,
  SEARCH_WEIGHTS,
  type CandidateHit,
} from '../ranking';
import { countWordsInText } from '../word-variants';
import { extractProductFromResult } from '../product-context';
import { resolveDisplayText } from '../display';
import { containsExactCode } from '../query';
import type {
  Hit,
  ParsedQuery,
  SearchCaller,
  SearchProvider,
  SearchProviderContext,
  SearchUser,
} from '../types';

async function searchFacts(
  user: SearchCaller | SearchUser | string,
  q: ParsedQuery,
  limit: number,
  ctx?: SearchProviderContext,
): Promise<Hit[]> {
  const caller = resolveCaller(user);
  const db = await resolveDefaultDb(ctx?.db);
  const filters = ctx?.filters ?? { onlyMine: false, sort: 'best' as const };

  const rows = await db
    .select({
      id: facts.id,
      projectId: facts.projectId,
      documentId: facts.documentId,
      page: facts.page,
      name: facts.name,
      value: facts.value,
      unit: facts.unit,
      quote: facts.quote,
      trust: facts.trust,
      createdAt: facts.createdAt,
      updatedAt: facts.updatedAt,
      categorySlug: projects.categorySlug,
      identificationResult: identifications.result,
    })
    .from(facts)
    .innerJoin(projects, eq(facts.projectId, projects.id))
    .leftJoin(
      identifications,
      eq(projects.confirmedIdentificationId, identifications.id),
    )
    .where(and(eq(projects.userId, caller.id), eq(facts.verified, true)));

  const matched = rows
    .map((row) => {
      const text = [row.name, row.value, row.unit, row.quote]
        .filter((part) => typeof part === 'string' && part.trim().length > 0)
        .join(' ');
      const wordScore = countWordsInText(normalizedText(text), q.words);
      const exact = containsExactCode([text], q.codes);
      return { row, text, wordScore, exact };
    })
    .filter((item) => item.wordScore > 0 || item.exact);

  const ranked = [...matched].sort(
    (a, b) =>
      b.wordScore - a.wordScore ||
      b.row.updatedAt.getTime() - a.row.updatedAt.getTime(),
  );
  const wordRankById = new Map<string, number>();
  let rank = 0;
  for (const item of ranked) {
    if (item.wordScore > 0) {
      rank += 1;
      wordRankById.set(item.row.id, rank);
    }
  }

  const candidates: CandidateHit[] = matched.map(({ row, text, exact }) => {
    const product = extractProductFromResult(row.identificationResult);
    const unit = row.unit.trim();
    const title = resolveDisplayText(
      `${row.name}: ${row.value}${unit ? ` ${unit}` : ''}`,
      caller.locale,
    );
    return {
      key: `fact:${row.id}`,
      type: 'fact',
      title,
      snippet: buildSnippet(
        resolveDisplayText(row.quote || text, caller.locale),
        [...q.codes, ...q.words],
      ),
      href: `/${caller.locale}/projects/${row.projectId}#project-facts`,
      trust: row.trust,
      exact,
      wordRank: wordRankById.get(row.id) ?? null,
      meta: {
        factId: row.id,
        projectId: row.projectId,
        documentId: row.documentId,
        page: row.page,
        categorySlug: row.categorySlug,
        manufacturer: product.manufacturer,
        model: product.model,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      },
    };
  });

  return finalizeProviderHits(candidates, {
    weight: SEARCH_WEIGHTS.facts,
    limit,
    filters,
    sort: filters.sort,
  });
}

export const factsSearchProvider: SearchProvider = {
  key: 'facts',
  weight: SEARCH_WEIGHTS.facts,
  group: 'projects',
  search: (user, q, limit, ctx) => searchFacts(user, q, limit, ctx),
};
