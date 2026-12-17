'use client';

import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';

export type TabItem = {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
  badge?: ReactNode;
};

export type TabsProps = {
  items: readonly TabItem[];
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
  'data-testid'?: string;
};

export function Tabs({
  items,
  label,
  value,
  defaultValue,
  onValueChange,
  className,
  'data-testid': dataTestId,
}: TabsProps) {
  const baseId = useId();
  const firstEnabledId =
    items.find((item) => !item.disabled)?.id ?? items[0]?.id ?? '';
  const [internalValue, setInternalValue] = useState<string>(
    defaultValue ?? firstEnabledId,
  );
  const activeId = value ?? internalValue;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectTab = (nextId: string) => {
    if (value === undefined) {
      setInternalValue(nextId);
    }
    onValueChange?.(nextId);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    const enabledIndices = items
      .map((item, idx) => (item.disabled ? -1 : idx))
      .filter((idx) => idx >= 0);

    if (enabledIndices.length === 0) {
      return;
    }

    const currentPos = enabledIndices.indexOf(currentIndex);
    if (currentPos === -1) {
      return;
    }

    const dirEl = event.currentTarget.closest('[dir]');
    const isRtl =
      (dirEl?.getAttribute('dir') ?? document.documentElement.dir) === 'rtl';

    const nextKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
    const prevKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

    let targetIndex: number | null = null;

    if (event.key === nextKey) {
      targetIndex = enabledIndices[(currentPos + 1) % enabledIndices.length] ?? null;
    } else if (event.key === prevKey) {
      targetIndex =
        enabledIndices[
          (currentPos - 1 + enabledIndices.length) % enabledIndices.length
        ] ?? null;
    } else if (event.key === 'Home') {
      targetIndex = enabledIndices[0] ?? null;
    } else if (event.key === 'End') {
      targetIndex = enabledIndices[enabledIndices.length - 1] ?? null;
    }

    if (targetIndex === null) {
      return;
    }

    const targetItem = items[targetIndex];
    if (!targetItem) {
      return;
    }

    event.preventDefault();
    selectTab(targetItem.id);
    tabRefs.current[targetIndex]?.focus();
  };

  return (
    <div data-testid={dataTestId} className={cn('w-full text-start', className)}>
      <div
        role="tablist"
        aria-label={label}
        aria-orientation="horizontal"
        className="flex gap-1 overflow-x-auto border-b border-line"
      >
        {items.map((item, index) => {
          const isSelected = item.id === activeId;
          const tabId = `${baseId}-tab-${item.id}`;
          const panelId = `${baseId}-panel-${item.id}`;

          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => selectTab(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
                isSelected
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted hover:bg-primary-soft/50 hover:text-ink',
              )}
            >
              <span>{item.label}</span>
              {item.badge ? <span>{item.badge}</span> : null}
            </button>
          );
        })}
      </div>

      {items.map((item) => {
        const isSelected = item.id === activeId;
        const tabId = `${baseId}-tab-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div
            key={item.id}
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId}
            hidden={!isSelected}
            tabIndex={0}
            className="mt-4 rounded-control"
          >
            {isSelected ? item.content : null}
          </div>
        );
      })}
    </div>
  );
}
