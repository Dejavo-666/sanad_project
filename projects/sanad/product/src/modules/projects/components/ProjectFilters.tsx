'use client';

import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Field,
  Input,
  Select,
  type SelectOption,
} from '@/components/ui';
import type { LocaleCode, LocalizedText, ProjectStatus } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';

export type ProjectFiltersProps = {
  categories: readonly { slug: string; name: LocalizedText }[];
  locale: LocaleCode;
  current: {
    q?: string;
    status?: ProjectStatus;
    category?: string;
  };
};

const STATUS_OPTIONS: readonly ProjectStatus[] = [
  'draft',
  'identifying',
  'ready',
  'active',
  'paused',
  'completed',
  'abandoned',
];

export function ProjectFilters({
  categories,
  locale,
  current,
}: ProjectFiltersProps) {
  const t = useTranslations('projects.list');
  const tStatus = useTranslations('projects.status');
  const router = useRouter();

  const [q, setQ] = useState(current.q ?? '');
  const [status, setStatus] = useState<string>(current.status ?? '');
  const [category, setCategory] = useState(current.category ?? '');

  const categoryOptions: SelectOption[] = [
    { value: '', label: t('categoryAll') },
    ...categories.map((entry) => ({
      value: entry.slug,
      label: entry.name[locale],
    })),
  ];

  const statusOptions: SelectOption[] = [
    { value: '', label: t('statusAll') },
    ...STATUS_OPTIONS.map((value) => ({
      value,
      label: tStatus(value),
    })),
  ];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    const trimmedQ = q.trim();
    if (trimmedQ.length > 0) {
      params.set('q', trimmedQ);
    }
    if (status.length > 0) {
      params.set('status', status);
    }
    if (category.length > 0) {
      params.set('category', category);
    }
    const query = params.toString();
    router.push(query.length > 0 ? `/projects?${query}` : '/projects');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-card border border-line bg-card p-4"
      data-testid="project-filters"
    >
      <Field label={t('searchLabel')}>
        <Input
          type="search"
          name="q"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder={t('searchPlaceholder')}
          maxLength={200}
        />
      </Field>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label={t('statusFilter')}>
          <Select
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            options={statusOptions}
          />
        </Field>

        <Field label={t('categoryFilter')}>
          <Select
            name="category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            options={categoryOptions}
          />
        </Field>
      </div>

      <div className="flex justify-end">
        <Button type="submit" variant="primary">
          <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{t('apply')}</span>
        </Button>
      </div>
    </form>
  );
}
