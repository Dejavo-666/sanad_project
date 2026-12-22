'use client';

import { useTranslations } from 'next-intl';
import { Notice } from '@/components/ui';
import type {
  CommunityMediaView,
  PostSection,
  ShareSnapshot,
} from '../types';
import { PostContent } from './PostContent';

export function SharePreview({
  title,
  snapshot,
  sections,
  media,
  videoDescription,
  error,
}: {
  title: string;
  snapshot: ShareSnapshot | null;
  sections: readonly PostSection[];
  media: readonly CommunityMediaView[];
  videoDescription?: string | null;
  error?: string | null;
}) {
  const t = useTranslations('community');
  return (
    <section className="flex flex-col gap-3 rounded-card border border-line bg-card p-4">
      <h2 className="text-lg font-semibold text-ink">
        {t('share.previewTitle')}
      </h2>
      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}
      {snapshot ? (
        <PostContent
          title={title}
          snapshot={snapshot}
          sections={sections}
          media={media}
          videoDescription={videoDescription}
        />
      ) : (
        <p className="text-sm text-muted">{t('share.previewEmpty')}</p>
      )}
    </section>
  );
}
