import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { SignInForm } from '@/modules/accounts/components/SignInForm';
import { getSessionUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type SignInPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SignInPage({ params }: SignInPageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const user = await getSessionUser();
  if (user) {
    redirect(
      `/${user.locale}/${user.profile.onboardedAt ? 'home' : 'onboarding'}`,
    );
  }

  return <SignInForm />;
}
