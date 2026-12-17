import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/shell/AppShell';
import { NAV_ITEMS } from '@/config/nav';
import { routing } from '@/i18n/routing';
import { getEnv } from '@/lib/env';
import { DesignShowcase } from './design-showcase';

export const dynamic = 'force-dynamic';

type DesignPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function DesignPage({ params }: DesignPageProps) {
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

  return (
    <AppShell items={NAV_ITEMS} activeKey="projects">
      <DesignShowcase />
    </AppShell>
  );
}
