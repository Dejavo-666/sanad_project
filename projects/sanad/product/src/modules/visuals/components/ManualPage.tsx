'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { getDocumentFileUrl } from '@/modules/documents/types';
import { Tech } from '@/components/ui';

export type ManualPageProps = {
  documentId: string;
  page: number;
  title?: string;
  mime?: string;
  className?: string;
};

export function ManualPage({
  documentId,
  page,
  title,
  mime,
  className,
}: ManualPageProps) {
  const t = useTranslations('visuals');
  if (mime && !mime.toLowerCase().includes('pdf')) {
    return null;
  }
  const fileUrl = getDocumentFileUrl(documentId, page);
  const headingTitle = title?.trim() || t('manualPage.documentFallback');
  return (
    <figure
      data-testid="visual-manual-page"
      className={cn(
        'flex flex-col overflow-hidden rounded-card border border-line bg-card',
        className,
      )}
    >
      <figcaption className="flex flex-col gap-1 border-b border-line bg-page px-4 py-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-primary">
          {t('manualPage.label')}
        </span>
        <span className="text-base font-semibold text-ink">{headingTitle}</span>
        <span className="text-sm text-muted">
          {t('manualPage.page', { page })}
        </span>
      </figcaption>
      <div className="bg-page">
        <iframe
          src={fileUrl}
          title={`${headingTitle} — ${t('manualPage.page', { page })}`}
          className="h-[min(70vh,640px)] min-h-80 w-full border-0 bg-card"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-2 text-sm">
        <span className="text-muted">
          <Tech>{t('manualPage.format')}</Tech>
        </span>
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-control px-2 font-medium text-primary hover:bg-primary-soft"
        >
          {t('manualPage.open')}
        </a>
      </div>
    </figure>
  );
}

export default ManualPage;
