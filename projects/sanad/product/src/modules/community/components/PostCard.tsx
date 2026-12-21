'use client';

import { MessageSquare, Heart } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { Badge, Card, CardContent, RichText } from '@/components/ui';
import { Link } from '@/i18n/navigation';
import type { CommunityPostCardView } from '../types';

export type PostCardProps = {
  post: CommunityPostCardView;
  locale: 'en' | 'ar';
};

export function PostCard({ post, locale }: PostCardProps) {
  const t = useTranslations('community');
  const format = useFormatter();
  const cover =
    post.media.find((item) => item.role === 'poster') ??
    post.media.find((item) => item.role === 'after') ??
    post.media.find((item) => item.role === 'before') ??
    post.media[0];
  const visibleStatus =
    post.status !== 'published' ? t(`status.${post.status}` as never) : null;

  return (
    <Card
      as="article"
      padding="md"
      lang={locale}
      data-testid={`feed-post-${post.id}`}
      data-post-id={post.id}
    >
      <CardContent className="mt-0 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">{t(`kinds.${post.kind}`)}</Badge>
          {visibleStatus ? <Badge tone="warning">{visibleStatus}</Badge> : null}
          <span className="text-xs text-muted">
            {post.publishedAt ? (
              <time dateTime={post.publishedAt}>
                {format.dateTime(new Date(post.publishedAt), 'short')}
              </time>
            ) : (
              <time dateTime={post.createdAt}>
                {format.dateTime(new Date(post.createdAt), 'short')}
              </time>
            )}
          </span>
        </div>

        <div className="flex gap-3">
          {cover ? (
            <div className="hidden h-24 w-24 shrink-0 overflow-hidden rounded-control border border-line sm:block">
              {/* eslint-disable-next-line @next/next/no-img-element -- served from the authenticated /api/uploads route */}
              <img
                src={cover.thumbUrl ?? cover.url}
                alt={post.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          ) : null}
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold text-ink" dir="auto">
              <Link
                href={`/community/${post.id}`}
                className="break-words hover:text-primary"
              >
                {post.title}
              </Link>
            </h2>
            {post.snippet && post.snippet !== post.title ? (
              <div className="mt-1 line-clamp-2 text-sm text-muted" dir="auto">
                <RichText text={post.snippet} className="text-sm text-muted" />
              </div>
            ) : null}
            <p className="mt-2 text-xs text-muted" dir="auto">
              {t('feed.byline', {
                name: post.author.displayName || post.author.handle,
              })}{' '}
              <Link
                href={`/u/${post.author.handle}`}
                className="font-medium text-primary hover:underline"
              >
                @{post.author.handle}
              </Link>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Heart aria-hidden="true" className="h-3.5 w-3.5" />
            {t('post.likes', { count: post.likeCount })}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageSquare aria-hidden="true" className="h-3.5 w-3.5" />
            {t('feed.comments', { count: post.commentCount })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export function PostCardList({
  posts,
  locale,
}: {
  posts: readonly CommunityPostCardView[];
  locale: 'en' | 'ar';
}) {
  return (
    <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="community-post-list">
      {posts.map((post) => (
        <li key={post.id} className="min-w-0">
          <PostCard post={post} locale={locale} />
        </li>
      ))}
    </ul>
  );
}
