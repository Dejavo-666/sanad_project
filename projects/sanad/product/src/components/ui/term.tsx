import { cn } from '@/lib/cn';
import { Tech } from './tech';

export type TermProps = {
  label: string;
  original?: string;
  mono?: boolean;
  className?: string;
};

export function Term({ label, original, mono = false, className }: TermProps) {
  const trimmedOriginal = original?.trim();
  const showOriginal =
    Boolean(trimmedOriginal) &&
    trimmedOriginal?.toLowerCase() !== label.trim().toLowerCase();

  return (
    <span className={cn(className)}>
      {label}
      {showOriginal && trimmedOriginal ? (
        <>
          {' '}
          <span className="text-muted">
            (<Tech mono={mono}>{trimmedOriginal}</Tech>)
          </span>
        </>
      ) : null}
    </span>
  );
}
