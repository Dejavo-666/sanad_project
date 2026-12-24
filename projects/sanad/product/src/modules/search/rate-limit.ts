import 'server-only';
import type { Db } from '@/db/client';
import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
import {
  SEARCH_QUERY_RATE_LIMIT,
  SEARCH_QUERY_RATE_WINDOW_SECONDS,
} from './types';

export function getSearchPhotoRateLimitKey(userId: string): string {
  return `search-photo:${userId}`;
}

export function getSearchQueryRateLimitKey(userId: string): string {
  return getUserRateLimitKey('search-query', userId);
}

// Counts one meaning search. Over the limit the search still answers by words.
export async function allowSearchQueryEmbedding(
  userId: string,
  options: { db: Db; now?: Date },
): Promise<boolean> {
  const { allowed } = await rateLimit(
    getSearchQueryRateLimitKey(userId),
    SEARCH_QUERY_RATE_LIMIT,
    SEARCH_QUERY_RATE_WINDOW_SECONDS,
    options,
  );
  return allowed;
}
