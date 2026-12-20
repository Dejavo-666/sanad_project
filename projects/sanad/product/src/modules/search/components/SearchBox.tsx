'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Input } from '@/components/ui';
import { useRouter } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { addSearchHistory } from '../history';
import type { Suggestion } from '../types';

export type SearchBoxProps = {
  variant?: 'compact' | 'home' | 'page';
  testId?: string;
  initialQuery?: string;
  autoFocus?: boolean;
  className?: string;
};

const DEBOUNCE_MS = 250;

export function SearchBox({
  variant = 'compact',
  testId = 'search-input',
  initialQuery = '',
  autoFocus = false,
  className,
}: SearchBoxProps) {
  const t = useTranslations('search');
  const router = useRouter();
  const rawLocale = useLocale();
  const locale = rawLocale === 'ar' ? 'ar' : 'en';
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const listboxId = `${baseId}-listbox`;

  const [editedText, setEditedText] = useState<{
    base: string;
    text: string;
  } | null>(null);
  const [editedBase, setEditedBase] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const requestIdRef = useRef(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const text =
    editedText && editedText.base === initialQuery
      ? editedText.text
      : initialQuery;
  const edited = editedBase === initialQuery;
  const updateText = (next: string) => {
    setEditedBase(initialQuery);
    setEditedText({ base: initialQuery, text: next });
  };

  useEffect(() => {
    if (!edited) return undefined;
    const trimmed = text.trim();
    if (trimmed.length < 2) return undefined;
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const response = await fetch(
            `/api/search?q=${encodeURIComponent(trimmed)}&mode=suggest`,
            {
              signal: controller.signal,
              cache: 'no-store',
              headers: { 'x-locale': locale },
            },
          );
          if (!response.ok) {
            console.warn('[search] suggestion request failed', response.status);
            if (!controller.signal.aborted && requestId === requestIdRef.current) {
              setSuggestions([]);
              setOpen(false);
            }
            return;
          }
          const payload = (await response.json()) as {
            suggestions?: Suggestion[];
          };
          if (controller.signal.aborted || requestId !== requestIdRef.current) {
            return;
          }
          const next = Array.isArray(payload.suggestions)
            ? payload.suggestions
            : [];
          setSuggestions(next);
          setOpen(next.length > 0);
          setActiveIndex(-1);
        } catch (error) {
          if (
            controller.signal.aborted ||
            (error instanceof DOMException && error.name === 'AbortError')
          ) {
            return;
          }
          console.warn('[search] suggestion request error', error);
          if (requestId === requestIdRef.current) {
            setSuggestions([]);
            setOpen(false);
          }
        }
      })();
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [text, edited, locale]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const chooseValue = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    addSearchHistory(trimmed);
    setOpen(false);
    setActiveIndex(-1);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const chosen =
      open && activeIndex >= 0 ? suggestions[activeIndex] : undefined;
    chooseValue(chosen?.title ?? text);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      if (suggestions.length === 0) return;
      event.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((current) =>
        current < suggestions.length - 1 ? current + 1 : current,
      );
    } else if (event.key === 'ArrowUp') {
      if (!open || suggestions.length === 0) return;
      event.preventDefault();
      setActiveIndex((current) => (current <= 0 ? -1 : current - 1));
    } else if (event.key === 'Escape') {
      if (!open) return;
      event.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
    } else if (event.key === 'Enter') {
      if (open && activeIndex >= 0) {
        const chosen = suggestions[activeIndex];
        if (chosen) {
          event.preventDefault();
          chooseValue(chosen.title);
        }
      }
    }
  };

  const isExpanded = open && suggestions.length > 0;
  const activeId =
    isExpanded && activeIndex >= 0
      ? `${baseId}-option-${activeIndex}`
      : undefined;
  const size = variant === 'compact' ? 'md' : 'lg';

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full min-w-0', className)}
      data-testid={`${testId}-container`}
    >
      <form onSubmit={handleSubmit} className="flex min-w-0 items-center gap-2">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <Input
            type="text"
            role="combobox"
            aria-label={t('inputLabel')}
            aria-expanded={isExpanded}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={activeId}
            aria-haspopup="listbox"
            autoComplete="off"
            spellCheck={false}
            dir="auto"
            autoFocus={autoFocus}
            controlSize={size}
            data-testid={testId}
            value={text}
            placeholder={t('placeholder')}
            onChange={(event) => {
              const next = event.target.value;
              updateText(next);
              setActiveIndex(-1);
              if (next.trim().length < 2) {
                requestIdRef.current += 1;
                setSuggestions([]);
                setOpen(false);
              }
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (suggestions.length > 0 && edited) setOpen(true);
            }}
            className="ps-9"
          />
        </div>
        <Button type="submit" variant="primary" size={size}>
          <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{t('submit')}</span>
        </Button>
      </form>

      <span
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-testid={`${testId}-suggestions-status`}
        className="sr-only"
      >
        {t('suggestionCount', { count: suggestions.length })}
      </span>

      <ul
        id={listboxId}
        role="listbox"
        aria-label={t('suggestionsLabel')}
        data-testid={`${testId}-listbox`}
        className={cn(
          'absolute inset-x-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-control border border-line bg-card py-1 shadow-lg',
          !isExpanded && 'hidden',
        )}
      >
        {suggestions.map((suggestion, index) => (
          <li
            key={`${suggestion.type}-${suggestion.title}-${index}`}
            id={`${baseId}-option-${index}`}
            role="option"
            aria-selected={index === activeIndex}
            data-testid={`${testId}-option-${index}`}
            dir="auto"
            onMouseDown={(event) => {
              event.preventDefault();
              chooseValue(suggestion.title);
            }}
            onMouseEnter={() => setActiveIndex(index)}
            className={cn(
              'flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 py-2 text-start text-sm',
              index === activeIndex
                ? 'bg-primary-soft text-primary'
                : 'text-ink hover:bg-page',
            )}
          >
            <span className="min-w-0 break-words">{suggestion.title}</span>
            <span className="shrink-0 text-xs text-muted">
              {t(`suggestionTypes.${suggestion.type}`)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
