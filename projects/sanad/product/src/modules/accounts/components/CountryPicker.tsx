'use client';

import { useId, useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Input, Tech } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { cn } from '@/lib/cn';
import { COUNTRIES, type CountryOption } from '../types';

export type CountryPickerProps = {
  value: string;
  onChange: (country: CountryOption) => void;
  error?: string;
  className?: string;
};

export function CountryPicker({
  value,
  onChange,
  error,
  className,
}: CountryPickerProps) {
  const locale = (useLocale() === 'ar' ? 'ar' : 'en') as LocaleCode;
  const t = useTranslations('accounts.onboarding');
  const [query, setQuery] = useState('');
  const searchId = useId();
  const listId = useId();

  const filteredCountries = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (trimmed.length === 0) {
      return COUNTRIES;
    }

    return COUNTRIES.filter((country) => {
      const en = country.name.en.toLowerCase();
      const ar = country.name.ar.toLowerCase();
      const code = country.code.toLowerCase();
      return (
        en.includes(trimmed) ||
        ar.includes(trimmed) ||
        code === trimmed ||
        code.includes(trimmed)
      );
    });
  }, [query]);

  return (
    <div className={cn('flex flex-col gap-2 text-start', className)}>
      <label
        htmlFor={searchId}
        className="text-sm font-medium text-ink"
      >
        {t('countryLabel')}
      </label>

      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted"
        />
        <Input
          id={searchId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('countrySearchPlaceholder')}
          aria-controls={listId}
          invalid={Boolean(error)}
          className="ps-10"
        />
      </div>

      <div
        id={listId}
        className={cn(
          'max-h-64 overflow-y-auto rounded-control border bg-card',
          error ? 'border-danger' : 'border-line',
        )}
      >
        {filteredCountries.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted">
            {t('countryNoResults')}
          </p>
        ) : (
          <ul
            aria-label={t('countryLabel')}
            className="divide-y divide-line"
          >
            {filteredCountries.map((country) => {
              const isSelected = country.code === value;
              const primaryName = country.name[locale];
              const secondaryName =
                locale === 'ar' ? country.name.en : country.name.ar;

              return (
                <li key={country.code}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    data-country-code={country.code}
                    onClick={() => onChange(country)}
                    className={cn(
                      'flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2 text-start transition-colors duration-150',
                      isSelected
                        ? 'bg-primary-soft text-primary'
                        : 'bg-card text-ink hover:bg-page',
                    )}
                  >
                    <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-sm font-medium">{primaryName}</span>
                      <span className="text-xs text-muted">{secondaryName}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <Tech mono className="text-xs text-muted">
                        {country.code}
                      </Tech>
                      {isSelected ? (
                        <Check
                          aria-hidden="true"
                          className="h-4 w-4 text-primary"
                        />
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
