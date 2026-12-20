import 'server-only';
import { sql, type SQL } from 'drizzle-orm';
import type { ParsedQuery } from './types';
import { buildWordVariants } from './word-variants';

/**
 * Builds a safe prefix-matching tsquery from parsed words. Every lexeme is
 * reduced to letters/digits and passed as a bound parameter (never spliced
 * into SQL); PostgreSQL never parses user punctuation or tsquery operators.
 */
export function buildWordTsQuery(parsed: ParsedQuery): SQL | null {
  const terms = new Set<string>();
  for (const word of parsed.words) {
    for (const variant of buildWordVariants(word)) {
      if (/^[\p{L}\p{N}]+$/u.test(variant)) {
        terms.add(variant);
      }
      if (terms.size >= 240) break;
    }
    if (terms.size >= 240) break;
  }
  if (terms.size === 0) {
    return null;
  }
  const expression = Array.from(terms)
    .map((term) => (/\d/.test(term) ? term : `${term}:*`))
    .join(' | ');
  return sql`to_tsquery('simple', ${expression})`;
}

export function wordRankExpression(column: unknown, query: SQL): SQL<number> {
  return sql<number>`ts_rank_cd(${column}, ${query})`;
}
