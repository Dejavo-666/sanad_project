'use client';

import { useEffect, useRef, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Notice,
  StageProgress,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useJob } from '@/lib/use-job';
import type { DocumentView } from '@/modules/documents/types';
import {
  LimitNotice,
  readLimitError,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';
import ManualSearchResult from './ManualSearchResult';
import type {
  ManualSearchOwnDocument,
  ManualSearchProductSummary,
  ManualSearchView,
} from '../types';

export type ManualSearchPanelProps = {
  projectId: string;
  locale: LocaleCode;
  product: ManualSearchProductSummary | null;
  matchingDocuments: ManualSearchOwnDocument[];
  initialSearch: ManualSearchView | null;
  onDocumentsChanged?: (documents: DocumentView[]) => void;
  onOpenAddManual: () => void;
};

const SEARCH_ERROR_CODES = new Set([
  'no_confirmed_product',
  'no_product_details',
  'rate_limited',
  'ai_unavailable',
  'budget_reached',
  'ai_failed',
  'not_found',
  'generic',
]);

export function ManualSearchPanel({
  projectId,
  locale,
  product,
  matchingDocuments,
  initialSearch,
  onDocumentsChanged,
  onOpenAddManual,
}: ManualSearchPanelProps) {
  const t = useTranslations('manualsearch');
  const [search, setSearch] = useState<ManualSearchView | null>(initialSearch);
  const [cachedNotice, setCachedNotice] = useState(false);
  const [starting, setStarting] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);
  const handledJobRef = useRef<string | null>(null);
  const job = useJob<{ searchId?: string }>(jobId);

  const resolveErrorMessage = (code: string | null | undefined): string => {
    if (code && SEARCH_ERROR_CODES.has(code)) {
      return t(`errors.${code as 'generic'}`);
    }
    return t('errors.generic');
  };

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
    async function completeJob() {
      if (job.status === 'failed') {
        await Promise.resolve();
        if (!cancelled) {
          setError(resolveErrorMessage(job.error));
          setJobId(null);
          setStarting(false);
        }
        return;
      }
      try {
        const response = await fetch(
          `/api/projects/${encodeURIComponent(projectId)}/manual-search`,
          { cache: 'no-store' },
        );
        if (!response.ok) {
          if (!cancelled) {
            setError(t('errors.generic'));
          }
        } else {
          const payload = (await response.json()) as {
            search?: ManualSearchView | null;
          };
          if (!cancelled) {
            setSearch(payload.search ?? null);
            setCachedNotice(false);
          }
        }
      } catch {
        if (!cancelled) {
          setError(t('errors.generic'));
        }
      } finally {
        if (!cancelled) {
          setJobId(null);
          setStarting(false);
        }
      }
    }

    void completeJob();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, job.status, job.error, projectId]);

  const handleStart = async () => {
    if (!product || starting || jobId !== null) {
      return;
    }
    setStarting(true);
    setError(null);
    setLimitError(null);
    setCachedNotice(false);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/manual-search`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({}),
        },
      );
      if (!response.ok) {
        const limit = await readLimitError(response);
        if (limit) {
          setLimitError(limit);
          setStarting(false);
          return;
        }
        let message = t('errors.generic');
        try {
          const payload = (await response.json()) as {
            error?: { code?: string; message?: string };
          };
          if (payload.error?.message) {
            message = payload.error.message;
          } else {
            message = resolveErrorMessage(payload.error?.code);
          }
        } catch {
          // Keep the generic message.
        }
        setError(message);
        setStarting(false);
        return;
      }
      const payload = (await response.json()) as {
        jobId?: string | null;
        cached?: boolean;
        search?: ManualSearchView;
      };
      if (payload.cached && payload.search) {
        setSearch(payload.search);
        setCachedNotice(true);
        setStarting(false);
        return;
      }
      if (payload.jobId) {
        handledJobRef.current = null;
        setJobId(payload.jobId);
        return;
      }
      setStarting(false);
    } catch {
      setError(t('errors.generic'));
      setStarting(false);
    }
  };

  const isSearching =
    starting ||
    (jobId !== null &&
      (job.status === null ||
        job.status === 'queued' ||
        job.status === 'running'));

  const stageLabel = (() => {
    if (job.status === 'done') {
      return t('stages.done');
    }
    if (job.stage === 'saving') {
      return t('stages.saving');
    }
    return t('stages.searching');
  })();

  if (!product) {
    return (
      <div
        className="flex flex-col gap-3 rounded-card border border-line bg-page p-4"
        data-testid="manual-search-panel"
      >
        <p className="text-sm text-muted">{t('product.noProduct')}</p>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-4 rounded-card border border-line bg-page p-4"
      data-testid="manual-search-panel"
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-semibold text-ink">
          {t('section.title')}
        </h3>
        <p className="max-w-[68ch] text-sm text-muted">
          {t('section.description')}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="font-semibold text-ink">{t('product.label')}:</span>
          {product.manufacturer ? (
            <span>
              {t('product.manufacturer', {
                manufacturer: product.manufacturer,
              })}
            </span>
          ) : null}
          {product.model ? (
            <span>
              <Tech mono>{product.model}</Tech>
            </span>
          ) : null}
        </div>
      </div>

      <div
        className="flex flex-col gap-2 rounded-card border border-line bg-card p-3"
        data-testid="manual-search-own-documents"
      >
        <p className="text-sm font-semibold text-ink">
          {t('ownDocuments.title')}
        </p>
        <p className="text-xs text-muted">
          {t('ownDocuments.description')}
        </p>
        {matchingDocuments.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {matchingDocuments.map((document) => (
              <li
                key={document.id}
                className="flex flex-wrap items-center gap-2 text-sm text-ink"
                data-testid="manual-search-own-doc"
              >
                <BookOpen
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-primary"
                />
                <span className="min-w-0 flex-1 break-words font-medium">
                  {document.title}
                </span>
                {document.models.length > 0 ? (
                  <span className="flex flex-wrap items-center gap-1 text-xs text-muted">
                    {document.models.slice(0, 3).map((model) => (
                      <Badge key={model} tone="neutral">
                        <Tech mono>{model}</Tech>
                      </Badge>
                    ))}
                  </span>
                ) : null}
                <Badge tone="info">{t('ownDocuments.saved')}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted">{t('ownDocuments.empty')}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="action"
            loading={isSearching}
            disabled={isSearching}
            onClick={() => void handleStart()}
            data-testid="manual-search-start"
          >
            <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>
              {isSearching ? t('start.searching') : t('start.button')}
            </span>
          </Button>
        </div>
        <p className="max-w-[68ch] text-xs text-muted">
          {t('start.costNote')}
        </p>
        {cachedNotice ? (
          <p className="text-xs font-medium text-info" data-testid="manual-search-cached">
            {t('start.cachedNote')}
          </p>
        ) : null}
      </div>

      {limitError ? (
        <LimitNotice {...limitError} />
      ) : null}

      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}

      {isSearching ? (
        <div data-testid="manual-search-progress">
          <StageProgress
            stage={stageLabel}
            value={Math.max(5, job.progress)}
          />
        </div>
      ) : null}

      {search ? (
        <ManualSearchResult
          key={search.id}
          search={search}
          product={product}
          projectId={projectId}
          locale={locale}
          onDocumentsChanged={onDocumentsChanged}
          onOpenAddManual={onOpenAddManual}
        />
      ) : null}
    </div>
  );
}

export default ManualSearchPanel;
