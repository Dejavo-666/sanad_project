import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { routing } from '@/i18n/routing';
import { AdminDomainsClient } from '@/modules/admin/components/AdminDomainsClient';
import { listManufacturerDomains } from '@/modules/admin/domains';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type AdminDomainsPageProps = { params: Promise<{ locale: string }> };

export default async function AdminDomainsPage({ params }: AdminDomainsPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const user = await requirePageUser({ locale });
  if (user.role !== 'admin') notFound();
  const [t, initial] = await Promise.all([
    getTranslations('admin'),
    listManufacturerDomains(),
  ]);
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader title={t('domains.title')} description={t('domains.help')} />
      <AdminDomainsClient initial={initial} />
    </div>
  );
}
