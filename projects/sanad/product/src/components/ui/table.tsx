import type {
  HTMLAttributes,
  ReactNode,
  TableHTMLAttributes,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from 'react';
import { cn } from '@/lib/cn';

export type TableProps = TableHTMLAttributes<HTMLTableElement> & {
  label: string;
  caption?: string;
  wrapperClassName?: string;
  children: ReactNode;
};

export function Table({
  label,
  caption,
  wrapperClassName,
  className,
  children,
  ...props
}: TableProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cn(
        'w-full max-w-full overflow-x-auto rounded-card border border-line bg-card',
        wrapperClassName,
      )}
    >
      <table
        className={cn('w-full border-collapse text-start text-sm', className)}
        {...props}
      >
        {caption ? (
          <caption className="sr-only">{caption}</caption>
        ) : null}
        {children}
      </table>
    </div>
  );
}

export function TableHead({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn('bg-page', className)} {...props} />;
}

export function TableBody({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn('divide-y divide-line', className)} {...props} />;
}

export function TableRow({
  className,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn('transition-colors duration-150 hover:bg-page/60', className)}
      {...props}
    />
  );
}

export function TableHeaderCell({
  className,
  scope = 'col',
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope={scope}
      className={cn(
        'border-b border-line px-4 py-3 text-start text-xs font-semibold whitespace-nowrap text-muted',
        className,
      )}
      {...props}
    />
  );
}

export function TableCell({
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn('px-4 py-3 text-start align-middle text-ink', className)}
      {...props}
    />
  );
}
