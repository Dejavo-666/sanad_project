'use client';

import { useState } from 'react';
import { Flag } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui';
import { ReportDialog } from '@/modules/community/components/ReportDialog';

export function StudioReportButton({ pieceId }: { pieceId: string }) {
  const t = useTranslations('academy.lesson');
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(true)}>
        <Flag aria-hidden="true" className="h-4 w-4" />
        <span>{t('reportMistake')}</span>
      </Button>
      <ReportDialog
        open={open}
        onClose={() => setOpen(false)}
        targetType="piece"
        targetId={pieceId}
      />
    </>
  );
}
