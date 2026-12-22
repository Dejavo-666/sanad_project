'use client';

import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Input, Select } from '@/components/ui';
import { useRouter } from '@/i18n/navigation';
import type { LocaleCode, LocalizedText } from '@/db/schema';

export type CommunityFeedControlsProps = {
  tab: string;
  initialQuery: string;
  initialCategory: string;
  initialKind: string;
  categories: readonly { slug: string; name: LocalizedText }[];
  locale: LocaleCode;
};

export function CommunityFeedControls({
  tab,
  initialQuery,
  initialCategory,
  initialKind,
  categories,
  locale,
}: CommunityFeedControlsProps) {
  const t = useTranslations('community');
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  const navigate = (next: {
    q?: string;
    category?: string;
    kind?: string;
  }) => {
    const params = new URLSearchParams();
    if (tab && tab !== 'newest') params.set('tab', tab);
    const nextQuery = next.q ?? query;
    const nextCategory = next.category ?? initialCategory;
    const nextKind = next.kind ?? initialKind;
    if (nextQuery.trim()) params.set('q', nextQuery.trim());
    if (nextCategory) params.set('category', nextCategory);
    if (nextKind) params.set('kind', nextKind);
    const text = params.toString();
    router.push(text ? `/community?${text}` : '/community');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate({ q: query });
  };

  return (
    <div className="flex flex-col gap-3 rounded-card border border-line bg-card p-4">
      <form role="search" onSubmit={handleSubmit} className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="community-search-input">
          {t('feed.searchLabel')}
        </label>
        <div className="min-w-[12rem] flex-1">
          <Input
            id="community-search-input"
            name="q"
            type="search"
            aria-label={t('feed.searchLabel')}
            placeholder={t('feed.searchPlaceholder')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            data-testid="community-search-input"
          />
        </div>
        <Button type="submit" variant="secondary" data-testid="community-search-submit">
          <Search aria-hidden="true" className="h-4 w-4" />
          <span>{t('feed.searchLabel')}</span>
        </Button>
      </form>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="community-category-filter" className="text-xs font-medium text-muted">
            {t('feed.filterCategory')}
          </label>
          <Select
            id="community-category-filter"
            aria-label={t('feed.filterCategory')}
            value={initialCategory}
            onChange={(event) => navigate({ category: event.target.value })}
            data-testid="community-category-filter"
            options={[
              { value: '', label: t('feed.allCategories') },
              ...categories.map((category) => ({
                value: category.slug,
                label: category.name[locale],
              })),
            ]}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="community-kind-filter" className="text-xs font-medium text-muted">
            {t('feed.filterKind')}
          </label>
          <Select
            id="community-kind-filter"
            aria-label={t('feed.filterKind')}
            value={initialKind}
            onChange={(event) => navigate({ kind: event.target.value })}
            data-testid="community-kind-filter"
            options={[
              { value: '', label: t('feed.allKinds') },
              { value: 'project', label: t('kinds.project') },
              { value: 'video', label: t('kinds.video') },
              { value: 'tip', label: t('kinds.tip') },
              { value: 'progress', label: t('kinds.progress') },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
