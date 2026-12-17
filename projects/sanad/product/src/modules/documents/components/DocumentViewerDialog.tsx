'use client';

import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Dialog,
  Notice,
  Tech,
  TrustBadge,
} from '@/components/ui';
import {
  documentSourceToTrustLevel,
  getDocumentFileUrl,
  type DocumentDetailView,
  type DocumentView,
} from '../types';

export type DocumentViewerDialogProps = {
  open: boolean;
  onClose: () => void;
  documentId: string | null;
  initialPage?: number;
  initialDocument?: DocumentView | null;
  onDocumentUpdated?: (doc: DocumentView) => void;
};

export function DocumentViewerDialog({
  open,
  onClose,
  documentId,
  initialPage = 1,
  initialDocument = null,
  onDocumentUpdated,
}: DocumentViewerDialogProps) {
  const t = useTranslations('documents');

  const [detail, setDetail] = useState<DocumentDetailView | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [page, setPage] = useState<number>(Math.max(1, initialPage));
  const [applyingSuggestion, setApplyingSuggestion] = useState(false);

  const activeDoc: DocumentView | null =
    detail && detail.id === documentId
      ? detail
      : initialDocument && initialDocument.id === documentId
        ? initialDocument
        : null;

  const isPdf =
    activeDoc?.mime === 'application/pdf' ||
    (activeDoc?.mime === null && Boolean(activeDoc?.uploadId));

  const requestKey = open && documentId ? `${documentId}:${initialPage}` : null;
  const loadingDetail = requestKey !== null && loadedKey !== requestKey;

  useEffect(() => {
    if (!open || !documentId) {
      return;
    }

    let cancelled = false;
    const targetPage = Math.max(1, initialPage);

    async function load() {
      try {
        const res = await fetch(
          `/api/documents/${encodeURIComponent(documentId!)}`,
          { cache: 'no-store' },
        );
        if (!res.ok || cancelled) {
          if (!cancelled) {
            setLoadedKey(`${documentId}:${initialPage}`);
          }
          return;
        }
        const payload = (await res.json()) as {
          document?: DocumentDetailView;
        };
        if (!cancelled) {
          if (payload.document) {
            setDetail(payload.document);
            setPage(
              payload.document.pages > 0
                ? Math.min(targetPage, payload.document.pages)
                : targetPage,
            );
          }
          setLoadedKey(`${documentId}:${initialPage}`);
        }
      } catch {
        if (!cancelled) {
          setLoadedKey(`${documentId}:${initialPage}`);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [open, documentId, initialPage]);

  const totalPages = activeDoc?.pages ?? 0;
  const displayedPage =
    loadedKey === requestKey ? page : Math.max(1, initialPage);
  const effectivePage =
    totalPages > 0
      ? Math.max(1, Math.min(displayedPage, totalPages))
      : Math.max(1, displayedPage);
  const pdfSrc =
    documentId && isPdf
      ? getDocumentFileUrl(documentId, effectivePage)
      : null;

  const handleSuggestionAction = async (
    action: 'acceptSuggestion' | 'dismissSuggestion',
  ) => {
    if (!documentId) {
      return;
    }
    setApplyingSuggestion(true);
    try {
      const res = await fetch(
        `/api/documents/${encodeURIComponent(documentId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ [action]: true }),
        },
      );
      if (res.ok) {
        const payload = (await res.json()) as { document?: DocumentView };
        if (payload.document) {
          setDetail((prev) =>
            prev
              ? { ...prev, ...payload.document }
              : { ...payload.document!, extractedText: null },
          );
          onDocumentUpdated?.(payload.document);
        }
      }
    } finally {
      setApplyingSuggestion(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={activeDoc?.title ?? t('viewer.dialogTitle')}
      size="lg"
      className="max-w-4xl"
    >
      <div
        className="flex flex-col gap-4"
        data-testid="document-viewer"
        data-document-id={documentId ?? ''}
        data-viewer-page={String(effectivePage)}
      >
        {activeDoc ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <TrustBadge
                level={documentSourceToTrustLevel(activeDoc.sourceType)}
              />
              {activeDoc.publisher ? (
                <span className="text-sm text-muted">
                  {t('card.publisherLabel', { publisher: activeDoc.publisher })}
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {pdfSrc ? (
                <a
                  href={pdfSrc}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-line bg-card px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary"
                >
                  <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{t('viewer.openInNewTab')}</span>
                </a>
              ) : null}

              {activeDoc.sourceUrl ? (
                <a
                  href={activeDoc.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="viewer-open-original"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-line bg-card px-3 text-sm font-medium text-primary transition-colors duration-150 hover:border-primary hover:bg-primary-soft"
                >
                  <ExternalLink
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0"
                  />
                  <span>{t('viewer.openOriginal')}</span>
                </a>
              ) : null}
            </div>
          </div>
        ) : null}

        {activeDoc && activeDoc.unreadablePages.length > 0 ? (
          <Notice tone="warning">
            {t('card.unreadableWarning', {
              pages: activeDoc.unreadablePages.join(', '),
            })}
          </Notice>
        ) : null}

        {activeDoc?.suggestedMeta ? (
          <div className="rounded-card border border-line bg-page p-4">
            <p className="text-sm font-semibold text-ink">
              {t('card.suggestedTitle')}
            </p>
            <p className="mt-1 text-xs text-muted">{t('card.suggestedHint')}</p>
            <div className="mt-2 flex flex-col gap-1 text-sm text-ink">
              {activeDoc.suggestedMeta.title ? (
                <p>
                  {t('card.suggestedTitleField', {
                    value: activeDoc.suggestedMeta.title,
                  })}
                </p>
              ) : null}
              {activeDoc.suggestedMeta.publisher ? (
                <p>
                  {t('card.suggestedPublisherField', {
                    value: activeDoc.suggestedMeta.publisher,
                  })}
                </p>
              ) : null}
              {activeDoc.suggestedMeta.language ? (
                <p>
                  {t('card.suggestedLanguageField', {
                    value: activeDoc.suggestedMeta.language,
                  })}
                </p>
              ) : null}
              {activeDoc.suggestedMeta.models.length > 0 ? (
                <p className="flex flex-wrap items-center gap-1.5">
                  <span>{t('card.suggestedModelsField')}</span>
                  {activeDoc.suggestedMeta.models.map((model) => (
                    <span
                      key={model}
                      className="rounded-control border border-line bg-card px-2 py-0.5 text-xs"
                    >
                      <Tech mono>{model}</Tech>
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="primary"
                loading={applyingSuggestion}
                onClick={() => void handleSuggestionAction('acceptSuggestion')}
              >
                {t('card.acceptSuggestion')}
              </Button>
              <Button
                variant="secondary"
                disabled={applyingSuggestion}
                onClick={() => void handleSuggestionAction('dismissSuggestion')}
              >
                {t('card.dismissSuggestion')}
              </Button>
            </div>
          </div>
        ) : null}

        {isPdf && pdfSrc ? (
          <div className="flex flex-col gap-3">
            {totalPages > 1 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-page px-3 py-2">
                <Button
                  variant="secondary"
                  disabled={effectivePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 rtl:-scale-x-100"
                  />
                  <span>{t('viewer.previousPage')}</span>
                </Button>

                <span
                  className="text-sm font-medium text-ink"
                  data-testid="viewer-page-indicator"
                >
                  {t('viewer.pageIndicator', {
                    page: effectivePage,
                    total: totalPages,
                  })}
                </span>

                <Button
                  variant="secondary"
                  disabled={effectivePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <span>{t('viewer.nextPage')}</span>
                  <ChevronRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 rtl:-scale-x-100"
                  />
                </Button>
              </div>
            ) : null}

            <iframe
              key={pdfSrc}
              src={pdfSrc}
              title={t('viewer.iframeTitle', {
                title: activeDoc?.title ?? t('viewer.dialogTitle'),
              })}
              data-testid="document-pdf-frame"
              className="h-[60dvh] min-h-[360px] w-full rounded-control border border-line bg-page"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-ink">
              {t('viewer.webCopyHeading')}
            </h3>
            {loadingDetail ? (
              <p className="text-sm text-muted">{t('viewer.loadingText')}</p>
            ) : detail?.extractedText ? (
              <div
                data-testid="document-extracted-text"
                className="max-h-[55dvh] overflow-y-auto rounded-control border border-line bg-page p-4"
              >
                <p className="max-w-[68ch] whitespace-pre-line text-sm text-ink">
                  {detail.extractedText}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted">{t('viewer.noText')}</p>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
}
