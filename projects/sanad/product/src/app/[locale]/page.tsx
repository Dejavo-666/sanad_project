import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { getSessionUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type RootLocalePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function RootLocalePage({ params }: RootLocalePageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const user = await getSessionUser();
  if (!user) {
    redirect(`/${locale}/sign-in`);
  }

  if (user.profile.onboardedAt === null) {
    redirect(`/${user.locale}/onboarding`);
  }

  redirect(`/${user.locale}/home`);
}
