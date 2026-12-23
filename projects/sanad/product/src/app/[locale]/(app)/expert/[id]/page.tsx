import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { isAppError } from '@/lib/errors';
import { ExpertWorkspace } from '@/modules/expert/components/ExpertWorkspace';
import { latestMessageIsEmergency } from '@/modules/expert/emergency';
import { getConversation, listConversations } from '@/modules/expert/service';
import type { ConversationDetailView } from '@/modules/expert/types';
import { aiStatus } from '@/server/ai';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type ExpertConversationPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function ExpertConversationPage({
  params,
}: ExpertConversationPageProps) {
  const { locale, id } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;

  const user = await requirePageUser({ locale: pageLocale });

  let conversation: ConversationDetailView;
  try {
    conversation = await getConversation(user.id, id);
  } catch (error) {
    if (isAppError(error) && error.code === 'not_found') {
      notFound();
    }
    throw error;
  }

  const [t, conversations] = await Promise.all([
    getTranslations('expert'),
    listConversations(user.id),
  ]);
  const status = aiStatus();

  const pageTitle = conversation.title?.trim() || t('list.untitled');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t('page.eyebrow')}
        title={pageTitle}
        backHref="/expert"
        backLabel={t('page.backToList')}
      />

      <ExpertWorkspace
        key={conversation.id}
        locale={pageLocale}
        aiStatus={status}
        initialConversations={conversations}
        initialConversation={conversation}
        country={user.profile?.country ?? null}
        initialEmergency={latestMessageIsEmergency(conversation)}
      />
    </div>
  );
}
