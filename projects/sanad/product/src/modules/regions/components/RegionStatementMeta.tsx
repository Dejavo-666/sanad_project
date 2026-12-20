import { getTranslations } from 'next-intl/server';
import { ExternalLink } from 'lucide-react';
import { Badge, Tech } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import type { RegionCertainty, RegionSource } from '@/modules/regions/types';

// The line under each statement on the region page: how sure it is, its source and
// when it was checked. Also the two small helpers the region page sections share.

export function localizedPackText(
  text: string,
  textAr: string | undefined,
  locale: LocaleCode,
): string {
  return locale === 'ar' ? textAr || text : text;
}

export function certaintyTone(
  certainty: RegionCertainty,
): 'success' | 'info' | 'neutral' {
  if (certainty === 'official') return 'success';
  if (certainty === 'reported') return 'info';
  return 'neutral';
}

export async function RegionStatementMeta({
  certainty,
  source,
  checkedOn,
}: {
  certainty: RegionCertainty;
  source: RegionSource | null;
  checkedOn: string;
}) {
  const t = await getTranslations('regions');
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
      <Badge tone={certaintyTone(certainty)}>
        {t(`certainty.${certainty}`)}
      </Badge>
      {source ? (
        <a
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="region-source-link"
          className="inline-flex min-h-9 items-center gap-1 break-all font-medium text-primary underline underline-offset-2"
        >
          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span dir="auto">{source.title}</span>
        </a>
      ) : (
        <span>{t('statement.noSource')}</span>
      )}
      {checkedOn ? (
        <span>
          <Tech>{t('statement.checkedOn', { date: checkedOn })}</Tech>
        </span>
      ) : null}
    </div>
  );
}
