'use client';

import { useId, type InputHTMLAttributes, type Ref } from 'react';
import { Check, CircleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

export type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type'
> & {
  label: string;
  description?: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
  'data-testid'?: string;
};

export function Checkbox({
  id,
  label,
  description,
  error,
  disabled,
  className,
  ref,
  'aria-describedby': ariaDescribedBy,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = description ? `${inputId}-desc` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy =
    [errorId, descriptionId, ariaDescribedBy].filter(Boolean).join(' ') ||
    undefined;

  return (
    <div className={cn('flex flex-col gap-1 text-start', className)}>
      <label
        htmlFor={inputId}
        className={cn(
          'group relative flex min-h-11 items-start gap-3 rounded-control px-1 py-2 transition-colors duration-150',
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
        )}
      >
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          disabled={disabled}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className="peer sr-only"
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border bg-card text-on-solid transition-colors duration-150',
            error ? 'border-danger' : 'border-line group-hover:border-primary',
            'peer-checked:border-primary peer-checked:bg-primary',
            'peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary',
            '[&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100',
          )}
        >
          <Check className="h-3.5 w-3.5 stroke-[2.75] transition-opacity duration-150" />
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="break-words text-base font-medium leading-snug text-ink">
            {label}
          </span>
          {description ? (
            <span id={descriptionId} className="text-sm text-muted">
              {description}
            </span>
          ) : null}
        </span>
      </label>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 ps-8 text-sm text-danger"
        >
          <CircleAlert
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
