'use client';

import { useState } from 'react';
import { OctagonAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Dialog } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { cn } from '@/lib/cn';
import { EmergencyBox } from './EmergencyBox';

export type StopButtonProps = {
  country?: string | null;
  locale?: LocaleCode;
  className?: string;
  label?: string;
  size?: 'md' | 'lg';
  projectId?: string;
  guideId?: string;
  stepKey?: string;
};

export function StopButton({
  country = null,
  locale,
  className,
  label,
  size = 'md',
  projectId,
  guideId,
  stepKey,
}: StopButtonProps) {
  const t = useTranslations('safety');
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    setOpen(true);
    if (projectId) {
      void fetch(`/api/projects/${encodeURIComponent(projectId)}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'stopped', guideId, stepKey }),
      }).catch(() => undefined);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="danger"
        size={size}
        className={cn(className)}
        onClick={handleOpen}
        data-testid="stop-button"
      >
        <OctagonAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>{label ?? t('stopButton')}</span>
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t('emergencyTitle')}
        description={t('emergencyDescription')}
        size="lg"
      >
        <EmergencyBox country={country} locale={locale} />
      </Dialog>
    </>
  );
}
