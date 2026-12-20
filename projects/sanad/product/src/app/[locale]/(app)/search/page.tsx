import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { listTopCategories } from '@/modules/categories/service';
import type { SearchFilterValues } from '@/modules/search/components/SearchFilters';
import { SearchWorkspace } from '@/modules/search/components/SearchWorkspace';
import { search } from '@/modules/search/service';
import { SEARCH_DEFAULT_LIMIT, SEARCH_SHOW_ALL_LIMIT } from '@/modules/search/types';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type SearchPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SearchPage({
  params,
  searchParams,
}: SearchPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const query = await searchParams;
  const t = await getTranslations('search');

  const q = (firstParam(query.q) ?? '').trim();
  const type = firstParam(query.type) ?? '';
  const category = firstParam(query.category) ?? '';
  const manufacturer = firstParam(query.manufacturer) ?? '';
  const onlyMineRaw = firstParam(query.onlyMine);
  const onlyMine = onlyMineRaw === '1' || onlyMineRaw === 'true';
  const sortRaw = firstParam(query.sort);
  const sort: 'best' | 'newest' = sortRaw === 'newest' ? 'newest' : 'best';
  const limitRaw = firstParam(query.limit);
  const parsedLimit = limitRaw ? Number.parseInt(limitRaw, 10) : NaN;
  const limit = Number.isFinite(parsedLimit)
    ? Math.max(1, Math.min(SEARCH_SHOW_ALL_LIMIT, parsedLimit))
    : SEARCH_DEFAULT_LIMIT;

  const initialFilters: SearchFilterValues = {
    type,
    category,
    manufacturer,
    onlyMine,
    sort,
  };

  const [categories, initialResult] = await Promise.all([
    listTopCategories(),
    q
      ? search(
          // Result links follow the language of the page being shown.
          { ...user, locale: pageLocale },
          q,
          {
            type: type || undefined,
            category: category || undefined,
            manufacturer: manufacturer || undefined,
            onlyMine,
            sort,
          },
          { limit },
        )
      : Promise.resolve(null),
  ]);

  return (
    <div className="flex flex-col gap-6" data-testid="search-page">
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
      />
      <SearchWorkspace
        locale={pageLocale}
        initialQuery={q}
        initialResult={initialResult}
        initialFilters={initialFilters}
        categories={categories.map((item) => ({
          slug: item.slug,
          name: item.name,
        }))}
      />
    </div>
  );
}
