import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { PlansClient } from '@/modules/plans/components/PlansClient';
import { getPlansPagePayload } from '@/modules/plans/page-data';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type PlansPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function PlansPage({ params }: PlansPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const user = await requirePageUser({ locale });
  const payload = await getPlansPagePayload(user.id);
  return <PlansClient initial={payload} />;
}
