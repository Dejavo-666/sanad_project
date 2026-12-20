'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Notice, Section } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useJob } from '@/lib/use-job';
import { UploadButton } from '@/modules/uploads/components/UploadButton';
import type { Upload } from '@/modules/uploads/types';
import { buildPhotoQueryText } from '../photo-query';
import {
  photoUnderstandingSchema,
  type PhotoUnderstanding,
  type SearchPhotoJobResult,
  type SearchResult,
} from '../types';
import { PhotoChips } from './PhotoChips';
import { SearchResults } from './SearchResults';

function cloneUnderstanding(value: PhotoUnderstanding): PhotoUnderstanding {
  return {
    what: { ...value.what },
    codes: [...value.codes],
    words: { en: [...value.words.en], ar: [...value.words.ar] },
  };
}

function parsePhotoJobResult(raw: unknown): SearchPhotoJobResult | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return null;
  }
  const record = raw as Record<string, unknown>;
  const understood = photoUnderstandingSchema.safeParse(record.understood);
  const search = record.search;
  if (
    !understood.success ||
    typeof search !== 'object' ||
    search === null ||
    Array.isArray(search) ||
    !Array.isArray((search as { groups?: unknown }).groups)
  ) {
    return null;
  }
  return {
    uploadId: typeof record.uploadId === 'string' ? record.uploadId : '',
    understood: understood.data,
    query: typeof record.query === 'string' ? record.query : '',
    search: search as SearchResult,
  };
}

export type PhotoSearchPanelProps = {
  locale: LocaleCode;
};

