import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { ForgotPasswordForm } from '@/modules/accounts/components/ForgotPasswordForm';
import { isEmailOn } from '@/server/email/drivers';

export const dynamic = 'force-dynamic';

type ForgotPasswordPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ForgotPasswordPage({
  params,
}: ForgotPasswordPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  return <ForgotPasswordForm emailOn={isEmailOn()} />;
}
