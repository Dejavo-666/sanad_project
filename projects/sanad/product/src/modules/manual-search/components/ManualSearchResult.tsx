'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Checkbox,
  Notice,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useJob } from '@/lib/use-job';
import type { DocumentView, IngestDocumentResult } from '@/modules/documents/types';
import {
  LimitNotice,
  readLimitError,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';
import {
  assessManualFit,
  documentModelList,
  type ManualFitAssessment,
  type ManualSearchLinkView,
  type ManualSearchProductSummary,
  type ManualSearchView,
} from '../types';
import SearchAnswerView from './SearchAnswerView';

export type ManualSearchResultProps = {
  search: ManualSearchView;
  product: ManualSearchProductSummary;
  projectId: string;
  locale: LocaleCode;
  onDocumentsChanged?: (documents: DocumentView[]) => void;
  onOpenAddManual: () => void;
};

type AddOutcome =
  | {
      kind: 'success';
      message: string;
      detail?: string;
      document?: DocumentView;
    }
  | {
      kind: 'warning';
      message: string;
      document?: DocumentView;
    }
  | {
      kind: 'refused';
      document?: DocumentView;
    }
  | {
      kind: 'error';
      message: string;
    };

type ActiveAddJob = {
  index: number;
  documentId: string;
  jobId: string;
  deduplicated: boolean;
};

const REFUSED_OR_UPLOAD_ERROR_CODES = new Set([
  'invalid_url',
  'ssrf_blocked',
  'robots_disallowed',
  'source_access_denied',
  'too_many_redirects',
  'fetch_timeout',
  'fetch_failed',
  'document_too_large',
  'unsupported_type',
  'too_many_pages',
  'pdf_password_protected',
  'pdf_corrupt',
  'empty_document',
]);

function assessmentMessageKey(
  assessment: ManualFitAssessment,
): 'add.fitExact' | 'add.fitSameFamily' | null {
  if (assessment === 'exact') {
    return 'add.fitExact';
  }
  if (assessment === 'same_family') {
    return 'add.fitSameFamily';
  }
  return null;
}

export function ManualSearchResult({
  search,
  product,
  projectId,
  locale,
  onDocumentsChanged,
  onOpenAddManual,
}: ManualSearchResultProps) {
  const t = useTranslations('manualsearch');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [forModel, setForModel] = useState(false);
  const [mayUse, setMayUse] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeJob, setActiveJob] = useState<ActiveAddJob | null>(null);
  const [outcome, setOutcome] = useState<AddOutcome | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);
  const handledJobRef = useRef<string | null>(null);
  const addJob = useJob<{ documentId?: string }>(activeJob?.jobId ?? null);

  const resolveErrorMessage = (code: string | null | undefined): string => {
    if (
      code &&
      [
        'no_confirmed_product',
        'no_product_details',
        'rate_limited',
        'ai_unavailable',
        'budget_reached',
        'ai_failed',
        'not_found',
        'generic',
      ].includes(code)
    ) {
      return t(`errors.${code as 'generic'}`);
    }
    return t('errors.generic');
  };

  const refreshProjectDocuments = async (): Promise<DocumentView[]> => {
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/documents`,
        { cache: 'no-store' },
      );
      if (!response.ok) {
        return [];
      }
      const payload = (await response.json()) as {
        documents?: DocumentView[];
      };
      return payload.documents ?? [];
    } catch {
      return [];
    }
  };

  useEffect(() => {
    if (!activeJob) {
      return;
    }
    if (addJob.status !== 'done' && addJob.status !== 'failed') {
      return;
    }
    const key = `${activeJob.jobId}:${addJob.status}`;
    if (handledJobRef.current === key) {
      return;
    }
    handledJobRef.current = key;

    let cancelled = false;
    async function completeAdd() {
      const documents = await refreshProjectDocuments();
      if (cancelled) {
        return;
      }
      if (documents.length > 0) {
        onDocumentsChanged?.(documents);
      }
      const document =
        documents.find((item) => item.id === activeJob?.documentId) ?? null;
      if (document) {
        if (document.status === 'failed') {
          setOutcome({
            kind: 'refused',
            document,
          });
        } else {
          const assessment = assessManualFit(
            product,
            documentModelList(document),
          );
          const messageKey = assessmentMessageKey(assessment);
          if (document.fits === false || assessment === 'different') {
            setOutcome({
              kind: 'warning',
              message: t('add.fitDifferentWarning'),
              document,
            });
          } else {
            setOutcome({
              kind: 'success',
              message: t('add.done'),
              detail: messageKey ? t(messageKey) : undefined,
              document,
            });
          }
        }
      } else if (addJob.status === 'failed') {
        const code = addJob.error;
        if (code && REFUSED_OR_UPLOAD_ERROR_CODES.has(code)) {
          setOutcome({ kind: 'refused' });
        } else {
          setOutcome({
            kind: 'error',
            message: resolveErrorMessage(code),
          });
        }
      } else {
        setOutcome({
          kind: 'error',
          message: t('add.errorGeneric'),
        });
      }
      setActiveJob(null);
      setSubmitting(false);
    }

    void completeAdd();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeJob, addJob.status]);

  const handleSubmitAdd = async (link: ManualSearchLinkView) => {
    if (submitting || !link.isSafeHttp) {
      return;
    }
    setSubmitting(true);
    setOutcome(null);
    setLimitError(null);
    try {
      const body: Record<string, unknown> = {
        url: link.url,
        projectId,
      };
      if (link.title.trim().length > 0) {
        body.title = link.title.trim();
      }
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const limit = await readLimitError(response);
        if (limit) {
          setLimitError(limit);
          setSubmitting(false);
          return;
        }
        let message = t('add.errorGeneric');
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
        setOutcome({ kind: 'error', message });
        setSubmitting(false);
        return;
      }
      const result = (await response.json()) as IngestDocumentResult;
      if (result.jobId) {
        handledJobRef.current = null;
        setActiveJob({
          index: link.index,
          documentId: result.document.id,
          jobId: result.jobId,
          deduplicated: result.deduplicated,
        });
        return;
      }
      if (result.document.status === 'failed') {
        setOutcome({ kind: 'refused', document: result.document });
        setSubmitting(false);
        return;
      }
      const documents = await refreshProjectDocuments();
      if (documents.length > 0) {
        onDocumentsChanged?.(documents);
      }
      const document =
        documents.find((item) => item.id === result.document.id) ??
        result.document;
      const assessment = assessManualFit(product, documentModelList(document));
      const messageKey = assessmentMessageKey(assessment);
      if (document.fits === false || assessment === 'different') {
        setOutcome({
          kind: 'warning',
          message: t('add.fitDifferentWarning'),
          document,
        });
      } else {
        setOutcome({
          kind: 'success',
          message: result.deduplicated ? t('add.duplicate') : t('add.done'),
          detail: messageKey ? t(messageKey) : undefined,
          document,
        });
      }
      setSubmitting(false);
    } catch {
      setOutcome({ kind: 'error', message: t('add.errorGeneric') });
      setSubmitting(false);
    }
  };

  const selectedLink =
    selectedIndex !== null ? search.links[selectedIndex] ?? null : null;

  return (
    <div
      className="flex flex-col gap-4 rounded-card border border-line bg-card p-4"
      data-testid="manual-search-result"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold text-ink">
          {t('result.title')}
        </h3>
        <span className="text-xs text-muted">
          {t('result.expiresNote', { date: search.expiresAt.slice(0, 10) })}
        </span>
      </div>

      <SearchAnswerView
        answer={search.answer}
        links={search.links}
        testIdPrefix="manual-search"
        linkKind="manual"
        renderLinkAction={(link) => (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setSelectedIndex(link.index);
                setForModel(false);
                setMayUse(false);
                setOutcome(null);
                setLimitError(null);
              }}
              data-testid="manual-search-add-button"
            >
              {t('add.button')}
            </Button>
          </div>
        )}
      />

      {search.nothingOfficial ? (
        <div data-testid="manual-search-nothing-found">
          <Notice
            tone="info"
            title={t('nothingFound.title')}
            action={
              <Button
                variant="secondary"
                onClick={onOpenAddManual}
                data-testid="manual-search-nothing-upload"
              >
                {t('nothingFound.upload')}
              </Button>
            }
          >
            <div className="flex flex-col gap-1">
              <p>{t('nothingFound.text')}</p>
              <p>{t('nothingFound.uploadHint')}</p>
              <p>{t('nothingFound.generalGuidance')}</p>
            </div>
          </Notice>
        </div>
      ) : null}

      {selectedLink ? (
        <div
          className="flex flex-col gap-3 rounded-card border border-primary/30 bg-primary-soft p-4"
          data-testid="manual-search-add-confirm"
        >
          <p className="text-sm font-semibold text-ink">
            {t('add.button')}
          </p>
          <Checkbox
            checked={forModel}
            onChange={(event) => setForModel(event.target.checked)}
            label={t('add.confirmForModel')}
            data-testid="manual-search-add-for-model"
          />
          <Checkbox
            checked={mayUse}
            onChange={(event) => setMayUse(event.target.checked)}
            label={t('add.confirmMayUse')}
            data-testid="manual-search-add-may-use"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="action"
              loading={submitting}
              disabled={!forModel || !mayUse || submitting}
              onClick={() => void handleSubmitAdd(selectedLink)}
              data-testid="manual-search-add-submit"
            >
              {t('add.submit')}
            </Button>
          </div>
        </div>
      ) : null}

      {limitError ? <LimitNotice {...limitError} /> : null}

      {outcome ? (
        <div data-testid="manual-search-add-outcome">
          {outcome.kind === 'success' ? (
            <Notice tone="success" live>
              <p>{outcome.message}</p>
              {outcome.detail ? <p>{outcome.detail}</p> : null}
            </Notice>
          ) : null}
          {outcome.kind === 'warning' ? (
            <div data-testid="manual-search-fit-warning">
              <Notice tone="warning" live>
                {outcome.message}
              </Notice>
            </div>
          ) : null}
          {outcome.kind === 'error' ? (
            <Notice tone="danger" live>
              {outcome.message}
            </Notice>
          ) : null}
          {outcome.kind === 'refused' ? (
            <Notice
              tone="warning"
              live
              title={t('add.refusedTitle')}
              action={
                <Button
                  variant="secondary"
                  onClick={onOpenAddManual}
                  data-testid="manual-search-upload-instead"
                >
                  {t('add.uploadInstead')}
                </Button>
              }
            >
              {t('add.refusedText')}
            </Notice>
          ) : null}
        </div>
      ) : null}

    </div>
  );
}

export default ManualSearchResult;
