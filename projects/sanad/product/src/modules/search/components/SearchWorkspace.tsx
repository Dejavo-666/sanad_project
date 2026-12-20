'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { Button, LinkButton, Notice } from '@/components/ui';
import type { LocaleCode, LocalizedText } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import {
  addSearchHistory,
  clearSearchHistory,
  getSearchHistoryRaw,
  parseSearchHistoryRaw,
  subscribeSearchHistory,
} from '../history';
import type {
  SearchGroupKey,
  SearchResult,
} from '../types';
import { PhotoSearchPanel } from './PhotoSearchPanel';
import { SearchBox } from './SearchBox';
import {
  SearchFilters,
  type SearchFilterValues,
} from './SearchFilters';
import { SearchResults } from './SearchResults';

export type SearchWorkspaceProps = {
  locale: LocaleCode;
  initialQuery: string;
  initialResult: SearchResult | null;
  initialFilters: SearchFilterValues;
  categories: readonly { slug: string; name: LocalizedText }[];
};

function buildSearchUrl(
  query: string,
  filters: SearchFilterValues,
  extra: Record<string, string> = {},
  path = '/search',
): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set('q', query.trim());
  if (filters.type) params.set('type', filters.type);
  if (filters.category) params.set('category', filters.category);
  if (filters.manufacturer.trim()) {
    params.set('manufacturer', filters.manufacturer.trim());
  }
  if (filters.onlyMine) params.set('onlyMine', '1');
  if (filters.sort === 'newest') params.set('sort', 'newest');
  for (const [key, value] of Object.entries(extra)) {
    params.set(key, value);
  }
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

export function SearchWorkspace({
  locale,
  initialQuery,
  initialResult,
  initialFilters,
  categories,
}: SearchWorkspaceProps) {
  const t = useTranslations('search');
  const router = useRouter();
  const propKey = [
    initialQuery,
    initialFilters.type,
    initialFilters.category,
    initialFilters.manufacturer,
    initialFilters.onlyMine ? '1' : '0',
    initialFilters.sort,
  ].join('|');
  const [resultEdit, setResultEdit] = useState<{
    key: string;
    result: SearchResult;
  } | null>(null);
  const [expandedEdit, setExpandedEdit] = useState<{
    key: string;
    groups: SearchGroupKey[];
  } | null>(null);
  const [loadingAll, setLoadingAll] = useState(false);
  const [loadAllErrorEdit, setLoadAllErrorEdit] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const result =
    resultEdit && resultEdit.key === propKey
      ? resultEdit.result
      : initialResult;
  const expandedGroups = new Set<SearchGroupKey>(
    expandedEdit && expandedEdit.key === propKey ? expandedEdit.groups : [],
  );
  const loadAllError =
    loadAllErrorEdit && loadAllErrorEdit.key === propKey
      ? loadAllErrorEdit.message
      : null;
  const historyRaw = useSyncExternalStore(
    subscribeSearchHistory,
    getSearchHistoryRaw,
    () => '[]',
  );
  const history = useMemo(
    () => parseSearchHistoryRaw(historyRaw),
    [historyRaw],
  );

  useEffect(() => {
    if (initialQuery.trim()) {
      addSearchHistory(initialQuery);
    }
  }, [initialQuery]);

  const handleFilterSubmit = (values: SearchFilterValues) => {
    router.push(buildSearchUrl(initialQuery, values));
  };

  const handleFilterClear = () => {
    router.push(
      buildSearchUrl(initialQuery, {
        type: '',
        category: '',
        manufacturer: '',
        onlyMine: false,
        sort: 'best',
      }),
    );
  };

  const handleShowAll = async (group: SearchGroupKey) => {
    setExpandedEdit((current) => {
      const groups =
        current && current.key === propKey ? current.groups : [];
      return {
        key: propKey,
        groups: groups.includes(group) ? groups : [...groups, group],
      };
    });
    if (!result || result.limit >= 50 || loadingAll) return;
    setLoadingAll(true);
    setLoadAllErrorEdit(null);
    try {
      const response = await fetch(
        buildSearchUrl(
          initialQuery,
          initialFilters,
          { limit: '50' },
          '/api/search',
        ),
        {
          cache: 'no-store',
          headers: { 'x-locale': locale },
        },
      );
      if (!response.ok) {
        throw new Error(`status_${response.status}`);
      }
      const payload = (await response.json()) as SearchResult;
      if (Array.isArray(payload.groups) && Array.isArray(payload.hits)) {
        setResultEdit({ key: propKey, result: payload });
      } else {
        throw new Error('invalid_search_payload');
      }
    } catch (error) {
      console.warn('[search] show all failed', error);
      setLoadAllErrorEdit({ key: propKey, message: t('loadAllFailed') });
    } finally {
      setLoadingAll(false);
    }
  };

  const showNoResults =
    Boolean(initialQuery.trim()) && result !== null && result.total === 0;
  const queryForLinks = result?.query || initialQuery.trim();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <SearchBox
          variant="page"
          testId="search-page-input"
          initialQuery={initialQuery}
          autoFocus
        />
        {history.length > 0 ? (
          <div
            className="flex flex-col gap-2 rounded-card border border-line bg-card p-4 text-start"
            data-testid="search-history"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-ink">
                {t('history.title')}
              </h2>
              <Button
                type="button"
                variant="quiet"
                data-testid="search-history-clear"
                onClick={() => {
                  clearSearchHistory();
                }}
              >
                <span>{t('history.clear')}</span>
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {history.map((term) => (
                <Button
                  key={term}
                  type="button"
                  variant="secondary"
                  aria-label={t('history.itemLabel', { term })}
                  data-testid="search-history-item"
                  onClick={() =>
                    router.push(`/search?q=${encodeURIComponent(term)}`)
                  }
                >
                  <span dir="auto">{term}</span>
                </Button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <SearchFilters
        initial={initialFilters}
        categories={categories}
        locale={locale}
        onSubmit={handleFilterSubmit}
        onClear={handleFilterClear}
      />

      {loadAllError ? (
        <Notice tone="danger" live>
          {loadAllError}
        </Notice>
      ) : null}

      {showNoResults ? (
        <div
          data-testid="search-no-results"
          className="flex flex-col items-start gap-4 rounded-card border border-dashed border-line bg-card p-6 text-start"
        >
          <h2 className="text-lg font-semibold text-ink" dir="auto">
            {t('noResults.title', { text: queryForLinks })}
          </h2>
          {result?.meaningUnavailable && !result.meaningDisabled ? (
            <p className="text-xs text-muted" data-testid="search-ai-off-note">
              {t('aiOffNote')}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <LinkButton
              href={`/expert?text=${encodeURIComponent(queryForLinks)}`}
              variant="action"
              data-testid="search-no-results-expert"
            >
              <span>{t('noResults.askExpert')}</span>
            </LinkButton>
            <LinkButton
              href={`/projects/new?text=${encodeURIComponent(queryForLinks)}`}
              variant="secondary"
              data-testid="search-no-results-project"
            >
              <span>{t('noResults.startProject')}</span>
            </LinkButton>
          </div>
        </div>
      ) : null}

      {result && result.total > 0 ? (
        <SearchResults
          result={result}
          locale={locale}
          testId="search-results"
          expandedGroups={expandedGroups}
          onShowAll={(group) => {
            void handleShowAll(group);
          }}
          loadingAll={loadingAll}
        />
      ) : null}

      <PhotoSearchPanel locale={locale} />
    </div>
  );
}
