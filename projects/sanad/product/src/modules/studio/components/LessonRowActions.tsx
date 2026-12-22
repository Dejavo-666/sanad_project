'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Button, LinkButton, Notice } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { formatDate, postJson } from '@/modules/plans/components/format';
import { StudioReportLookedAt } from './StudioReportLookedAt';

type LessonActionRow = {
  id: string;
  slug: string;
  holdCaseId: string | null;
  reports: Array<{
    id: string;
    reason: string;
    details: string | null;
    status: string;
    createdAt: string;
  }>;
  contents: Array<{
    id: string;
    locale: 'en' | 'ar';
    trust: string;
    isOutdated: boolean;
  }>;
};

export function LessonRowActions({
  lesson,
  canEdit = true,
}: {
  lesson: LessonActionRow;
  canEdit?: boolean;
}) {
  const t = useTranslations('studio');
  const locale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const act = async (body: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    try {
      const result = await postJson(`/api/admin/content/lessons/${lesson.id}`, 'POST', body);
      if (!result.ok) {
        setError(t('review.changedByOther'));
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      <div className="flex flex-wrap gap-2">
        {lesson.holdCaseId ? (
          <LinkButton href="/moderation" variant="secondary" size="md">
            {t('reports.openCase')}
          </LinkButton>
        ) : (
          <>
            {lesson.contents.map((content) => (
              <Button
                key={content.id}
                type="button"
                variant="secondary"
                size="md"
                loading={busy}
                disabled={content.trust === 'expert'}
                onClick={() => void act({ action: 'approve', contentId: content.id })}
              >
                {t('lessons.approve', {
                  language:
                    content.locale === 'ar'
                      ? t('lessons.languageAr')
                      : t('lessons.languageEn'),
                })}
              </Button>
            ))}
            <Button
              type="button"
              variant="secondary"
              size="md"
              loading={busy}
              onClick={() => void act({ action: 'still_correct' })}
            >
              {t('lessons.markStillCorrect')}
            </Button>
            <Button
              type="button"
              variant="quiet"
              size="md"
              loading={busy}
              onClick={() => void act({ action: 'hide' })}
            >
              {t('lessons.hide')}
            </Button>
          </>
        )}
        {canEdit ? (
          <>
            <LinkButton href={`/academy/lesson/${lesson.slug}/edit`} variant="quiet" size="md">
              {t('lessons.openEditor')}
            </LinkButton>
            <LinkButton href={`/academy/lesson/${lesson.slug}/history`} variant="quiet" size="md">
              {t('lessons.openHistory')}
            </LinkButton>
          </>
        ) : null}
      </div>
      {lesson.reports.length > 0 ? (
        <ul className="flex flex-col gap-2 rounded-control border border-line p-2 text-sm">
          {lesson.reports.map((report) => (
            <li key={report.id} className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-ink">{report.reason}</span>
                <span className="text-xs text-muted">
                  {formatDate(report.createdAt, locale)}
                </span>
              </div>
              {report.details ? <p className="text-ink">{report.details}</p> : null}
              {!lesson.holdCaseId &&
              (report.status === 'open' || report.status === 'reviewing') ? (
                <StudioReportLookedAt pieceId={lesson.id} reportId={report.id} />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
