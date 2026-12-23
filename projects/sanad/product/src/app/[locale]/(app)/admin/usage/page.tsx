import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { routing } from '@/i18n/routing';
import { UsageCharts } from '@/modules/admin/components/UsageCharts';
import { getAiUsageReport } from '@/modules/admin/usage';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type AdminUsagePageProps = { params: Promise<{ locale: string }> };

export default async function AdminUsagePage({ params }: AdminUsagePageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const user = await requirePageUser({ locale });
  if (user.role !== 'admin') notFound();
  const [t, report] = await Promise.all([
    getTranslations('admin'),
    getAiUsageReport(),
  ]);
  const translate = t as unknown as (
    key: string,
    values?: Record<string, string | number>,
  ) => string;
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6" data-testid="admin-usage-page">
      <PageHeader eyebrow={t('usage.period')} title={t('usage.title')} description={t('usage.dayNote')} />
      <UsageCharts report={report} t={translate} />
    </div>
  );
}
