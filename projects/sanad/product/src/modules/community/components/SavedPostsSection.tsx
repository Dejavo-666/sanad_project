import { getTranslations } from 'next-intl/server';
import { Bookmark } from 'lucide-react';
import { EmptyState } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import type { CommunityPostCardView } from '../types';
import { PostCardList } from './PostCard';

export async function SavedPostsSection({
  posts,
  locale,
}: {
  posts: readonly CommunityPostCardView[];
  locale: LocaleCode;
}) {
  const t = await getTranslations('community');
  return (
    <section
      className="mt-8 flex flex-col gap-4"
      data-testid="saved-posts-section"
    >
      <h2 className="text-xl font-semibold text-ink">
        {t('saved.postsTitle')}
      </h2>
      {posts.length > 0 ? (
        <PostCardList posts={posts} locale={locale} />
      ) : (
        <EmptyState
          icon={<Bookmark aria-hidden="true" className="h-6 w-6" />}
          title={t('saved.postsTitle')}
          text={t('saved.postsEmpty')}
        />
      )}
    </section>
  );
}
