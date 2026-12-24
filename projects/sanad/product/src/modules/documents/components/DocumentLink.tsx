'use client';

import { useState } from 'react';
import { FileText } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Tech } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { DocumentView } from '../types';
import { DocumentViewerDialog } from './DocumentViewerDialog';

export type DocumentLinkProps = {
  documentId: string;
  title: string;
  page?: number;
  pageTo?: number;
  document?: DocumentView | null;
  onOpen?: (documentId: string, page: number) => void;
  className?: string;
  'data-testid'?: string;
};

export function DocumentLink({
  documentId,
  title,
  page = 1,
  pageTo,
  document = null,
  onOpen,
  className,
  'data-testid': dataTestId,
}: DocumentLinkProps) {
  const t = useTranslations('documents');
  const [viewerOpen, setViewerOpen] = useState(false);

  const normalizedPage = Math.max(1, Math.floor(page));
  const showRange =
    typeof pageTo === 'number' &&
    Number.isInteger(pageTo) &&
    pageTo > normalizedPage;

  const pageLabel = showRange
    ? t('card.openPageRange', { from: normalizedPage, to: pageTo })
    : t('card.openAtPage', { page: normalizedPage });

  const handleClick = () => {
    if (onOpen) {
      onOpen(documentId, normalizedPage);
    } else {
      setViewerOpen(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        data-testid={dataTestId ?? 'document-link'}
        data-document-id={documentId}
        data-page={String(normalizedPage)}
        className={cn(
          'inline-flex min-h-11 max-w-full min-w-0 cursor-pointer flex-wrap items-center gap-2 rounded-control border border-line bg-card px-3 py-2 text-start text-sm font-medium text-primary transition-colors duration-150 hover:border-primary hover:bg-primary-soft',
          className,
        )}
      >
        <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span className="min-w-0 break-words">{title}</span>
        <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
          <Tech>{pageLabel}</Tech>
        </span>
      </button>

      {!onOpen ? (
        <DocumentViewerDialog
          open={viewerOpen}
          onClose={() => setViewerOpen(false)}
          documentId={documentId}
          initialPage={normalizedPage}
          initialDocument={document}
        />
      ) : null}
    </>
  );
}
