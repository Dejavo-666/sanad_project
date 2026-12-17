'use client';

import { createContext, useContext, useId, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

export type FieldControlProps = {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
};

const FieldContext = createContext<FieldControlProps | null>(null);

export function useFieldContext(): FieldControlProps | null {
  return useContext(FieldContext);
}

export type FieldProps = {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode | ((control: FieldControlProps) => ReactNode);
};

export function Field({
  id,
  label,
  hint,
  error,
  required = false,
  className,
  children,
}: FieldProps) {
  const generatedId = useId();
  const t = useTranslations('ui');
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy =
    [errorId, hintId].filter((value): value is string => Boolean(value)).join(' ') ||
    undefined;

  const contextValue: FieldControlProps = {
    id: fieldId,
    describedBy,
    invalid: Boolean(error),
    required,
  };

  return (
    <FieldContext.Provider value={contextValue}>
      <div className={cn('flex flex-col gap-1.5 text-start', className)}>
        <label
          htmlFor={fieldId}
          className="inline-flex flex-wrap items-baseline gap-1.5 text-sm font-medium text-ink"
        >
          <span>{label}</span>
          {required ? (
            <span className="text-xs font-normal text-muted">
              ({t('field.required')})
            </span>
          ) : null}
        </label>

        {typeof children === 'function' ? children(contextValue) : children}

        {error ? (
          <p
            id={errorId}
            role="alert"
            className="flex items-start gap-1.5 text-sm text-danger"
          >
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0"
            />
            <span>{error}</span>
          </p>
        ) : null}

        {hint ? (
          <p id={hintId} className="text-sm text-muted">
            {hint}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}
