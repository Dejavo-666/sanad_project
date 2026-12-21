import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Notice, PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { RulesAcceptButton } from '@/modules/moderation/components/RulesAcceptButton';
import {
  getCommunityPolicy,
  getRulesAcceptance,
} from '@/modules/moderation/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type RulesPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function CommunityRulesPage({ params }: RulesPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const [t, tCommunity, acceptance] = await Promise.all([
    getTranslations('moderation'),
    getTranslations('community'),
    getRulesAcceptance(user.id),
  ]);
  const policy = getCommunityPolicy(pageLocale);

  return (
    <div
      className="mx-auto flex w-full max-w-3xl flex-col gap-6"
      data-testid="community-rules-page"
    >
      <PageHeader
        title={policy.title}
        description={policy.intro}
        backHref="/community"
        backLabel={tCommunity('feed.eyebrow')}
      />
      {acceptance.accepted ? (
        <Notice tone="success" data-testid="rules-accepted">
          {t('rules.accepted')}
        </Notice>
      ) : (
        <RulesAcceptButton />
      )}
      <div className="flex flex-col gap-5">
        {policy.sections.map((section) => (
          <section
            key={section.id}
            className="flex flex-col gap-2 rounded-card border border-line bg-card p-4"
            data-section-id={section.id}
          >
            <h2 className="text-lg font-semibold text-ink" dir="auto">
              {section.heading}
            </h2>
            <ul className="flex list-disc flex-col gap-2 ps-5 text-base text-ink">
              {section.points.map((point, index) => (
                <li key={`${section.id}-${index}`} dir="auto">
                  {point}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
