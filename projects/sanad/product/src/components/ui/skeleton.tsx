import { cn } from '@/lib/cn';

export type SkeletonProps = {
  variant?: 'text' | 'block' | 'circle';
  lines?: number;
  className?: string;
};

export function Skeleton({
  variant = 'block',
  lines = 1,
  className,
}: SkeletonProps) {
  if (variant === 'text' && lines > 1) {
    return (
      <div aria-hidden="true" className={cn('flex flex-col gap-2', className)}>
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            className={cn(
              'h-4 animate-pulse rounded-control bg-skeleton',
              index === lines - 1 ? 'w-3/4' : 'w-full',
            )}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'animate-pulse bg-skeleton',
        variant === 'circle' && 'h-11 w-11 rounded-full',
        variant === 'text' && 'h-4 w-full rounded-control',
        variant === 'block' && 'h-24 w-full rounded-card',
        className,
      )}
    />
  );
}
