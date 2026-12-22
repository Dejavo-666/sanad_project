import { getTranslations } from 'next-intl/server';
import { LinkButton, Section } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { PostCardList } from '@/modules/community/components/PostCard';
import { listHomePosts } from '@/modules/community/service';

export type CommunitySlotProps = {
  userId: string;
  locale: LocaleCode;
};

export async function CommunitySlot({ userId, locale }: CommunitySlotProps) {
  const [t, posts] = await Promise.all([
    getTranslations('community'),
    listHomePosts(userId, 3),
  ]);
  if (posts.length === 0) {
    return null;
  }

  return (
    <div data-testid="community-slot">
      <Section
        id="home-community"
        title={t('home.title')}
        action={
          <LinkButton href="/community" variant="secondary">
            <span>{t('home.seeAll')}</span>
          </LinkButton>
        }
      >
        <PostCardList posts={posts} locale={locale} />
      </Section>
    </div>
  );
}
