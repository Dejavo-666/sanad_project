'use client';

import { useId, useState, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';

export type RadioCardOption = {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  disabled?: boolean;
};

export type RadioCardsProps = {
  name: string;
  legend?: string;
  options: readonly RadioCardOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  columns?: 1 | 2 | 3;
  error?: string;
  className?: string;
};

const COLUMN_CLASSES: Record<1 | 2 | 3, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
};

export function RadioCards({
  name,
  legend,
  options,
  value,
  defaultValue,
  onValueChange,
  columns = 1,
  error,
  className,
}: RadioCardsProps) {
  const baseId = useId();
  const [internalValue, setInternalValue] = useState<string>(
    defaultValue ?? options[0]?.value ?? '',
  );
  const selectedValue = value ?? internalValue;
  const errorId = error ? `${baseId}-error` : undefined;

  const handleSelect = (nextValue: string) => {
    if (value === undefined) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
  };

  return (
    <fieldset
      aria-describedby={errorId}
      className={cn('min-w-0 border-0 p-0 text-start', className)}
    >
      {legend ? (
        <legend className="mb-2.5 text-sm font-medium text-ink">{legend}</legend>
      ) : null}

      <div className={cn('grid gap-3', COLUMN_CLASSES[columns])}>
        {options.map((option) => {
          const isChecked = selectedValue === option.value;
          const optionId = `${baseId}-${option.value}`;

          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={cn(
                'relative flex min-h-11 items-start gap-3 rounded-card border p-4 transition-colors duration-150',
                'has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary',
                option.disabled
                  ? 'cursor-not-allowed opacity-60'
                  : 'cursor-pointer',
                isChecked
                  ? 'border-primary bg-primary-soft'
                  : 'border-line bg-card hover:border-primary/60',
              )}
            >
              <input
                id={optionId}
                type="radio"
                name={name}
                value={option.value}
                checked={isChecked}
                disabled={option.disabled}
                onChange={() => handleSelect(option.value)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border bg-card transition-colors duration-150',
                  isChecked ? 'border-primary' : 'border-line',
                )}
              >
                <span
                  className={cn(
                    'h-2.5 w-2.5 rounded-full bg-primary transition-transform duration-150',
                    isChecked ? 'scale-100' : 'scale-0',
                  )}
                />
              </span>

              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex flex-wrap items-center gap-2">
                  {option.icon ? (
                    <span aria-hidden="true" className="text-primary">
                      {option.icon}
                    </span>
                  ) : null}
                  <span className="min-w-0 break-words text-base font-medium leading-snug text-ink">
                    {option.label}
                  </span>
                  {option.badge ? <span>{option.badge}</span> : null}
                </span>
                {option.description ? (
                  <span className="text-sm text-muted">
                    {option.description}
                  </span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-2 flex items-start gap-1.5 text-sm text-danger"
        >
          <CircleAlert
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <span>{error}</span>
        </p>
      ) : null}
    </fieldset>
  );
}
