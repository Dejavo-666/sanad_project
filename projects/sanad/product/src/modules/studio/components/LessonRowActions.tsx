'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button, LinkButton, Notice } from '@/components/ui';
import { postJson } from '@/modules/plans/components/format';

type LessonActionRow = {
  id: string;
  slug: string;
  holdCaseId: string | null;
  contents: Array<{
    id: string;
    locale: 'en' | 'ar';
    trust: string;
    isOutdated: boolean;
  }>;
};

export function LessonRowActions({ lesson }: { lesson: LessonActionRow }) {
  const t = useTranslations('studio');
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
        {lesson.holdCaseId ? (
          <Button
            type="button"
            variant="secondary"
            size="md"
            loading={busy}
            onClick={() => void act({ action: 'show' })}
          >
            {t('lessons.show')}
          </Button>
        ) : (
          <Button
            type="button"
            variant="quiet"
            size="md"
            loading={busy}
            onClick={() => void act({ action: 'hide' })}
          >
            {t('lessons.hide')}
          </Button>
        )}
        <LinkButton href={`/academy/lesson/${lesson.slug}/edit`} variant="quiet" size="md">
          {t('lessons.openEditor')}
        </LinkButton>
        <LinkButton href={`/academy/lesson/${lesson.slug}/history`} variant="quiet" size="md">
          {t('lessons.openHistory')}
        </LinkButton>
      </div>
    </div>
  );
}
