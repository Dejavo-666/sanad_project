'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Notice } from '@/components/ui';
import { Link } from '@/i18n/navigation';
import type { LocaleCode } from '@/db/schema';
import type { LimitErrorInfo } from '../limit-error';
import { formatDate, formatMetricValue } from './format';

export { readLimitError } from '../limit-error';
export type { LimitErrorInfo } from '../limit-error';

export type LimitNoticeProps = LimitErrorInfo & {
  className?: string;
  showStillWorks?: boolean;
  showTextKept?: boolean;
  /** False when the reader cannot make room, as in somebody else's group. */
  showMakeRoom?: boolean;
};

export function LimitNotice({
  metric,
  limit,
  used,
  resetsAt,
  timeZone,
  className,
  showStillWorks = true,
  showTextKept = false,
  showMakeRoom = true,
}: LimitNoticeProps) {
  const t = useTranslations('plans');
  const locale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
  const usedText = formatMetricValue(metric, used, locale);
  const limitText = formatMetricValue(metric, limit, locale);
  const formattedDate = resetsAt ? formatDate(resetsAt, locale, { timeZone, time: true }) : null;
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
          {showMakeRoom ? (
            <p>{t('limit.used', { used: usedText, limit: limitText })}</p>
          ) : null}
          {resetsAt && formattedDate ? (
            <p>
              <time dateTime={resetsAt}>
                {t('limit.resetsAt', { date: formattedDate })}
              </time>
            </p>
          ) : null}
          {makeRoomKey && showMakeRoom ? <p>{t(makeRoomKey)}</p> : null}
          {showTextKept ? <p>{t('limit.textKept')}</p> : null}
          {showStillWorks ? <p>{t('limit.stillWorks')}</p> : null}
        </div>
      </Notice>
    </div>
  );
}
