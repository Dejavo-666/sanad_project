import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { routing } from '@/i18n/routing';
import { AdminRegionalClient } from '@/modules/regions/components/AdminRegionalClient';
import { listPendingRegional } from '@/modules/regions/service';
import { requireRole } from '@/server/auth';

export const dynamic = 'force-dynamic';

type AdminRegionalPageProps = {
  params: Promise<{ locale: string }>;
};

async function requireAdminOrNotFound(): Promise<void> {
  try {
    await requireRole('admin');
  } catch {
    notFound();
  }
}

export default async function AdminRegionalPage({
  params,
}: AdminRegionalPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  await requireAdminOrNotFound();
  const t = await getTranslations('regions');
  const pending = await listPendingRegional();
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        eyebrow={t('admin.eyebrow')}
        title={t('admin.title')}
        description={t('admin.description')}
      />
      <AdminRegionalClient
        initialSuppliers={pending.suppliers}
        initialPriceNotes={pending.priceNotes}
      />
    </div>
  );
}
