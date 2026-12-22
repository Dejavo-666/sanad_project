'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { postJson } from '@/modules/plans/components/format';

export function FixActions({
  fixId,
  status,
}: {
  fixId: string;
  status: string;
}) {
  const t = useTranslations('studio');
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const act = async (action: 'hide' | 'approve' | 'queue') => {
    setBusy(true);
    setError(null);
    try {
      const result = await postJson(`/api/admin/content/fixes/${fixId}`, 'POST', { action });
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
    <div className="flex flex-wrap items-center gap-2">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      <Button type="button" variant="primary" size="sm" loading={busy} onClick={() => void act('approve')}>
        {t('review.approve')}
      </Button>
      <Button type="button" variant="secondary" size="sm" loading={busy} onClick={() => void act('queue')}>
        {t('fixes.toQueue')}
      </Button>
      {status === 'hidden' ? (
        <Button type="button" variant="secondary" size="sm" loading={busy} onClick={() => void act('queue')}>
          {t('review.show')}
        </Button>
      ) : (
        <Button type="button" variant="danger" size="sm" loading={busy} onClick={() => void act('hide')}>
          {t('review.hide')}
        </Button>
      )}
    </div>
  );
}
