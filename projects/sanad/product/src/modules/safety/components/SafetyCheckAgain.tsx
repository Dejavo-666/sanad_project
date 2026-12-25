'use client';

import { useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Notice, Section } from '@/components/ui';
import { useRouter } from '@/i18n/navigation';

/** Shown when the job changed again and again while it was being checked. */
export function SafetyCheckAgain() {
  const t = useTranslations('safety');
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Section
      id="project-safety"
      title={t('section.title')}
      description={t('section.description')}
    >
      <Notice tone="warning" title={t('checkAgain.title')}>
        <p>{t('checkAgain.body')}</p>
        <div className="mt-3">
          <Button
            variant="secondary"
            loading={pending}
            onClick={() => startTransition(() => router.refresh())}
            data-testid="safety-check-again"
          >
            {t('checkAgain.action')}
          </Button>
        </div>
      </Notice>
    </Section>
  );
}
