'use client';

import { useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { useStudioAction } from './useStudioAction';

export function FixActions({ fixId, status }: { fixId: string; status: string }) {
  const t = useTranslations('studio');
  const { busy, error, run } = useStudioAction();
  const act = (action: 'hide' | 'approve' | 'queue') =>
    void run(`/api/admin/content/fixes/${fixId}`, { action });

  return (
    <div className="flex flex-col gap-2">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="primary" size="md" loading={busy} onClick={() => act('approve')}>
          {t('review.approve')}
        </Button>
        {status !== 'review' ? (
          <Button type="button" variant="secondary" size="md" loading={busy} onClick={() => act('queue')}>
            {t('fixes.toQueue')}
          </Button>
        ) : null}
        {status !== 'hidden' ? (
          <Button type="button" variant="danger" size="md" loading={busy} onClick={() => act('hide')}>
            {t('review.hide')}
          </Button>
        ) : null}
      </div>
      <p className="text-sm text-muted">{t('fixes.actionsHelp')}</p>
    </div>
  );
}
