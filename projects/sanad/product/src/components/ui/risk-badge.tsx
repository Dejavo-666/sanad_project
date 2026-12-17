'use client';

import type { ReactNode } from 'react';
import {
  OctagonAlert,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { RiskLevel } from '@/lib/trust';
import { Badge, type BadgeTone } from './badge';

const RISK_TONES: Record<RiskLevel, BadgeTone> = {
  low: 'success',
  caution: 'warning',
  high: 'action',
  professional_only: 'danger',
};

function renderRiskIcon(level: RiskLevel): ReactNode {
  switch (level) {
    case 'low':
      return <ShieldCheck className="h-3.5 w-3.5" />;
    case 'caution':
      return <TriangleAlert className="h-3.5 w-3.5" />;
    case 'high':
      return <ShieldAlert className="h-3.5 w-3.5" />;
    case 'professional_only':
      return <OctagonAlert className="h-3.5 w-3.5" />;
  }
}

export type RiskBadgeProps = {
  level: RiskLevel;
  className?: string;
};

export function RiskBadge({ level, className }: RiskBadgeProps) {
  const t = useTranslations('ui');

  return (
    <Badge
      tone={RISK_TONES[level]}
      icon={renderRiskIcon(level)}
      className={className}
    >
      {t(`risk.${level}`)}
    </Badge>
  );
}
