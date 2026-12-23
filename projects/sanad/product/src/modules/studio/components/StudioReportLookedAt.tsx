'use client';

import { useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { useStudioAction } from './useStudioAction';

export function StudioReportLookedAt({
  pieceId,
  reportId,
}: {
  pieceId: string;
  reportId: string;
}) {
  const t = useTranslations('studio');
  const { busy, error, run } = useStudioAction();
  return (
    <div className="flex flex-col gap-1">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      <Button
        type="button"
        variant="secondary"
        size="md"
        loading={busy}
        onClick={() => void run(`/api/admin/content/${pieceId}/reports/${reportId}`)}
      >
        {t('reports.looked')}
      </Button>
    </div>
  );
}
