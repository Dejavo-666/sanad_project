import { CircleCheck, LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Progress } from './progress';

export type StageProgressProps = {
  stage: string;
  value: number;
  detail?: string;
  className?: string;
};

export function StageProgress({
  stage,
  value,
  detail,
  className,
}: StageProgressProps) {
  const clamped = Number.isFinite(value)
    ? Math.max(0, Math.min(100, Math.round(value)))
    : 0;
  const isComplete = clamped >= 100;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col gap-3 rounded-card border border-line bg-card p-4 text-start',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          {isComplete ? (
            <CircleCheck
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 text-success"
            />
          ) : (
            <LoaderCircle
              aria-hidden="true"
              className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-primary"
            />
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">{stage}</p>
            {detail ? (
              <p className="mt-0.5 text-sm text-muted">{detail}</p>
            ) : null}
          </div>
        </div>
        <span className="shrink-0 font-mono text-sm font-medium text-primary">
          <bdi dir="ltr">{clamped}%</bdi>
        </span>
      </div>

      <Progress
        value={clamped}
        label={stage}
        tone={isComplete ? 'success' : 'primary'}
      />
    </div>
  );
}
