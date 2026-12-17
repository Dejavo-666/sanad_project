'use client';

import type { ReactNode } from 'react';
import {
  BadgeCheck,
  Calculator,
  FileText,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { TrustLevel } from '@/lib/trust';
import { Badge, type BadgeTone } from './badge';

const TRUST_TONES: Record<TrustLevel, BadgeTone> = {
  manufacturer: 'success',
  standard: 'info',
  expert: 'primary',
  user_document: 'neutral',
  calculated: 'info',
  general_ai: 'warning',
  community: 'neutral',
};

function renderTrustIcon(level: TrustLevel): ReactNode {
  switch (level) {
    case 'manufacturer':
      return <BadgeCheck className="h-3.5 w-3.5" />;
    case 'standard':
      return <Scale className="h-3.5 w-3.5" />;
    case 'expert':
      return <ShieldCheck className="h-3.5 w-3.5" />;
    case 'user_document':
      return <FileText className="h-3.5 w-3.5" />;
    case 'calculated':
      return <Calculator className="h-3.5 w-3.5" />;
    case 'general_ai':
      return <Sparkles className="h-3.5 w-3.5" />;
    case 'community':
      return <Users className="h-3.5 w-3.5" />;
  }
}

export type TrustBadgeProps = {
  level: TrustLevel;
  className?: string;
};

export function TrustBadge({ level, className }: TrustBadgeProps) {
  const t = useTranslations('ui');

  return (
    <Badge
      tone={TRUST_TONES[level]}
      icon={renderTrustIcon(level)}
      className={className}
    >
      {t(`trust.${level}`)}
    </Badge>
  );
}
