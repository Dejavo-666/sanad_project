import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export type AccordionItem = {
  id: string;
  title: string;
  content: ReactNode;
  defaultOpen?: boolean;
};

export type AccordionProps = {
  items: readonly AccordionItem[];
  name?: string;
  className?: string;
};

export function Accordion({ items, name, className }: AccordionProps) {
  return (
    <div
      className={cn(
        'divide-y divide-line overflow-hidden rounded-card border border-line bg-card text-start',
        className,
      )}
    >
      {items.map((item) => (
        <details
          key={item.id}
          name={name}
          open={item.defaultOpen}
          className="group"
        >
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-base font-medium text-ink transition-colors duration-150 hover:bg-page [&::-webkit-details-marker]:hidden">
            <span>{item.title}</span>
            <ChevronDown
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-muted transition-transform duration-150 group-open:rotate-180"
            />
          </summary>
          <div className="px-4 pb-4 text-sm text-muted">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
