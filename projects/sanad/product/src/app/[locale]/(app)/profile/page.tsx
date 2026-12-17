import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { ProfileView } from '@/modules/accounts/components/ProfileView';
import { getProfileView, getTopCategories } from '@/modules/accounts/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type ProfilePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const user = await requirePageUser({ locale });
  const [initialProfile, categories] = await Promise.all([
    getProfileView(user.id),
    getTopCategories(),
  ]);

  return (
    <ProfileView initialProfile={initialProfile} categories={categories} />
  );
}
