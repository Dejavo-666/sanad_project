import 'server-only';
import {
  buildSnippet,
  finalizeProviderHits,
  normalizedText,
  resolveCaller,
  resolveDefaultDb,
  SEARCH_WEIGHTS,
  type CandidateHit,
} from '../ranking';
import { loadQueryContext } from '../query-context';
import { countWordsInText } from '../word-variants';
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

async function searchCategories(
  user: SearchCaller | SearchUser | string,
  q: ParsedQuery,
  limit: number,
  ctx?: SearchProviderContext,
): Promise<Hit[]> {
  const caller = resolveCaller(user);
  const db = await resolveDefaultDb(ctx?.db);
  const filters = ctx?.filters ?? { onlyMine: false, sort: 'best' as const };
  const queryContext =
    ctx?.queryContext ?? (await loadQueryContext(db, caller.country));

  const matched = queryContext.categories
    .map((category) => {
      const enName = category.name?.en ?? '';
      const arName = category.name?.ar ?? '';
      const score = countWordsInText(normalizedText(enName), q.words) +
        countWordsInText(normalizedText(arName), q.words);
      const exact = containsExactCode([enName, arName], q.codes);
      return { category, score, exact };
    })
    .filter((item) => item.score > 0 || item.exact)
    .sort((a, b) => b.score - a.score || a.category.slug.localeCompare(b.category.slug));

  const candidates: CandidateHit[] = matched.map((item, index) => {
    const { category } = item;
    const name =
      category.name?.[caller.locale] ||
      category.name?.en ||
      category.name?.ar ||
      category.slug;
    const description =
      category.description?.[caller.locale] ||
      category.description?.en ||
      category.description?.ar ||
      '';
    return {
      key: `category:${category.slug}`,
      type: 'category',
      title: resolveDisplayText(name, caller.locale),
      snippet: buildSnippet(
        resolveDisplayText(description, caller.locale),
        [...q.codes, ...q.words],
      ),
      href: `/${caller.locale}/explore/${category.slug}`,
      trust: 'catalog',
      exact: item.exact,
      wordRank: index + 1,
      meta: {
        slug: category.slug,
        categorySlug: category.slug,
      },
    };
  });

  return finalizeProviderHits(candidates, {
    weight: SEARCH_WEIGHTS.categories,
    limit,
    filters,
    sort: filters.sort,
  });
}

export const categoriesSearchProvider: SearchProvider = {
  key: 'categories',
  weight: SEARCH_WEIGHTS.categories,
  group: 'categories',
  search: (user, q, limit, ctx) => searchCategories(user, q, limit, ctx),
};
