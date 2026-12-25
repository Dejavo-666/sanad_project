'use client';

import { useId, useState } from 'react';
import { cn } from '@/lib/cn';

export type SwitchProps = {
  id?: string;
  label: string;
  description?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
};

export function Switch({
  id,
  label,
  description,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  className,
}: SwitchProps) {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const descriptionId = description ? `${switchId}-desc` : undefined;
  const [internalChecked, setInternalChecked] = useState<boolean>(defaultChecked);
  const isChecked = checked ?? internalChecked;

  const toggle = () => {
    if (disabled) {
      return;
    }
    const next = !isChecked;
    if (checked === undefined) {
      setInternalChecked(next);
    }
    onCheckedChange?.(next);
  };

  return (
    <button
      id={switchId}
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-describedby={descriptionId}
      disabled={disabled}
      onClick={toggle}
      className={cn(
        'flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 rounded-control px-1 py-2 text-start transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
    >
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

      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border p-0.5 transition-colors duration-150',
          isChecked
            ? 'border-primary bg-primary'
            : 'border-line bg-page',
        )}
      >
        <span
          className={cn(
            'h-5 w-5 rounded-full bg-card transition-transform duration-150',
            isChecked
              ? 'ltr:translate-x-5 rtl:-translate-x-5'
              : 'translate-x-0',
          )}
        />
      </span>
    </button>
  );
}
