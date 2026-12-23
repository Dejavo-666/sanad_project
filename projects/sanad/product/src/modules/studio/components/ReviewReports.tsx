'use client';

import { useLocale, useTranslations } from 'next-intl';
import { REPORT_REASONS } from '@/modules/community/types';
import { formatDate } from '@/modules/plans/components/format';
import { StudioReportLookedAt } from './StudioReportLookedAt';

export type ReviewReport = {
  id: string;
  reason: string;
  details: string | null;
  status: string;
  createdAt: string;
};

export function ReviewReports({
  targetId,
  reports,
  decidedElsewhere = false,
}: {
  targetId: string;
  reports: ReviewReport[];
  /** An open moderation case decides about these reports. */
  decidedElsewhere?: boolean;
}) {
  const t = useTranslations('studio');
  const tCommunity = useTranslations('community');
  const locale = useLocale() === 'ar' ? 'ar' : 'en';
  return (
    <ul className="flex flex-col gap-2">
      {reports.map((report) => {
        const reason = REPORT_REASONS.find((item) => item === report.reason) ?? 'other';
        const open = report.status === 'open' || report.status === 'reviewing';
        return (
          <li key={report.id} className="rounded-control border border-line p-2 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-ink">
                {tCommunity(`report.reasons.${reason}`)}
              </span>
              <span className="text-xs text-muted">{formatDate(report.createdAt, locale)}</span>
            </div>
            {report.details ? (
              <p dir="auto" className="mt-1 whitespace-pre-line text-ink">
                {report.details}
              </p>
            ) : null}
            {open && !decidedElsewhere ? (
              <div className="mt-2">
                <StudioReportLookedAt pieceId={targetId} reportId={report.id} />
              </div>
            ) : null}
            {!open ? <p className="mt-1 text-xs text-muted">{t('reports.closed')}</p> : null}
          </li>
        );
      })}
    </ul>
  );
}
