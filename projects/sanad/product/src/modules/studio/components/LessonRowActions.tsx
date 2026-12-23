'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, LinkButton, Notice } from '@/components/ui';
import { formatDate } from '@/modules/plans/components/format';
import { ReviewReports, type ReviewReport } from './ReviewReports';
import { StillCorrect } from './StillCorrect';
import { useStudioAction } from './useStudioAction';

type LessonActionRow = {
  id: string;
  slug: string;
  holdCaseId: string | null;
  heldByAdmin?: boolean;
  reports: ReviewReport[];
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
  const locale = useLocale() === 'ar' ? 'ar' : 'en';
  const { busy, error, run } = useStudioAction();
  const [marked, setMarked] = useState<string | null>(null);
  const act = (body: Record<string, unknown>) =>
    run(`/api/admin/content/lessons/${lesson.id}`, body);
  const decidedElsewhere = lesson.holdCaseId !== null && lesson.heldByAdmin !== true;

  return (
    <div className="flex flex-col gap-2">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      {marked ? (
        <Notice tone="success" live>
          {t('outdated.marked', { date: formatDate(marked, locale) })}
        </Notice>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {decidedElsewhere ? (
          <LinkButton href="/moderation" variant="secondary" size="md">
            {t('reports.openCase')}
          </LinkButton>
        ) : lesson.holdCaseId ? (
          <Button
            type="button"
            variant="secondary"
            size="md"
            loading={busy}
            onClick={() => void act({ action: 'show' })}
          >
            {t('review.show')}
          </Button>
        ) : (
          <>
            {lesson.contents
              .filter((content) => content.trust !== 'expert')
              .map((content) => (
                <Button
                  key={content.id}
                  type="button"
                  variant="secondary"
                  size="md"
                  loading={busy}
                  onClick={() => void act({ action: 'approve', contentId: content.id })}
                >
                  {t('lessons.approve', {
                    language: content.locale === 'ar' ? t('review.arabic') : t('review.english'),
                  })}
                </Button>
              ))}
            <StillCorrect
              busy={busy}
              onConfirm={(outdatedAfter) =>
                void act({ action: 'still_correct', outdatedAfter }).then((result) => {
                  if (result.ok) setMarked(outdatedAfter);
                })
              }
            />
            <Button
              type="button"
              variant="quiet"
              size="md"
              loading={busy}
              onClick={() => {
                if (window.confirm(t('lessons.hideConfirm'))) void act({ action: 'hide' });
              }}
            >
              {t('review.hide')}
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
        <ReviewReports
          targetId={lesson.id}
          reports={lesson.reports}
          decidedElsewhere={lesson.holdCaseId !== null}
        />
      ) : null}
    </div>
  );
}
