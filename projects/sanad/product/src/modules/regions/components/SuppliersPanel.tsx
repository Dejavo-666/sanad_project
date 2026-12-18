'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  Input,
  Notice,
  StageProgress,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useJob } from '@/lib/use-job';
import SearchAnswerView from '@/modules/manual-search/components/SearchAnswerView';
import type { SupplierSearchView, SupplierView } from '../types';

export type SuppliersPanelProps = {
  country: string | null;
  city: string | null;
  initialSuppliers: readonly SupplierView[];
  initialSearch: SupplierSearchView | null;
  locale: LocaleCode;
};

type SupplierResponse = {
  supplier?: SupplierView;
  error?: { code?: string; message?: string };
};

type SearchResponse = {
  jobId?: string;
  error?: { code?: string; message?: string };
};

export function SuppliersPanel({
  country,
  city,
  initialSuppliers,
  initialSearch,
  locale,
}: SuppliersPanelProps) {
  const t = useTranslations('regions');
  const nameId = useId();
  const cityId = useId();
  const categoriesId = useId();
  const urlId = useId();
  const phoneId = useId();
  const searchItemId = useId();
  const searchCityId = useId();

  const [suppliers, setSuppliers] = useState<SupplierView[]>([
    ...initialSuppliers,
  ]);
  const [form, setForm] = useState({
    name: '',
    city: city ?? '',
    categories: '',
    url: '',
    phone: '',
  });
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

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

  const addSupplier = async () => {
    if (adding) return;
    setFormError(null);
    setFormSuccess(null);
    if (form.name.trim().length === 0) {
      setFormError(t('suppliers.nameRequired'));
      return;
    }
    setAdding(true);
    try {
      const response = await fetch('/api/suppliers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          city: form.city.trim(),
          categories: form.categories.trim(),
          url: form.url.trim(),
          phone: form.phone.trim(),
          ...(country ? { country } : {}),
        }),
      });
      let payload: SupplierResponse = {};
      try {
        payload = (await response.json()) as SupplierResponse;
      } catch {
        payload = {};
      }
      if (!response.ok || !payload.supplier) {
        setFormError(payload.error?.message ?? t('suppliers.error'));
        setAdding(false);
        return;
      }
      setSuppliers((previous) => [payload.supplier!, ...previous]);
      setFormSuccess(t('suppliers.added'));
      setForm({ name: '', city: form.city, categories: '', url: '', phone: '' });
      setAdding(false);
    } catch {
      setFormError(t('suppliers.error'));
      setAdding(false);
    }
  };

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
    <div className="flex flex-col gap-5" data-testid="suppliers-panel">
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

      <div className="flex flex-col gap-3" data-testid="suppliers-list-section">
        {suppliers.length === 0 ? (
          <p className="text-sm text-muted" data-testid="suppliers-empty">
            {t('suppliers.empty')}
          </p>
        ) : (
          <ul className="flex flex-col gap-3" data-testid="suppliers-list">
            {suppliers.map((supplier) => (
              <li key={supplier.id} data-testid="supplier-item">
                <Card padding="sm" className="flex flex-col gap-2 bg-page">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-semibold text-ink" dir="auto">
                      {supplier.name}
                    </span>
                    {supplier.waitingForApproval ? (
                      <Badge tone="warning">
                        {t('suppliers.waitingForApproval')}
                      </Badge>
                    ) : supplier.status === 'approved' ? (
                      <Badge tone="success">{t('suppliers.approved')}</Badge>
                    ) : null}
                  </div>
                  {supplier.city ? (
                    <p className="text-sm text-muted" dir="auto">
                      {supplier.city}
                    </p>
                  ) : null}
                  {supplier.categories.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {supplier.categories.map((category) => (
                        <Badge key={category} tone="neutral">
                          <span dir="auto">{category}</span>
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    {supplier.url ? (
                      <a
                        href={supplier.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="break-all font-medium text-primary underline underline-offset-2"
                      >
                        {supplier.url}
                      </a>
                    ) : null}
                    {supplier.phone ? (
                      <Tech mono className="text-muted">
                        {supplier.phone}
                      </Tech>
                    ) : null}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-card border border-line bg-card p-4">
        <h3 className="text-base font-semibold text-ink">
          {t('suppliers.addTitle')}
        </h3>
        {formSuccess ? (
          <Notice tone="success" live>
            {formSuccess}
          </Notice>
        ) : null}
        {formError ? (
          <div data-testid="supplier-form-error">
            <Notice tone="danger" live>
              {formError}
            </Notice>
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label
            htmlFor={nameId}
            className="flex flex-col gap-1.5 text-sm font-medium text-ink"
          >
            <span>{t('suppliers.name')}</span>
            <Input
              id={nameId}
              name="supplierName"
              value={form.name}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, name: event.target.value }))
              }
              dir="auto"
              required
              maxLength={200}
              data-testid="supplier-name"
            />
          </label>
          <label
            htmlFor={cityId}
            className="flex flex-col gap-1.5 text-sm font-medium text-ink"
          >
            <span>{t('suppliers.city')}</span>
            <Input
              id={cityId}
              name="supplierCity"
              value={form.city}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, city: event.target.value }))
              }
              dir="auto"
              maxLength={100}
              data-testid="supplier-city"
            />
          </label>
          <label
            htmlFor={categoriesId}
            className="flex flex-col gap-1.5 text-sm font-medium text-ink sm:col-span-2"
          >
            <span>{t('suppliers.categories')}</span>
            <Input
              id={categoriesId}
              name="supplierCategories"
              value={form.categories}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  categories: event.target.value,
                }))
              }
              dir="auto"
              maxLength={500}
              data-testid="supplier-categories"
            />
            <span className="text-xs font-normal text-muted">
              {t('suppliers.categoriesHint')}
            </span>
          </label>
          <label
            htmlFor={urlId}
            className="flex flex-col gap-1.5 text-sm font-medium text-ink"
          >
            <span>{t('suppliers.website')}</span>
            <Input
              id={urlId}
              name="supplierUrl"
              type="url"
              dir="ltr"
              value={form.url}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, url: event.target.value }))
              }
              maxLength={2048}
              data-testid="supplier-url"
            />
            <span className="text-xs font-normal text-muted">
              {t('suppliers.websiteHint')}
            </span>
          </label>
          <label
            htmlFor={phoneId}
            className="flex flex-col gap-1.5 text-sm font-medium text-ink"
          >
            <span>{t('suppliers.phone')}</span>
            <Input
              id={phoneId}
              name="supplierPhone"
              type="tel"
              dir="ltr"
              value={form.phone}
              onChange={(event) =>
                setForm((previous) => ({ ...previous, phone: event.target.value }))
              }
              maxLength={40}
              data-testid="supplier-phone"
            />
            <span className="text-xs font-normal text-muted">
              {t('suppliers.phoneHint')}
            </span>
          </label>
        </div>
        <div>
          <Button
            variant="primary"
            loading={adding}
            disabled={adding}
            onClick={() => void addSupplier()}
            data-testid="supplier-submit"
          >
            <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{adding ? t('suppliers.adding') : t('suppliers.submit')}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default SuppliersPanel;
