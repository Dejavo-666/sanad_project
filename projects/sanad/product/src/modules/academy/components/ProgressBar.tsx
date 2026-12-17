import { Progress, Tech, type ProgressTone } from '@/components/ui';
import { cn } from '@/lib/cn';

export type ProgressBarProps = {
  completed: number;
  total: number;
  label: string;
  summaryText?: string;
  tone?: ProgressTone;
  size?: 'sm' | 'md';
  className?: string;
};

export function ProgressBar({
  completed,
  total,
  label,
  summaryText,
  tone = 'primary',
  size = 'md',
  className,
}: ProgressBarProps) {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.max(0, Math.min(safeTotal, completed));
  const percent =
    safeTotal > 0 ? Math.round((safeCompleted / safeTotal) * 100) : 0;
  const resolvedTone: ProgressTone =
    safeTotal > 0 && safeCompleted === safeTotal ? 'success' : tone;

  return (
    <div className={cn('flex w-full flex-col gap-1.5 text-start', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-ink">{summaryText ?? label}</span>
        <span className="font-mono text-xs font-medium text-muted">
          <Tech>
            {safeCompleted}/{safeTotal} ({percent}%)
          </Tech>
        </span>
      </div>
      <Progress
        value={percent}
        label={label}
        tone={resolvedTone}
        size={size}
      />
    </div>
  );
}
