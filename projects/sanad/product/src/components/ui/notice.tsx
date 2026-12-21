import type { ReactNode } from 'react';
import {
  CircleCheck,
  Info,
  OctagonAlert,
  TriangleAlert,
} from 'lucide-react';
import { cn } from '@/lib/cn';

export type NoticeTone = 'info' | 'success' | 'warning' | 'danger';

const NOTICE_STYLES: Record<
  NoticeTone,
  { container: string; accent: string }
> = {
  info: {
    container: 'border-info/30 border-s-info bg-info-soft',
    accent: 'text-info',
  },
  success: {
    container: 'border-success/30 border-s-success bg-success-soft',
    accent: 'text-success',
  },
  warning: {
    container: 'border-warning/30 border-s-warning bg-warning-soft',
    accent: 'text-warning',
  },
  danger: {
    container: 'border-danger/30 border-s-danger bg-danger-soft',
    accent: 'text-danger',
  },
};

function NoticeIcon({ tone }: { tone: NoticeTone }) {
  switch (tone) {
    case 'success':
      return <CircleCheck aria-hidden="true" className="h-5 w-5" />;
    case 'warning':
      return <TriangleAlert aria-hidden="true" className="h-5 w-5" />;
    case 'danger':
      return <OctagonAlert aria-hidden="true" className="h-5 w-5" />;
    case 'info':
      return <Info aria-hidden="true" className="h-5 w-5" />;
  }
}

export type NoticeProps = {
  tone: NoticeTone;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  live?: boolean;
  className?: string;
  'data-testid'?: string;
};

export function Notice({
  tone,
  title,
  children,
  action,
  live = false,
  className,
  'data-testid': dataTestId,
}: NoticeProps) {
  const style = NOTICE_STYLES[tone];

  return (
    <div
      role={live ? (tone === 'danger' ? 'alert' : 'status') : undefined}
      data-testid={dataTestId}
      className={cn(
        'flex items-start gap-3 rounded-card border border-s-4 p-4 text-start',
        style.container,
        className,
      )}
    >
      <span className={cn('mt-0.5 shrink-0', style.accent)}>
        <NoticeIcon tone={tone} />
      </span>
      <div className="min-w-0 flex-1">
        {title ? (
          <p className={cn('text-sm font-semibold', style.accent)}>{title}</p>
        ) : null}
        <div className={cn('text-sm text-ink', title && 'mt-1')}>
          {children}
        </div>
        {action ? <div className="mt-3">{action}</div> : null}
      </div>
    </div>
  );
}
