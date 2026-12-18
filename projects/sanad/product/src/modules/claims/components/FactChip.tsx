'use client';

import { useState } from 'react';
import { Bookmark, BookOpen, ExternalLink } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge, Tech, TrustBadge } from '@/components/ui';
import type { LocaleCode, UnitsSystem } from '@/db/schema';
import { cn } from '@/lib/cn';
import { formatMeasure } from '@/lib/units';
import type { FactView } from '../types';

export type FactChipProps = {
  fact: FactView;
  locale?: LocaleCode;
  guideLocale?: LocaleCode | null;
  units?: UnitsSystem;
  className?: string;
};

export function FactChip({
  fact,
  locale,
  guideLocale,
  units,
  className,
}: FactChipProps) {
  const t = useTranslations('claims');
  const [open, setOpen] = useState(false);
  const unitSuffix = fact.unit.trim().length > 0 ? ` ${fact.unit}` : '';
  const measure =
    units && fact.unit.trim().length > 0
      ? formatMeasure(fact.value, fact.unit, {
          system: units,
          locale: locale ?? 'en',
        })
      : null;
  const valueText =
    measure && measure.converted
      ? measure.text
      : `${fact.value}${unitSuffix}`;
  const pageNumber = fact.page !== null ? String(fact.page) : '-';
  const documentLink =
    fact.documentUrl ??
    (fact.documentId
      ? fact.page
        ? `/api/documents/${encodeURIComponent(fact.documentId)}/file#page=${fact.page}`
        : `/api/documents/${encodeURIComponent(fact.documentId)}/file`
      : null);

  return (
    <div
      data-testid="fact-chip"
      data-fact-id={fact.id}
      data-verified={fact.verified ? 'true' : 'false'}
      data-conflict={fact.conflict ? 'true' : 'false'}
      lang={guideLocale ?? locale}
      dir="auto"
      className={cn(
        'flex flex-col gap-2 rounded-control border border-line bg-card p-3 text-start',
        fact.conflict && 'border-danger/40 bg-danger-soft/30',
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
          <Bookmark aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
          <span>{fact.name}</span>
        </span>
        <Tech mono className="text-sm font-semibold text-ink">
          {valueText}
        </Tech>
        <TrustBadge level={fact.trust} />
        {!fact.verified ? (
          <Badge tone="warning">{t('factChip.unverifiedBadge')}</Badge>
        ) : null}
        {fact.conflict ? (
          <Badge tone="danger">{t('factChip.conflictBadge')}</Badge>
        ) : null}
      </div>

      <div>
        <button
          type="button"
          data-testid="fact-quote-button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-control border border-line bg-page px-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary"
        >
          <BookOpen aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{t('factChip.quoteButton')}</span>
        </button>
      </div>

      {open ? (
        <div
          data-testid="fact-source-details"
          className="flex flex-col gap-1.5 rounded-control border border-line bg-page p-3 text-sm"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {t('factChip.quoteLabel')}
          </p>
          <blockquote className="border-s-4 border-primary bg-card px-3 py-2 text-sm text-ink">
            {fact.quote}
          </blockquote>
          <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
            <dt className="text-muted">{t('factChip.documentLabel')}</dt>
            <dd className="min-w-0 break-words text-ink">
              {fact.documentTitle ?? t('factChip.unknownDocument')}
            </dd>
            <dt className="text-muted">{t('factChip.pageLabel')}</dt>
            <dd className="text-ink">
              <Tech>{pageNumber}</Tech>
            </dd>
          </dl>
          {documentLink ? (
            <a
              href={documentLink}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="fact-source-link"
              className="mt-1 inline-flex min-h-11 items-center gap-1.5 self-start rounded-control border border-line bg-card px-3 text-sm font-medium text-primary transition-colors duration-150 hover:bg-primary-soft"
            >
              <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('factChip.openLink')}</span>
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
