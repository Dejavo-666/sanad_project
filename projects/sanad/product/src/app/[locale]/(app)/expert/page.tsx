import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { ExpertWorkspace } from '@/modules/expert/components/ExpertWorkspace';
import { listConversations } from '@/modules/expert/service';
import { aiStatus } from '@/server/ai';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type ExpertPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ExpertPage({ params }: ExpertPageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;

  const user = await requirePageUser({ locale: pageLocale });
  const [t, conversations] = await Promise.all([
    getTranslations('expert'),
    listConversations(user.id),
  ]);
  const status = aiStatus();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t('page.eyebrow')}
        title={t('page.title')}
        description={t('page.description')}
      />

      <ExpertWorkspace
        key="new"
        locale={pageLocale}
        aiStatus={status}
        initialConversations={conversations}
        initialConversation={null}
      />
    </div>
  );
}
