'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { postJson } from '@/modules/plans/components/format';

export function StudioReportLookedAt({
  pieceId,
  reportId,
}: {
  pieceId: string;
  reportId: string;
}) {
  const t = useTranslations('studio');
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mark = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await postJson(
        `/api/admin/content/${pieceId}/reports/${reportId}`,
        'POST',
      );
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
    <div className="flex flex-col gap-1">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      <Button type="button" variant="secondary" size="md" loading={busy} onClick={() => void mark()}>
        {t('reports.looked')}
      </Button>
    </div>
  );
}
