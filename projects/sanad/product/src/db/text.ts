// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import { sql, type SQL } from 'drizzle-orm';
import { normalizeSearch } from '@/lib/search-normalize';

export { normalizeSearch };

export function toSearchVector(text: string): SQL {
  return sql`to_tsvector('simple', ${normalizeSearch(text)})`;
}

export function toSearchQuery(text: string): SQL {
  return sql`websearch_to_tsquery('simple', ${normalizeSearch(text)})`;
}
