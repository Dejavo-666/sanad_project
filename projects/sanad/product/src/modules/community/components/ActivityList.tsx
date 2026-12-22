'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { Card, CardContent, EmptyState } from '@/components/ui';
import { Link } from '@/i18n/navigation';
import type { ActivityItem } from '../types';

export function ActivityList({ items }: { items: readonly ActivityItem[] }) {
  const t = useTranslations('community');
  const format = useFormatter();

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<span aria-hidden="true">•</span>}
        title={t('activity.title')}
        text={t('activity.empty')}
      />
    );
  }

  const messageFor = (item: ActivityItem) => {
    if (item.type === 'follow') {
      return t('activity.newFollower', {
        name: item.actor.displayName || item.actor.handle,
      });
    }
    if (item.type === 'reply') {
      return t('activity.newReply', {
        name: item.actor.displayName || item.actor.handle,
        title: item.postTitle ?? '',
      });
    }
    return t('activity.newComment', {
      name: item.actor.displayName || item.actor.handle,
      title: item.postTitle ?? '',
    });
  };

  return (
    <ul className="flex flex-col gap-2" data-testid="activity-list">
      {items.map((item) => (
        <li key={item.id} data-testid="activity-item">
          <Card padding="md">
            <CardContent className="mt-0 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-ink" dir="auto">
                {messageFor(item)}
              </p>
              <div className="flex items-center gap-3 text-xs text-muted">
                <time dateTime={item.createdAt}>
                  {format.dateTime(new Date(item.createdAt), 'short')}
                </time>
                {item.postId ? (
                  <Link
                    href={`/community/${item.postId}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {t('home.seeAll')}
                  </Link>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
