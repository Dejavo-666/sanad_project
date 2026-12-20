import 'server-only';

type EmbeddingCacheEntry = {
  vector: number[];
  expiresAt: number;
};

const EMBEDDING_CACHE_TTL_MS = 60 * 60 * 1000;
const EMBEDDING_CACHE_MAX = 500;
const embeddingCache = new Map<string, EmbeddingCacheEntry>();

export function readCachedEmbedding(
  key: string,
  nowMs: number,
): number[] | null {
  const entry = embeddingCache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= nowMs) {
    embeddingCache.delete(key);
    return null;
  }
  return entry.vector;
}

export function writeCachedEmbedding(
  key: string,
  vector: number[],
  nowMs: number,
): void {
  if (!key) return;
  if (embeddingCache.has(key)) {
    embeddingCache.delete(key);
  }
  while (embeddingCache.size >= EMBEDDING_CACHE_MAX) {
    const oldest = embeddingCache.keys().next().value;
    if (typeof oldest !== 'string') break;
    embeddingCache.delete(oldest);
  }
  embeddingCache.set(key, {
    vector,
    expiresAt: nowMs + EMBEDDING_CACHE_TTL_MS,
  });
}

export function clearSearchEmbeddingCacheForTests(): void {
  embeddingCache.clear();
}

export function searchEmbeddingCacheSizeForTests(): number {
  return embeddingCache.size;
}
