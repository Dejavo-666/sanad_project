'use client';

import {
  useCallback,
  useEffect,
  useRef,
  type ChangeEvent,
  type Ref,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '@/lib/cn';
import { useFieldContext } from './field';

function applyForwardedRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') {
    ref(value);
  } else if (ref && typeof ref === 'object') {
    ref.current = value;
  }
}

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  autoGrow?: boolean;
  invalid?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
};

export function Textarea({
  id,
  rows = 3,
  autoGrow = true,
  invalid,
  required,
  value,
  defaultValue,
  onChange,
  className,
  ref,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: TextareaProps) {
  const field = useFieldContext();
  const localRef = useRef<HTMLTextAreaElement | null>(null);

  const assignRef = useCallback(
    (node: HTMLTextAreaElement | null) => {
      localRef.current = node;
      applyForwardedRef(ref, node);
    },
    [ref],
  );

  const resize = useCallback(() => {
    const el = localRef.current;
    if (!el || !autoGrow) {
      return;
    }
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [autoGrow]);

  useEffect(() => {
    resize();
  }, [resize, value, defaultValue]);

  // Turning the phone or choosing larger text changes how the lines break.
  // Without this the box keeps its old height and hides the last lines.
  useEffect(() => {
    const el = localRef.current;
    if (!el || !autoGrow || typeof ResizeObserver === 'undefined') {
      return;
    }
    let lastWidth = 0;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      if (width > 0 && Math.abs(width - lastWidth) > 0.5) {
        lastWidth = width;
        resize();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [autoGrow, resize]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    resize();
    onChange?.(event);
  };

  const isInvalid = invalid ?? field?.invalid ?? false;
  const describedBy =
    [field?.describedBy, ariaDescribedBy].filter(Boolean).join(' ') || undefined;

  return (
    <textarea
      ref={assignRef}
      id={id ?? field?.id}
      rows={rows}
      value={value}
      defaultValue={defaultValue}
      required={required ?? field?.required}
      aria-describedby={describedBy}
      aria-invalid={ariaInvalid ?? (isInvalid || undefined)}
      onChange={handleChange}
      className={cn(
        'min-h-[88px] w-full rounded-control border bg-card px-3.5 py-2.5 text-base text-ink transition-colors duration-150 placeholder:text-muted',
        autoGrow ? 'resize-none overflow-hidden' : 'resize-y',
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
