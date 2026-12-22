import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Plus } from 'lucide-react';
import { EmptyState, LinkButton, PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { listTopCategories } from '@/modules/categories/service';
import { ActivityList } from '@/modules/community/components/ActivityList';
import { CommunityFeedControls } from '@/modules/community/components/CommunityFeedControls';
import { PostCardList } from '@/modules/community/components/PostCard';
import { NoticesBox } from '@/modules/moderation/components/NoticesBox';
import {
  getActivityCount,
  getFeed,
  listActivity,
  listUserNotices,
  markActivitySeen,
} from '@/modules/community/service';
import type { FeedTab } from '@/modules/community/types';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type CommunityPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

function buildQuery(values: Record<string, string | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value && value.trim()) params.set(key, value.trim());
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}

export default async function CommunityPage({
  params,
  searchParams,
}: CommunityPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const query = await searchParams;

  const requestedTab = first(query.tab);
  const canReview = user.role === 'reviewer' || user.role === 'admin';
  const allowedTabs: FeedTab[] = canReview
    ? ['newest', 'following', 'pending', 'activity']
    : ['newest', 'following', 'activity'];
  const tab: FeedTab = (allowedTabs as string[]).includes(requestedTab)
    ? (requestedTab as FeedTab)
    : 'newest';
  const category = first(query.category);
  const kind = first(query.kind);
  const q = first(query.q);
  const cursor = first(query.cursor);

  const t = await getTranslations('community');
  const tModeration = await getTranslations('moderation');
  const [categories, activityCount, notices] = await Promise.all([
    listTopCategories(),
    getActivityCount(user.id),
    listUserNotices(user.id),
  ]);

  const tabLabels: Array<{ id: FeedTab; label: string }> = [
    { id: 'newest', label: t('feed.tabs.newest') },
    { id: 'following', label: t('feed.tabs.following') },
    ...(canReview
      ? [{ id: 'pending' as const, label: t('feed.tabs.pending') }]
      : []),
    { id: 'activity', label: t('feed.tabs.activity') },
  ];

  let feed: { items: Awaited<ReturnType<typeof getFeed>>['items']; nextCursor: string | null } = {
    items: [],
    nextCursor: null,
  };
  let activityItems: Awaited<ReturnType<typeof listActivity>> = [];
  if (tab === 'activity') {
    activityItems = await listActivity(user.id);
    await markActivitySeen(user.id);
  } else {
    feed = await getFeed(
      user.id,
      {
        tab,
        category: category || undefined,
        kind: (kind || undefined) as never,
        q: q || undefined,
        cursor: cursor || undefined,
      },
      { role: user.role },
    );
  }

  const emptyText =
    q.trim().length > 0
      ? t('feed.emptySearch', { query: q.trim() })
      : tab === 'following'
        ? t('feed.emptyFollowing')
        : tab === 'pending'
          ? t('feed.emptyPending')
          : t('feed.empty');

  return (
    <div className="flex flex-col gap-6" data-testid="community-feed-page">
      <NoticesBox initialNotices={notices} />
      <PageHeader
        eyebrow={t('feed.eyebrow')}
        title={t('feed.title')}
        description={t('feed.description')}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <LinkButton href="/community/new" variant="action">
              <Plus aria-hidden="true" className="h-4 w-4" />
              <span>{t('feed.newPost')}</span>
            </LinkButton>
            <LinkButton
              href="/community/rules"
              variant="secondary"
              data-testid="community-rules-link"
            >
              {tModeration('rules.linkLabel')}
            </LinkButton>
            {canReview ? (
              <LinkButton
                href="/moderation"
                variant="secondary"
                data-testid="moderation-queue-link"
              >
                {tModeration('queue.openQueue')}
              </LinkButton>
            ) : null}
          </div>
        }
      />

      <nav aria-label={t('feed.title')} className="overflow-x-auto border-b border-line">
        <ul className="flex gap-1">
          {tabLabels.map((entry) => {
            const active = entry.id === tab;
            const href = `/community${buildQuery({
              tab: entry.id === 'newest' ? undefined : entry.id,
              category,
              kind,
              q,
            })}`;
            return (
              <li key={entry.id}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  data-testid={`feed-tab-${entry.id}`}
                  className={
                    active
                      ? 'inline-flex min-h-11 items-center gap-2 border-b-2 border-primary px-4 py-2 text-sm font-medium text-primary'
                      : 'inline-flex min-h-11 items-center gap-2 border-b-2 border-transparent px-4 py-2 text-sm font-medium text-muted hover:text-ink'
                  }
                >
                  <span>{entry.label}</span>
                  {entry.id === 'activity' && activityCount > 0 ? (
                    <span
                      className="rounded-full bg-action px-1.5 py-0.5 text-xs font-semibold text-on-solid"
                      data-testid="activity-tab-badge"
                    >
                      {t('activity.badge', { count: activityCount })}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {tab !== 'activity' ? (
        <CommunityFeedControls
          tab={tab}
          initialQuery={q}
          initialCategory={category}
          initialKind={kind}
          categories={categories}
          locale={pageLocale}
        />
      ) : null}

      {tab === 'activity' ? (
        <ActivityList items={activityItems} />
      ) : feed.items.length > 0 ? (
        <>
          <PostCardList posts={feed.items} locale={pageLocale} />
          {feed.nextCursor ? (
            <div className="flex justify-center">
              <LinkButton
                href={`/community${buildQuery({
                  tab: tab === 'newest' ? undefined : tab,
                  category,
                  kind,
                  q,
                  cursor: feed.nextCursor,
                })}`}
                variant="secondary"
              >
                {t('feed.loadMore')}
              </LinkButton>
            </div>
          ) : null}
        </>
      ) : (
        <EmptyState
          icon={<Plus aria-hidden="true" className="h-6 w-6" />}
          title={t('feed.title')}
          text={emptyText}
        />
      )}
    </div>
  );
}
