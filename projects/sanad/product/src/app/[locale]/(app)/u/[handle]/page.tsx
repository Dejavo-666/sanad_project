import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Award } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  EmptyState,
  PageHeader,
  Section,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { PostCardList } from '@/modules/community/components/PostCard';
import { ProfileActions } from '@/modules/community/components/ProfileActions';
import {
  getProfileByHandle,
  listProfilePosts,
} from '@/modules/community/service';
import { getPublicSkills } from '@/modules/skills/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type ProfilePageProps = {
  params: Promise<{ locale: string; handle: string }>;
};

export default async function PublicProfilePage({ params }: ProfilePageProps) {
  const { locale, handle } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const result = await getProfileByHandle(user.id, handle);
  if (!result) notFound();
  const t = await getTranslations('community');
  const skillsT = await getTranslations('skills');

  if (!result.relation.visible) {
    return (
      <div className="flex flex-col gap-6" data-testid="profile-hidden">
        <PageHeader title={t('profile.hidden')} backHref="/community" backLabel={t('feed.eyebrow')} />
      </div>
    );
  }

  const [posts, skills] = await Promise.all([
    listProfilePosts(user.id, result.userId),
    getPublicSkills(result.userId),
  ]);
  const { profile } = result;

  return (
    <div className="flex flex-col gap-8" data-testid="community-profile-page">
      <PageHeader
        title={profile.displayName || profile.handle}
        description={profile.bio ?? undefined}
        backHref="/community"
        backLabel={t('feed.eyebrow')}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Badge tone="primary">{t('profile.handle', { handle: profile.handle })}</Badge>
        <span className="text-sm text-muted">
          {t('profile.followers', { count: profile.followersCount })}
        </span>
      </div>

      <ProfileActions
        handle={profile.handle}
        profile={profile}
        relation={result.relation}
      />

      <Section id="profile-posts" title={t('profile.portfolioTitle')}>
        {posts.length > 0 ? (
          <PostCardList posts={posts} locale={pageLocale} />
        ) : (
          <EmptyState
            icon={<Award aria-hidden="true" className="h-6 w-6" />}
            title={t('profile.portfolioTitle')}
            text={t('profile.noPosts')}
          />
        )}
      </Section>

      <Section id="profile-skills" title={t('profile.skillsTitle')}>
        {skills.categories.length > 0 ? (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2" data-testid="profile-skills">
            {skills.categories.map((category) => (
              <li key={category.slug}>
                <Card padding="md">
                  <CardContent className="mt-0 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-ink" dir="auto">
                      {category.name[pageLocale]}
                    </span>
                    <Badge tone="success">
                      {skillsT(`levels.${category.level}`)}
                    </Badge>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">{t('profile.noSkills')}</p>
        )}
      </Section>
    </div>
  );
}
