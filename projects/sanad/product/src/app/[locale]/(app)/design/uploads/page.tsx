import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { getEnv } from '@/lib/env';
import { listUserUploads } from '@/modules/uploads/service';
import { requirePageUser } from '@/server/auth';
import { UploadsShowcase } from './uploads-showcase';

export const dynamic = 'force-dynamic';

type UploadsShowcasePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function UploadsShowcasePage({
  params,
}: UploadsShowcasePageProps) {
  const isAvailable =
    process.env.NODE_ENV !== 'production' || getEnv().ALLOW_TEST_AI;

  if (!isAvailable) {
    notFound();
  }

  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const user = await requirePageUser({ locale });
  const initialUploads = await listUserUploads(user.id);

  return <UploadsShowcase initialUploads={initialUploads} />;
}
