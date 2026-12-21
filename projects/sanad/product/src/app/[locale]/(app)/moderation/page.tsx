import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { ModerationQueueClient } from '@/modules/moderation/components/ModerationQueueClient';
import { listModerationCases } from '@/modules/moderation/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type ModerationPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ModerationPage({ params }: ModerationPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  if (user.role !== 'reviewer' && user.role !== 'admin') {
    notFound();
  }
  const [t, tCommunity] = await Promise.all([
    getTranslations('moderation'),
    getTranslations('community'),
  ]);
  const initial = await listModerationCases(
    { id: user.id, role: user.role, locale: pageLocale },
    {},
    {},
  );
  return (
    <div className="flex flex-col gap-6" data-testid="moderation-page">
      <PageHeader
        title={t('queue.title')}
        description={t('queue.description')}
        backHref="/community"
        backLabel={tCommunity('feed.eyebrow')}
      />
      <ModerationQueueClient initial={initial} viewerRole={user.role} />
    </div>
  );
}
