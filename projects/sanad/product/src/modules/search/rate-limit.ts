import 'server-only';
import type { Db } from '@/db/client';
import { enforceRateLimit, getUserRateLimitKey } from '@/server/rate-limit';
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

export async function enforceSearchQueryRateLimit(
  userId: string,
  options: { db: Db; now?: Date },
): Promise<void> {
  await enforceRateLimit(
    getSearchQueryRateLimitKey(userId),
    SEARCH_QUERY_RATE_LIMIT,
    SEARCH_QUERY_RATE_WINDOW_SECONDS,
    options,
  );
}
