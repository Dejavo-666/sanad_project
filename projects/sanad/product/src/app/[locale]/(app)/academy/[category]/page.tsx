import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { routing } from '@/i18n/routing';
import { FieldMap } from '@/modules/academy/components/FieldMap';
import { getFieldMap } from '@/modules/academy/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type FieldMapPageProps = {
  params: Promise<{ locale: string; category: string }>;
};

export default async function AcademyFieldPage({ params }: FieldMapPageProps) {
  const { locale, category } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const user = await requirePageUser({ locale });
  const [t, fieldMap] = await Promise.all([
    getTranslations('academy.fieldMap'),
    getFieldMap(category, user.id),
  ]);

  if (!fieldMap) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t('eyebrow')}
        title={fieldMap.category.name[locale]}
        description={fieldMap.category.description[locale]}
        backHref="/academy"
        backLabel={t('backToAcademy')}
      />

      <FieldMap fieldMap={fieldMap} locale={locale} />
    </div>
  );
}
