'use client';

import { CheckCircle2, OctagonAlert, TriangleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import type { AssistantDecision } from '../types';

const DECISION_STYLES: Record<
  AssistantDecision,
  { container: string; accent: string; icon: typeof CheckCircle2 }
> = {
  continue: {
    container: 'border-success/30 border-s-success bg-success-soft',
    accent: 'text-success',
    icon: CheckCircle2,
  },
  check_first: {
    container: 'border-warning/40 border-s-warning bg-warning-soft',
    accent: 'text-warning',
    icon: TriangleAlert,
  },
  stop: {
    container: 'border-danger/40 border-s-danger bg-danger-soft',
    accent: 'text-danger',
    icon: OctagonAlert,
  },
};

export function DecisionBand({
  decision,
  className,
}: {
  decision: AssistantDecision;
  className?: string;
}) {
  const t = useTranslations('assistant');
  const style = DECISION_STYLES[decision];
  const Icon = style.icon;
  return (
    <div
      role="status"
      data-testid="assistant-decision-band"
      data-decision={decision}
      className={cn(
        'flex items-center gap-2 rounded-control border border-s-4 px-3 py-2',
        style.container,
        className,
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn('h-5 w-5 shrink-0', style.accent)}
      />
      <span
        className={cn(
          'text-base font-semibold leading-snug',
          style.accent,
        )}
      >
        {t(`decision.${decision}`)}
      </span>
    </div>
  );
}
