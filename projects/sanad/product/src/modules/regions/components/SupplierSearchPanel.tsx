'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Input, Notice, StageProgress } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useJob } from '@/lib/use-job';
import SearchAnswerView from '@/modules/manual-search/components/SearchAnswerView';
import type { SupplierSearchView } from '../types';

type SearchResponse = {
  jobId?: string;
  error?: { code?: string; message?: string };
};

// The online shop search on the region page: starts a search job, shows its
// progress and the answer with its links.
export function SupplierSearchPanel({
  country,
  city,
  initialSearch,
  locale,
}: {
  country: string | null;
  city: string | null;
  initialSearch: SupplierSearchView | null;
  locale: LocaleCode;
}) {
  const t = useTranslations('regions');
  const searchItemId = useId();
  const searchCityId = useId();
  const [searchItem, setSearchItem] = useState('');
  const [searchCity, setSearchCity] = useState(city ?? '');
  const [search, setSearch] = useState<SupplierSearchView | null>(
    initialSearch,
  );
  const [startingSearch, setStartingSearch] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchCached, setSearchCached] = useState(false);
  const handledJobRef = useRef<string | null>(null);
  const job = useJob<{ searchId?: string }>(jobId);

  useEffect(() => {
    if (!jobId) {
      return;
    }
    if (job.status !== 'done' && job.status !== 'failed') {
      return;
    }
    const key = `${jobId}:${job.status}`;
    if (handledJobRef.current === key) {
      return;
    }
    handledJobRef.current = key;
    let cancelled = false;
    async function complete() {
      if (job.status === 'failed') {
        if (!cancelled) {
          setSearchError(
            job.error === 'rate_limited'
              ? t('suppliers.searchRateLimited')
              : job.error === 'ai_unavailable' || job.error === 'budget_reached'
                ? t('suppliers.searchAiUnavailable')
                : t('suppliers.searchFailed'),
          );
          setJobId(null);
          setStartingSearch(false);
        }
        return;
      }
      try {
        const params = new URLSearchParams();
        if (country) params.set('country', country);
        if (searchCity.trim()) params.set('city', searchCity.trim());
        if (searchItem.trim()) params.set('item', searchItem.trim());
        const response = await fetch(
          `/api/suppliers/search?${params.toString()}`,
          { cache: 'no-store' },
        );
        if (response.ok) {
          const payload = (await response.json()) as {
            search?: SupplierSearchView | null;
          };
          if (!cancelled) {
            setSearch(payload.search ?? null);
            setSearchCached(Boolean(payload.search));
          }
        } else if (!cancelled) {
          setSearchError(t('suppliers.searchFailed'));
        }
      } catch {
        if (!cancelled) {
          setSearchError(t('suppliers.searchFailed'));
        }
      } finally {
        if (!cancelled) {
          setJobId(null);
          setStartingSearch(false);
        }
      }
    }
    void complete();
    return () => {
      cancelled = true;
    };
  }, [jobId, job.status, job.error, country, searchCity, searchItem, t]);

  const startSearch = async () => {
    if (startingSearch || jobId !== null) return;
    if (searchItem.trim().length === 0) {
      setSearchError(t('suppliers.error'));
      return;
    }
    setStartingSearch(true);
    setSearchError(null);
    setSearchCached(false);
    try {
      const response = await fetch('/api/suppliers/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          item: searchItem.trim(),
          city: searchCity.trim() || null,
          ...(country ? { country } : {}),
        }),
      });
      let payload: SearchResponse = {};
      try {
        payload = (await response.json()) as SearchResponse;
      } catch {
        payload = {};
      }
      if (!response.ok) {
        const code = payload.error?.code;
        setSearchError(
          code === 'rate_limited'
            ? t('suppliers.searchRateLimited')
            : code === 'ai_unavailable'
              ? t('suppliers.searchAiUnavailable')
              : code === 'budget_reached'
                ? t('suppliers.searchBudget')
                : payload.error?.message ?? t('suppliers.searchFailed'),
        );
        setStartingSearch(false);
        return;
      }
      if (payload.jobId) {
        handledJobRef.current = null;
        setJobId(payload.jobId);
      } else {
        setStartingSearch(false);
      }
    } catch {
      setSearchError(t('suppliers.searchFailed'));
      setStartingSearch(false);
    }
  };

  const running =
    startingSearch ||
    (jobId !== null &&
      (job.status === null ||
        job.status === 'queued' ||
        job.status === 'running'));

  return (
    <div className="flex flex-col gap-2 rounded-card border border-line bg-card p-4">
      <h3 className="text-base font-semibold text-ink">
        {t('suppliers.searchSectionTitle')}
      </h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label
          htmlFor={searchItemId}
          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
        >
          <span>{t('suppliers.searchItem')}</span>
          <Input
            id={searchItemId}
            value={searchItem}
            onChange={(event) => setSearchItem(event.target.value)}
            placeholder={t('suppliers.searchItemPlaceholder')}
            dir="auto"
            maxLength={200}
            data-testid="supplier-search-item"
          />
        </label>
        <label
          htmlFor={searchCityId}
          className="flex flex-col gap-1.5 text-sm font-medium text-ink"
        >
          <span>{t('suppliers.searchCity')}</span>
          <Input
            id={searchCityId}
            value={searchCity}
            onChange={(event) => setSearchCity(event.target.value)}
            dir="auto"
            maxLength={100}
            data-testid="supplier-search-city"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          loading={running}
          disabled={running}
          onClick={() => void startSearch()}
          data-testid="supplier-search-button"
        >
          <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>
            {running ? t('suppliers.searching') : t('suppliers.searchButton')}
          </span>
        </Button>
        {searchCached ? (
          <span className="text-xs text-muted" data-testid="supplier-search-cached">
            {t('suppliers.searchCached')}
          </span>
        ) : null}
      </div>
      {running && jobId ? (
        <div data-testid="supplier-search-progress">
          <StageProgress
            stage={t('suppliers.searching')}
            value={Math.max(5, job.progress)}
          />
        </div>
      ) : null}
      {searchError ? (
        <div data-testid="supplier-search-error">
          <Notice tone="danger" live>
            {searchError}
          </Notice>
        </div>
      ) : null}
      {search ? (
        <div
          className="flex flex-col gap-2 rounded-card border border-line bg-card p-3"
          data-testid="supplier-search-result"
        >
          <h4 className="text-sm font-semibold text-ink">
            {t('suppliers.searchSectionTitle')}
          </h4>
          <SearchAnswerView
            answer={search.answer}
            links={search.links}
            testIdPrefix="supplier-search"
            linkKind="supplier"
          />
        </div>
      ) : null}
    </div>
  );
}
