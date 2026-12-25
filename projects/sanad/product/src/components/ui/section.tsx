import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type SectionProps = {
  id?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  headingLevel?: 2 | 3;
  className?: string;
  children: ReactNode;
};

export function Section({
  id,
  title,
  description,
  action,
  headingLevel = 2,
  className,
  children,
}: SectionProps) {
  const generatedId = useId();
  const headingId = id ? `${id}-heading` : generatedId;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn('flex flex-col gap-4 text-start', className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <Heading
            id={headingId}
            className={cn(
              'font-semibold text-ink',
              headingLevel === 2 ? 'text-xl' : 'text-lg',
            )}
          >
            {title}
          </Heading>
          {description ? (
            <p className="mt-1 max-w-[68ch] text-sm text-muted">
              {description}
            </p>
          ) : null}
        </div>
        {action ? (
          <div className="min-w-0 max-w-full shrink-0">{action}</div>
        ) : null}
      </div>
      <div>{children}</div>
    </section>
  );
}
