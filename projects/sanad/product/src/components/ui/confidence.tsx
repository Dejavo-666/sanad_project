'use client';

import type { ReactNode } from 'react';
import {
  BadgeCheck,
  Check,
  CircleAlert,
  CircleCheck,
  Info,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import {
  clampConfidence,
  getConfidenceBand,
  type ConfidenceBand,
} from '@/lib/trust';
import { Badge, type BadgeTone } from './badge';

const BAND_TONES: Record<ConfidenceBand, BadgeTone> = {
  unsure: 'warning',
  likely: 'info',
  veryLikely: 'primary',
  nearCertain: 'success',
};

function renderBandIcon(band: ConfidenceBand): ReactNode {
  switch (band) {
    case 'unsure':
      return <CircleAlert className="h-3.5 w-3.5" />;
    case 'likely':
      return <Info className="h-3.5 w-3.5" />;
    case 'veryLikely':
      return <CircleCheck className="h-3.5 w-3.5" />;
    case 'nearCertain':
      return <BadgeCheck className="h-3.5 w-3.5" />;
  }
}

export type ConfidenceProps = {
  value: number;
  confirmed?: boolean;
  className?: string;
};

export function Confidence({
  value,
  confirmed = false,
  className,
}: ConfidenceProps) {
  const t = useTranslations('ui');
  const score = clampConfidence(value);
  const band = getConfidenceBand(score);

  return (
    <span className={cn('inline-flex flex-wrap items-center gap-2', className)}>
      <Badge tone={BAND_TONES[band]} icon={renderBandIcon(band)}>
        <span>{t(`confidence.${band}`)}</span>
        <span aria-hidden="true">·</span>
        <bdi dir="ltr" className="font-mono">
          {score}%
        </bdi>
      </Badge>
      {confirmed ? (
        <Badge tone="success" icon={<Check className="h-3.5 w-3.5" />}>
          {t('confidence.confirmed')}
        </Badge>
      ) : null}
    </span>
  );
}
