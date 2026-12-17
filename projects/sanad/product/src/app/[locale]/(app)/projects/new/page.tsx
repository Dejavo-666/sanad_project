import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { listTopCategories } from '@/modules/categories/service';
import { NewProjectForm } from '@/modules/projects/components/NewProjectForm';
import { aiStatus } from '@/server/ai';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type NewProjectPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

export default async function NewProjectPage({
  params,
  searchParams,
}: NewProjectPageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;

  await requirePageUser({ locale: pageLocale });
  const query = await searchParams;
  const t = await getTranslations('projects');

  const [categories, status] = await Promise.all([
    listTopCategories(),
    Promise.resolve(aiStatus()),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <PageHeader
        eyebrow={t('new.eyebrow')}
        title={t('new.title')}
        description={t('new.description')}
        backHref="/projects"
        backLabel={t('new.backToProjects')}
      />

      <NewProjectForm
        categories={categories}
        aiAvailable={status.available}
        initialText={firstParam(query.text) ?? ''}
        initialCategory={firstParam(query.category) ?? ''}
        focusPhoto={firstParam(query.photo) === '1'}
        locale={pageLocale}
      />
    </div>
  );
}
