import type { ComponentProps, ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { DocumentTitle } from './document-title';

export type PageHeaderProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
  backHref?: ComponentProps<typeof Link>['href'];
  backLabel?: string;
  className?: string;
};

export function PageHeader({
  title,
  description,
  eyebrow,
  action,
  backHref,
  backLabel,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-b border-line pb-6 text-start',
        className,
      )}
    >
      <DocumentTitle parts={[title, eyebrow]} />
      {backHref && backLabel ? (
        <div>
          <Link
            href={backHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-control px-2 text-sm font-medium text-primary transition-colors duration-150 hover:bg-primary-soft"
          >
            <ArrowLeft
              aria-hidden="true"
              className="h-4 w-4 shrink-0 rtl:-scale-x-100"
            />
            <span>{backLabel}</span>
          </Link>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <div className="min-w-0 sm:flex-1">
          {eyebrow ? (
            <p className="text-sm font-medium text-primary">{eyebrow}</p>
          ) : null}
          <h1
            className="mt-1 text-2xl font-semibold text-ink sm:text-3xl"
            dir="auto"
          >
            {title}
          </h1>
          {description ? (
            <p
              className="mt-2 max-w-[68ch] text-base text-muted"
              dir="auto"
            >
              {description}
            </p>
          ) : null}
        </div>
        {action ? (
          <div className="min-w-0 max-w-full shrink-0 self-start">{action}</div>
        ) : null}
      </div>
    </div>
  );
}
