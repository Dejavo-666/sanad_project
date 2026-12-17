import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { CategoryCard } from '@/modules/categories/components/CategoryCard';
import { listTopCategories } from '@/modules/categories/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type ExplorePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ExplorePage({ params }: ExplorePageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;

  await requirePageUser({ locale: pageLocale });
  const t = await getTranslations('explore');
  const categories = await listTopCategories();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
      />

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <li key={category.slug} className="min-w-0">
            <CategoryCard category={category} locale={pageLocale} />
          </li>
        ))}
      </ul>
    </div>
  );
}
