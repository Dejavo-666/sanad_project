import { cn } from '@/lib/cn';

export type ProgressTone = 'primary' | 'action' | 'success' | 'warning' | 'danger';

const FILL_CLASSES: Record<ProgressTone, string> = {
  primary: 'bg-primary',
  action: 'bg-action',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
};

export type ProgressProps = {
  value: number;
  label: string;
  showLabel?: boolean;
  showValue?: boolean;
  tone?: ProgressTone;
  size?: 'sm' | 'md';
  className?: string;
};

export function Progress({
  value,
  label,
  showLabel = false,
  showValue = false,
  tone = 'primary',
  size = 'md',
  className,
}: ProgressProps) {
  const clamped = Number.isFinite(value)
    ? Math.max(0, Math.min(100, Math.round(value)))
    : 0;

  return (
    <div className={cn('flex w-full flex-col gap-1.5 text-start', className)}>
      {showLabel || showValue ? (
        <div className="flex items-baseline justify-between gap-2 text-sm">
          {showLabel ? (
            <span className="font-medium text-ink">{label}</span>
          ) : (
            <span />
          )}
          {showValue ? (
            <span className="font-mono text-xs font-medium text-muted">
              <bdi dir="ltr">{clamped}%</bdi>
            </span>
          ) : null}
        </div>
      ) : null}

      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn(
          'w-full overflow-hidden rounded-full bg-line',
          size === 'sm' ? 'h-2' : 'h-3',
        )}
      >
        <div
          style={{ width: `${clamped}%` }}
          className={cn(
            'h-full rounded-full transition-[width] duration-150',
            FILL_CLASSES[tone],
          )}
        />
      </div>
    </div>
  );
}
