'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Notice, Tech } from '@/components/ui';
import { Link } from '@/i18n/navigation';
import type { LocaleCode } from '@/db/schema';
import type { LimitErrorInfo } from '../limit-error';

export { readLimitError } from '../limit-error';
export type { LimitErrorInfo } from '../limit-error';

export type LimitNoticeProps = LimitErrorInfo & {
  className?: string;
  showStillWorks?: boolean;
  showTextKept?: boolean;
};

function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(value);
}

function formatStorage(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) {
    return `${formatNumber(bytes / (1024 * 1024 * 1024))} GB`;
  }
  return `${formatNumber(bytes / (1024 * 1024))} MB`;
}

function formatMetricValue(metric: LimitErrorInfo['metric'], value: number): string {
  return metric === 'storage' ? formatStorage(value) : formatNumber(value);
}

function formatDate(iso: string, locale: LocaleCode): string {
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en', {
      calendar: 'gregory',
      numberingSystem: 'latn',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function LimitNotice({
  metric,
  limit,
  used,
  resetsAt,
  className,
  showStillWorks = true,
  showTextKept = false,
}: LimitNoticeProps) {
  const t = useTranslations('plans');
  const locale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
  const usedText = formatMetricValue(metric, used);
  const limitText = formatMetricValue(metric, limit);
  const formattedDate = resetsAt ? formatDate(resetsAt, locale) : null;
  const makeRoomKey =
    metric === 'documents'
      ? 'limit.makeRoomDocuments'
      : metric === 'storage'
        ? 'limit.makeRoomStorage'
        : metric === 'members'
          ? 'limit.makeRoomMembers'
          : null;

  return (
    <div
      data-testid="limit-notice"
      data-metric={metric}
      className={className}
    >
      <Notice
        tone="warning"
        live
        title={t(`limit.title.${metric}`)}
        action={
          <Link
            href="/plans"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4"
          >
            {t('limit.seePlans')}
          </Link>
        }
      >
        <div className="flex flex-col gap-1.5">
          <p>
            <Tech>
              {t('limit.used', { used: usedText, limit: limitText })}
            </Tech>
          </p>
          {resetsAt && formattedDate ? (
            <p>
              <time dateTime={resetsAt}>
                {t('limit.resetsAt', { date: formattedDate })}
              </time>
            </p>
          ) : null}
          {makeRoomKey ? <p>{t(makeRoomKey)}</p> : null}
          {showTextKept ? <p>{t('limit.textKept')}</p> : null}
          {showStillWorks ? <p>{t('limit.stillWorks')}</p> : null}
        </div>
      </Notice>
    </div>
  );
}
