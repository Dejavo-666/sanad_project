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

const KNOWN_MODERATION_REASONS = new Set([
  'dangerous_advice',
  'wrong_technical',
  'abuse',
  'sexual',
  'violence',
  'spam',
  'private_data',
  'off_topic',
  'illegal',
  'professional_only',
  'high_risk',
  'contact_details',
  'link',
  'repeated',
  'banned_words',
  'ai_unavailable',
  'reports',
  'reviewer',
]);

export function PostCard({ post, locale }: PostCardProps) {
  const t = useTranslations('community');
  const tAll = useTranslations();
  const format = useFormatter();
  const cover =
    post.media.find((item) => item.role === 'poster') ??
    post.media.find((item) => item.role === 'after') ??
    post.media.find((item) => item.role === 'before') ??
    post.media[0];
  const statusKey =
    post.authorStatus ?? (post.status !== 'published' ? post.status : null);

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
          {statusKey ? (
            <Badge tone={statusKey === 'published' ? 'success' : 'warning'}>
              {tAll(`moderation.status.${statusKey}` as never)}
            </Badge>
          ) : null}
          {post.verified ? (
            <Badge tone="success">{tAll('moderation.verify.badge')}</Badge>
          ) : null}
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

        {post.status === 'limited' ? (
          <div
            className="rounded-control border border-warning/40 bg-warning-soft p-2 text-xs text-ink"
            data-testid="limited-warning"
          >
            <p className="font-semibold">{tAll('moderation.limitedWarning.title')}</p>
            <p dir="auto">{tAll('moderation.limitedWarning.body')}</p>
          </div>
        ) : null}

        {post.moderation?.reason ? (
          <div
            className="rounded-control border border-line bg-page p-2 text-xs text-ink"
            data-testid="post-card-moderation-reason"
          >
            <p className="font-semibold">
              {tAll(
                post.moderation.status === 'limited'
                  ? 'moderation.author.limitedReasonTitle'
                  : 'moderation.author.reasonTitle',
              )}
              :{' '}
              {tAll(
                `moderation.reasons.${
                  KNOWN_MODERATION_REASONS.has(post.moderation.reason.code)
                    ? post.moderation.reason.code
                    : 'reviewer'
                }` as never,
              )}
            </p>
            {post.moderation.reason.quote ? (
              <blockquote className="mt-1 border-s-2 border-line ps-2" dir="auto">
                {post.moderation.reason.quote}
              </blockquote>
            ) : null}
            {post.moderation.reason.why ? (
              <p className="mt-1 text-muted" dir="auto">
                {post.moderation.reason.why}
              </p>
            ) : null}
            {post.moderation.reason.howToFix ? (
              <p className="mt-1" dir="auto">
                {post.moderation.reason.howToFix}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="flex gap-3">
          {cover ? (
            <div className="hidden h-24 w-24 shrink-0 overflow-hidden rounded-control border border-line sm:block">
              {/* eslint-disable-next-line @next/next/no-img-element -- served from the authenticated /api/uploads route */}
              <img
                src={cover.thumbUrl ?? cover.url}
                alt={post.title}
                width={96}
                height={96}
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
