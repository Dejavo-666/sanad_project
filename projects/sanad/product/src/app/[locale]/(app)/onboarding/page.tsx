import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { OnboardingWizard } from '@/modules/accounts/components/OnboardingWizard';
import { getProfileView, getTopCategories } from '@/modules/accounts/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type OnboardingPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function OnboardingPage({ params }: OnboardingPageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const user = await requirePageUser({ allowUnonboarded: true, locale });
  if (user.profile.onboardedAt !== null) {
    redirect(`/${locale}/home`);
  }

  const [initialProfile, categories] = await Promise.all([
    getProfileView(user.id),
    getTopCategories(),
  ]);

  return (
    <OnboardingWizard
      initialProfile={initialProfile}
      categories={categories}
    />
  );
}