export function PhotoSearchPanel({ locale }: PhotoSearchPanelProps) {
  const t = useTranslations('search');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [understood, setUnderstood] = useState<PhotoUnderstanding | null>(null);
  const [photoResult, setPhotoResult] = useState<SearchResult | null>(null);
  const [editVersion, setEditVersion] = useState(0);
  const [rerunning, setRerunning] = useState(false);
  const [rerunError, setRerunError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const jobState = useJob<SearchPhotoJobResult>(jobId);

  const setUploadedResult = useCallback((parsed: SearchPhotoJobResult) => {
    setUnderstood(cloneUnderstanding(parsed.understood));
    setPhotoResult(parsed.search);
    setEditVersion(0);
    setRerunError(null);
  }, []);

  useEffect(() => {
    if (!jobId) return undefined;
    if (jobState.status !== 'done' && jobState.status !== 'failed') {
      return undefined;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      if (jobState.status === 'failed') {
        setUploadError(
          jobState.error === 'ai_unavailable' ||
            jobState.error === 'budget_reached'
            ? t('photo.aiOff')
            : t('photo.jobFailed'),
        );
        return;
      }
      const parsed = parsePhotoJobResult(jobState.result);
      if (!parsed) {
        console.warn('[search] invalid photo search job result');
        setUploadError(t('photo.jobFailed'));
        return;
      }
      setUploadedResult(parsed);
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    jobId,
    jobState.error,
    jobState.result,
    jobState.status,
    setUploadedResult,
    t,
  ]);

  const handleUploaded = async (upload: Upload) => {
    setUploadError(null);
    setRerunError(null);
    setUnderstood(null);
    setPhotoResult(null);
    setJobId(null);
    try {
      const response = await fetch('/api/search/photo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({ uploadId: upload.id }),
      });
      if (!response.ok) {
        let message: string | null = null;
        try {
          const payload = (await response.json()) as {
            error?: { message?: string };
          };
          message =
            typeof payload.error?.message === 'string'
              ? payload.error.message
              : null;
        } catch (error) {
          console.warn('[search] could not parse photo error', error);
        }
        setUploadError(message ?? t('photo.uploadError'));
        return;
      }
      const payload = (await response.json()) as { jobId?: string };
      if (typeof payload.jobId === 'string' && payload.jobId.length > 0) {
        setJobId(payload.jobId);
      } else {
        setUploadError(t('photo.uploadError'));
      }
    } catch (error) {
      console.warn('[search] photo upload search failed', error);
      setUploadError(t('photo.uploadError'));
    }
  };

  const updateUnderstanding = (
    updater: (current: PhotoUnderstanding) => PhotoUnderstanding,
  ) => {
    setUnderstood((current) => (current ? updater(current) : current));
    setEditVersion((value) => value + 1);
  };

  useEffect(() => {
    if (editVersion === 0 || !understood) return undefined;
    const queryText = buildPhotoQueryText(understood);
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void (async () => {
        setRerunning(true);
        setRerunError(null);
        try {
          const response = await fetch(
            `/api/search?q=${encodeURIComponent(queryText)}&wordsOnly=1&limit=10`,
            {
              signal: controller.signal,
              cache: 'no-store',
              headers: { 'x-locale': locale },
            },
          );
          if (!response.ok) {
            throw new Error(`status_${response.status}`);
          }
          const payload = (await response.json()) as SearchResult;
          if (controller.signal.aborted || requestId !== requestIdRef.current) {
            return;
          }
          if (Array.isArray(payload.groups) && Array.isArray(payload.hits)) {
            setPhotoResult(payload);
          }
        } catch (error) {
          if (
            controller.signal.aborted ||
            (error instanceof DOMException && error.name === 'AbortError')
          ) {
            return;
          }
          console.warn('[search] photo word search update failed', error);
          if (requestId === requestIdRef.current) {
            setRerunError(t('photo.rerunFailed'));
          }
        } finally {
          if (!controller.signal.aborted && requestId === requestIdRef.current) {
            setRerunning(false);
          }
        }
      })();
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [editVersion, understood, locale, t]);

  const waiting =
    jobId !== null &&
    jobState.status !== 'done' &&
    jobState.status !== 'failed';
  const waitingKey =
    jobState.stage === 'searching' || jobState.stage === 'understanding'
      ? 'searching'
      : 'reading';

  return (
    <Section
      id="search-photo"
      title={t('photo.title')}
      description={t('photo.description')}
    >
      <div
        className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start"
        data-testid="photo-search-panel"
      >
        <UploadButton
          kinds={['image']}
          multiple={false}
          onUploaded={(upload) => {
            void handleUploaded(upload);
          }}
          onError={(message) => setUploadError(message)}
        />
        {waiting ? (
          <p
            role="status"
            data-testid="photo-search-waiting"
            className="text-sm text-muted"
          >
            {t(`photo.${waitingKey}`)}
          </p>
        ) : null}
        {uploadError ? (
          <Notice tone="danger" live>
            {uploadError}
          </Notice>
        ) : null}

        {understood ? (
          <div className="flex flex-col gap-4" data-testid="photo-understood">
            <p
              className="text-base font-medium text-ink"
              dir="auto"
              data-testid="photo-understood-line"
            >
              {t.rich('photo.understoodLine', {
                what:
                  understood.what[locale] ||
                  understood.what.en ||
                  understood.what.ar,
                codes:
                  understood.codes.filter((code) => code.trim()).join(', ') ||
                  '—',
                code: (chunks) => <bdi dir="ltr">{chunks}</bdi>,
              })}
            </p>
            <p className="text-xs text-muted">{t('photo.editHint')}</p>
            <PhotoChips
              locale={locale}
              understanding={understood}
              onChange={updateUnderstanding}
            />
            {rerunning ? (
              <p role="status" className="text-xs text-muted">
                {t('photo.rerunning')}
              </p>
            ) : null}
            {rerunError ? (
              <Notice tone="danger" live>
                {rerunError}
              </Notice>
            ) : null}
          </div>
        ) : null}

        {photoResult ? (
          <div data-testid="photo-search-results">
            <SearchResults
              result={photoResult}
              locale={locale}
              testId="photo-search-results-inner"
            />
          </div>
        ) : null}
      </div>
    </Section>
  );
}
