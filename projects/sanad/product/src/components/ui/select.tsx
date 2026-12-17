'use client';

import type { ReactNode, Ref, SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useFieldContext } from './field';

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  options?: readonly SelectOption[];
  placeholder?: string;
  controlSize?: 'md' | 'lg';
  invalid?: boolean;
  children?: ReactNode;
  ref?: Ref<HTMLSelectElement>;
};

export function Select({
  id,
  options,
  placeholder,
  controlSize = 'md',
  invalid,
  required,
  className,
  children,
  ref,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: SelectProps) {
  const field = useFieldContext();
  const isInvalid = invalid ?? field?.invalid ?? false;
  const describedBy =
    [field?.describedBy, ariaDescribedBy].filter(Boolean).join(' ') || undefined;

  return (
    <div className="relative w-full">
      <select
        ref={ref}
        id={id ?? field?.id}
        required={required ?? field?.required}
        aria-describedby={describedBy}
        aria-invalid={ariaInvalid ?? (isInvalid || undefined)}
        className={cn(
          'w-full cursor-pointer appearance-none rounded-control border bg-card ps-3.5 pe-10 text-base text-ink transition-colors duration-150',
          controlSize === 'lg' ? 'min-h-[52px] py-3' : 'min-h-11 py-2',
          isInvalid
            ? 'border-danger focus:border-danger'
            : 'border-line hover:border-primary/60 focus:border-primary',
          'disabled:cursor-not-allowed disabled:bg-page disabled:text-muted',
          className,
        )}
        {...props}
      >
        {placeholder ? (
          <option value="" disabled={required ?? field?.required}>
            {placeholder}
          </option>
        ) : null}
        {options
          ? options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))
          : children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 end-3 h-5 w-5 -translate-y-1/2 text-muted"
      />
    </div>
  );
}
