'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Checkbox,
  Field,
  Input,
  Select,
} from '@/components/ui';
import type { LocaleCode, LocalizedText } from '@/db/schema';
import { SEARCH_GROUP_KEYS } from '../types';

export type SearchFilterValues = {
  type: string;
  category: string;
  manufacturer: string;
  onlyMine: boolean;
  sort: 'best' | 'newest';
};

export type SearchFiltersProps = {
  initial: SearchFilterValues;
  categories: readonly { slug: string; name: LocalizedText }[];
  locale: LocaleCode;
  onSubmit: (values: SearchFilterValues) => void;
  onClear: () => void;
};

export function SearchFilters({
  initial,
  categories,
  locale,
  onSubmit,
  onClear,
}: SearchFiltersProps) {
  const t = useTranslations('search');
  const filterKey = [
    initial.type,
    initial.category,
    initial.manufacturer,
    initial.onlyMine ? '1' : '0',
    initial.sort,
  ].join('|');
  const [edited, setEdited] = useState<{
    key: string;
    values: SearchFilterValues;
  } | null>(null);
  const values = edited && edited.key === filterKey ? edited.values : initial;
  const updateValues = (updater: (current: SearchFilterValues) => SearchFilterValues) => {
    setEdited({ key: filterKey, values: updater(values) });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(values);
  };

  const typeOptions = [
    { value: '', label: t('filters.allTypes') },
    ...SEARCH_GROUP_KEYS.map((key) => ({
      value: key,
      label: t(`groups.${key}`),
    })),
  ];
  const categoryOptions = [
    { value: '', label: t('filters.allCategories') },
    ...categories.map((category) => ({
      value: category.slug,
      label: category.name[locale] || category.name.en || category.slug,
    })),
  ];

  return (
    <form
      onSubmit={handleSubmit}
      data-testid="search-filters"
      className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start"
    >
      <h2 className="text-base font-semibold text-ink">{t('filters.heading')}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label={t('filters.type')}>
          {(control) => (
            <Select
              id={control.id}
              name="type"
              value={values.type}
              onChange={(event) =>
                updateValues((current) => ({
                  ...current,
                  type: event.target.value,
                }))
              }
              options={typeOptions}
            />
          )}
        </Field>
        <Field label={t('filters.category')}>
          {(control) => (
            <Select
              id={control.id}
              name="category"
              value={values.category}
              onChange={(event) =>
                updateValues((current) => ({
                  ...current,
                  category: event.target.value,
                }))
              }
              options={categoryOptions}
            />
          )}
        </Field>
        <Field label={t('filters.manufacturer')}>
          {(control) => (
            <Input
              id={control.id}
              name="manufacturer"
              value={values.manufacturer}
              placeholder={t('filters.manufacturerPlaceholder')}
              onChange={(event) =>
                updateValues((current) => ({
                  ...current,
                  manufacturer: event.target.value,
                }))
              }
            />
          )}
        </Field>
        <Field label={t('filters.sort')}>
          {(control) => (
            <Select
              id={control.id}
              name="sort"
              value={values.sort}
              onChange={(event) =>
                updateValues((current) => ({
                  ...current,
                  sort: event.target.value === 'newest' ? 'newest' : 'best',
                }))
              }
              options={[
                { value: 'best', label: t('filters.sortBest') },
                { value: 'newest', label: t('filters.sortNewest') },
              ]}
            />
          )}
        </Field>
      </div>
      <Checkbox
        name="onlyMine"
        label={t('filters.onlyMine')}
        checked={values.onlyMine}
        onChange={(event) =>
          updateValues((current) => ({
            ...current,
            onlyMine: event.target.checked,
          }))
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" variant="primary">
          <span>{t('filters.apply')}</span>
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            const cleared: SearchFilterValues = {
              type: '',
              category: '',
              manufacturer: '',
              onlyMine: false,
              sort: 'best',
            };
            setEdited({ key: filterKey, values: cleared });
            onClear();
          }}
        >
          <span>{t('filters.clear')}</span>
        </Button>
      </div>
    </form>
  );
}
