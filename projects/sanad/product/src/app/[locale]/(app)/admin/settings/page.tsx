import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { routing } from '@/i18n/routing';
import { AdminSettingsClient } from '@/modules/admin/components/AdminSettingsClient';
import {
  getDefaultArabicFont,
  isAutoPublishLowEnabled,
} from '@/modules/settings/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type AdminSettingsPageProps = { params: Promise<{ locale: string }> };

export default async function AdminSettingsPage({ params }: AdminSettingsPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const user = await requirePageUser({ locale });
  if (user.role !== 'admin') notFound();
  const [t, font, autoPublish] = await Promise.all([
    getTranslations('admin'),
    getDefaultArabicFont(),
    isAutoPublishLowEnabled(),
  ]);
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader title={t('settings.title')} description={t('settings.description')} />
      <AdminSettingsClient initialFont={font} initialAutoPublish={autoPublish} />
    </div>
  );
}
