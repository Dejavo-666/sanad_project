'use client';

import type { InputHTMLAttributes, Ref } from 'react';
import { cn } from '@/lib/cn';
import { useFieldContext } from './field';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  controlSize?: 'md' | 'lg';
  invalid?: boolean;
  ref?: Ref<HTMLInputElement>;
};

export function Input({
  id,
  controlSize = 'md',
  invalid,
  required,
  className,
  ref,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: InputProps) {
  const field = useFieldContext();
  const isInvalid = invalid ?? field?.invalid ?? false;
  const describedBy =
    [field?.describedBy, ariaDescribedBy].filter(Boolean).join(' ') || undefined;

  return (
    <input
      ref={ref}
      id={id ?? field?.id}
      required={required ?? field?.required}
      aria-describedby={describedBy}
      aria-invalid={ariaInvalid ?? (isInvalid || undefined)}
      className={cn(
        'w-full rounded-control border bg-card px-3.5 text-base text-ink transition-colors duration-150 placeholder:text-muted',
        controlSize === 'lg' ? 'min-h-[52px] py-3' : 'min-h-11 py-2',
        isInvalid
          ? 'border-danger focus:border-danger'
          : 'border-line hover:border-primary/60 focus:border-primary',
        'disabled:cursor-not-allowed disabled:bg-page disabled:text-muted',
        className,
      )}
      {...props}
    />
  );
}
