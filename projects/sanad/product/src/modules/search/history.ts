// Browser-only search history helpers; omits 'server-only' so client components may import it.
export const SEARCH_HISTORY_KEY = 'sanad.search.history';
export const SEARCH_HISTORY_EVENT = 'sanad.search.history.changed';
export const SEARCH_HISTORY_LIMIT = 10;

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function parseSearchHistoryRaw(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const result: string[] = [];
    for (const item of parsed) {
      if (typeof item !== 'string') continue;
      const trimmed = item.trim();
      if (trimmed && !result.includes(trimmed)) result.push(trimmed);
      if (result.length >= SEARCH_HISTORY_LIMIT) break;
    }
    return result;
  } catch (error) {
    console.warn(
      '[search] could not read search history',
      error instanceof Error ? error.name : 'UnknownError',
    );
    return [];
  }
}

export function getSearchHistoryRaw(): string {
  if (!canUseStorage()) return '[]';
  try {
    return window.localStorage.getItem(SEARCH_HISTORY_KEY) ?? '[]';
  } catch (error) {
    console.warn(
      '[search] could not read search history',
      error instanceof Error ? error.name : 'UnknownError',
    );
    return '[]';
  }
}

export function subscribeSearchHistory(listener: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }
  window.addEventListener(SEARCH_HISTORY_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(SEARCH_HISTORY_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

export function readSearchHistory(): string[] {
  return parseSearchHistoryRaw(getSearchHistoryRaw());
}

function emitHistoryChange(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(SEARCH_HISTORY_EVENT));
}

export function addSearchHistory(rawTerm: string): string[] {
  const term = rawTerm.trim().slice(0, 200);
  if (!term) return readSearchHistory();
  const existing = readSearchHistory();
  const next = [term, ...existing.filter((item) => item !== term)].slice(
    0,
    SEARCH_HISTORY_LIMIT,
  );
  if (canUseStorage()) {
    try {
      window.localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next));
    } catch (error) {
      console.warn(
      '[search] could not save search history',
      error instanceof Error ? error.name : 'UnknownError',
    );
    }
  }
  emitHistoryChange();
  return next;
}

export function clearSearchHistory(): void {
  if (canUseStorage()) {
    try {
      window.localStorage.removeItem(SEARCH_HISTORY_KEY);
    } catch (error) {
      console.warn(
      '[search] could not clear search history',
      error instanceof Error ? error.name : 'UnknownError',
    );
    }
  }
  emitHistoryChange();
}
