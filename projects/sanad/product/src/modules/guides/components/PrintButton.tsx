'use client';

import { Printer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui';

export function PrintButton() {
  const t = useTranslations('workspace');
  return (
    <Button
      variant="secondary"
      onClick={() => window.print()}
      data-testid="print-button"
      className="print:hidden"
    >
      <Printer aria-hidden="true" className="h-4 w-4 shrink-0" />
      <span>{t('print.printButton')}</span>
    </Button>
  );
}
