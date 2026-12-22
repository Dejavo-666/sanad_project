import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { routing } from '@/i18n/routing';
import { AdminSourcesClient } from '@/modules/admin/components/AdminSourcesClient';
import { listPendingDocumentSources } from '@/modules/admin/sources';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type AdminSourcesPageProps = { params: Promise<{ locale: string }> };

export default async function AdminSourcesPage({ params }: AdminSourcesPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const user = await requirePageUser({ locale });
  if (user.role !== 'admin') notFound();
  const [t, initial] = await Promise.all([
    getTranslations('admin'),
    listPendingDocumentSources(),
  ]);
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader title={t('sources.title')} description={t('sources.help')} />
      <AdminSourcesClient initial={initial} />
    </div>
  );
}
