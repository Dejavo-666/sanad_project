import { hasLocale } from 'next-intl';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Badge, DocumentTitle, Notice } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { isAppError } from '@/lib/errors';
import { AdminActions } from '@/modules/community/components/AdminActions';
import { CommentSection } from '@/modules/community/components/CommentSection';
import { PostActions } from '@/modules/community/components/PostActions';
import { PostContent } from '@/modules/community/components/PostContent';
import { AuthorModerationPanel } from '@/modules/moderation/components/AuthorModerationPanel';
import { VerifyPostPanel } from '@/modules/moderation/components/VerifyPostPanel';
import { getPostDetail } from '@/modules/community/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type PostPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function CommunityPostPage({ params }: PostPageProps) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });

  let post;
  try {
    post = await getPostDetail(user.id, id, { role: user.role });
  } catch (error) {
    if (isAppError(error) && error.code === 'not_found') notFound();
    throw error;
  }

  const [t, tModeration] = await Promise.all([
    getTranslations('community'),
    getTranslations('moderation'),
  ]);
  const format = await getFormatter();
  const statusKey = post.moderation?.status ?? post.status;

  return (
    <div className="flex flex-col gap-6" data-testid="community-post-page">
      <Link
        href="/community"
        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-control px-2 text-sm font-medium text-primary hover:bg-primary-soft"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
        <span>{t('feed.eyebrow')}</span>
      </Link>

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link
          href={`/u/${post.author.handle}`}
          className="font-medium text-ink hover:text-primary"
          dir="auto"
        >
          {post.author.displayName || post.author.handle}
        </Link>
        <span dir="ltr">@{post.author.handle}</span>
        <Badge tone="primary">{t(`kinds.${post.kind}`)}</Badge>
        {post.moderation || post.status !== 'published' ? (
          <Badge tone={statusKey === 'published' ? 'success' : 'warning'}>
            {tModeration(`status.${statusKey}` as never)}
          </Badge>
        ) : null}
        <span>
          {format.dateTime(
            new Date(post.publishedAt ?? post.createdAt),
            'short',
          )}
        </span>
      </div>

      {post.status === 'limited' ? (
        <Notice
          tone="warning"
          title={tModeration('limitedWarning.title')}
          data-testid="limited-warning-banner"
        >
          {tModeration('limitedWarning.body')}
        </Notice>
      ) : null}

      {post.isOwner && post.moderation ? (
        <AuthorModerationPanel
          postId={post.id}
          kind={post.kind}
          moderation={post.moderation}
          initialTitle={post.title}
          initialBody={post.body}
          initialVideoDescription={post.videoDescription}
          initialShare={post.share}
        />
      ) : null}

      <AdminActions
        postId={post.id}
        status={post.status}
        canModerate={post.canModerate}
      />

      {post.canVerify ? (
        <VerifyPostPanel postId={post.id} verified={Boolean(post.verified)} />
      ) : null}

      <DocumentTitle parts={[post.title]} />
      <PostContent
        title={post.title}
        snapshot={post.share}
        sections={post.sections}
        media={post.media}
        videoDescription={post.videoDescription}
        body={post.body}
        verified={Boolean(post.verified)}
      />

      {post.timeline.length > 0 &&
      (post.kind === 'project' || post.kind === 'progress') ? (
        <section
          className="flex flex-col gap-3 rounded-card border border-line bg-card p-4"
          data-testid="community-timeline"
        >
          <h2 className="text-xl font-semibold text-ink">
            {t('post.timelineTitle')}
          </h2>
          <ol className="flex flex-col gap-2">
            {post.timeline.map((entry, index) => (
              <li
                key={entry.id}
                className="rounded-control border border-line bg-page p-3"
                data-testid={`timeline-entry-${index}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {index === 0 ? (
                    <Badge tone="success">{t('post.timelineStart')}</Badge>
                  ) : null}
                  <Link
                    href={`/community/${entry.id}`}
                    className="font-medium text-ink hover:text-primary"
                    dir="auto"
                  >
                    {entry.title}
                  </Link>
                  {entry.outcome ? (
                    <span className="text-xs text-muted">
                      {t(`post.outcome.${entry.outcome}`)}
                    </span>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <PostActions post={post} />

      <CommentSection postId={post.id} initialComments={post.comments} />
    </div>
  );
}
