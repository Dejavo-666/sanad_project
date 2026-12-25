'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, Trash2, Unlink } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Notice,
  Tech,
  TrustBadge,
  type BadgeTone,
} from '@/components/ui';
import {
  LimitNotice,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';
import { limitFromUsage } from '@/modules/plans/limit-error';
import {
  documentSourceToTrustLevel,
  MAX_DOCUMENT_PAGES,
  type DocumentStatus,
  type DocumentView,
} from '../types';
import { DocumentLink } from './DocumentLink';

const STATUS_TONES: Record<DocumentStatus, BadgeTone> = {
  pending: 'neutral',
  processing: 'info',
  ready: 'success',
  failed: 'danger',
};

export type DocumentCardProps = {
  document: DocumentView;
  onOpen: (documentId: string, page: number) => void;
  onUpdated?: (doc: DocumentView) => void;
  onUnlink?: (documentId: string) => Promise<void> | void;
  onDeleteRequest?: (doc: DocumentView) => void;
};

export function DocumentCard({
  document,
  onOpen,
  onUpdated,
  onUnlink,
  onDeleteRequest,
}: DocumentCardProps) {
  const t = useTranslations('documents');
  const locale = useLocale();
  const [loadedLimit, setLoadedLimit] = useState<LimitErrorInfo | null>(null);

  const limitMetric =
    document.errorCode === 'document_limit_reached'
      ? 'documents'
      : document.errorCode === 'storage_limit_reached'
        ? 'storage'
        : null;

  // The numbers belong to one limit; another error needs its own.
  const limitInfo = loadedLimit?.metric === limitMetric ? loadedLimit : null;
  const needsLimit = limitMetric !== null && limitInfo === null;

  useEffect(() => {
    if (!limitMetric || !needsLimit) return;
    let active = true;
    void fetch('/api/plans', { headers: { 'x-locale': locale } })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: unknown) => {
        const info = limitFromUsage(payload, limitMetric);
        if (active && info) setLoadedLimit(info);
      })
      .catch((error: unknown) => {
        console.warn('[documents] plan limits request failed', error);
      });
    return () => {
      active = false;
    };
  }, [limitMetric, locale, needsLimit]);
  const [busySuggestion, setBusySuggestion] = useState(false);
  const [unlinking, setUnlinking] = useState(false);

  const handleSuggestion = async (
    action: 'acceptSuggestion' | 'dismissSuggestion',
  ) => {
    setBusySuggestion(true);
    try {
      const response = await fetch(
        `/api/documents/${encodeURIComponent(document.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ [action]: true }),
        },
      );
      if (response.ok) {
        const payload = (await response.json()) as { document?: DocumentView };
        if (payload.document) {
          onUpdated?.(payload.document);
        }
      }
    } finally {
      setBusySuggestion(false);
    }
  };

  const handleUnlink = async () => {
    if (!onUnlink) {
      return;
    }
    setUnlinking(true);
    try {
      await onUnlink(document.id);
    } finally {
      setUnlinking(false);
    }
  };

  return (
    <Card
      as="article"
      padding="md"
      className="flex flex-col gap-3"
      data-testid="document-card"
      data-document-id={document.id}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={STATUS_TONES[document.status]}>
              {t(`status.${document.status}`)}
            </Badge>
            <TrustBadge
              level={documentSourceToTrustLevel(document.sourceType)}
            />
            {document.pages > 0 ? (
              <span className="text-xs text-muted">
                <Tech>{t('card.pages', { count: document.pages })}</Tech>
              </span>
            ) : null}
          </div>

          <h2 className="mt-2 break-words text-base font-semibold text-ink">
            {document.title}
          </h2>

          {document.publisher ? (
            <p className="mt-0.5 text-sm text-muted">
              {t('card.publisherLabel', { publisher: document.publisher })}
            </p>
          ) : null}

          {document.models.length > 0 ? (
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted">
              <span>{t('card.modelsLabel')}</span>
              {document.models.map((model) => (
                <span
                  key={model}
                  className="rounded-control border border-line bg-page px-2 py-0.5 text-ink"
                >
                  <Tech mono>{model}</Tech>
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
          {document.status === 'ready' ? (
            <DocumentLink
              documentId={document.id}
              title={t('card.openDocument')}
              page={1}
              document={document}
              onOpen={onOpen}
              data-testid="document-card-open"
            />
          ) : null}

          {document.sourceUrl ? (
            <a
              href={document.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-line bg-card px-3 text-sm font-medium text-primary transition-colors duration-150 hover:border-primary hover:bg-primary-soft"
            >
              <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('card.openOriginal')}</span>
            </a>
          ) : null}

          {onUnlink ? (
            <Button
              variant="quiet"
              loading={unlinking}
              onClick={() => void handleUnlink()}
            >
              <Unlink aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>
                {unlinking ? t('section.unlinking') : t('section.unlinkButton')}
              </span>
            </Button>
          ) : null}

          {onDeleteRequest ? (
            <Button
              variant="danger"
              onClick={() => onDeleteRequest(document)}
              data-testid="document-card-delete"
            >
              <Trash2 aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('saved.deleteButton')}</span>
            </Button>
          ) : null}
        </div>
      </div>

      {document.status === 'failed' && document.errorCode ? (
        limitInfo ? (
          <LimitNotice {...limitInfo} />
        ) : (
          <Notice tone="danger">
            {document.errorCode === 'too_many_pages'
              ? t('errors.too_many_pages', { maxPages: MAX_DOCUMENT_PAGES })
              : t.has(`errors.${document.errorCode}`)
                ? t(`errors.${document.errorCode as 'internal'}`)
                : t('errors.internal')}
          </Notice>
        )
      ) : null}

      {document.unreadablePages.length > 0 ? (
        <Notice tone="warning">
          {t('card.unreadableWarning', {
            pages: document.unreadablePages.join(', '),
          })}
        </Notice>
      ) : null}

      {document.fits === false ? (
        <div data-testid="document-fit-warning">
          <Notice tone="warning">{t('card.fitWarning')}</Notice>
        </div>
      ) : null}

      {document.suggestedMeta ? (
        <CardContent className="mt-1 rounded-control border border-line bg-page p-3">
          <p className="text-xs font-semibold text-ink">
            {t('card.suggestedTitle')}
          </p>
          <p className="mt-0.5 text-xs text-muted">{t('card.suggestedHint')}</p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink">
            {document.suggestedMeta.title ? (
              <span>
                {t('card.suggestedTitleField', {
                  value: document.suggestedMeta.title,
                })}
              </span>
            ) : null}
            {document.suggestedMeta.publisher ? (
              <span>
                {t('card.suggestedPublisherField', {
                  value: document.suggestedMeta.publisher,
                })}
              </span>
            ) : null}
            {document.suggestedMeta.models.length > 0 ? (
              <span className="inline-flex flex-wrap items-center gap-1">
                <span>{t('card.suggestedModelsField')}</span>
                {document.suggestedMeta.models.map((m) => (
                  <Tech key={m} mono>
                    {m}
                  </Tech>
                ))}
              </span>
            ) : null}
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <Button
              variant="secondary"
              loading={busySuggestion}
              onClick={() => void handleSuggestion('acceptSuggestion')}
            >
              {t('card.acceptSuggestion')}
            </Button>
            <Button
              variant="quiet"
              disabled={busySuggestion}
              onClick={() => void handleSuggestion('dismissSuggestion')}
            >
              {t('card.dismissSuggestion')}
            </Button>
          </div>
        </CardContent>
      ) : null}
    </Card>
  );
}
