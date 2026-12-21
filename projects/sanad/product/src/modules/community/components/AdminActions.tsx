'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { useRouter } from '@/i18n/navigation';
import { readJsonSafe } from '../http-client';
import type { ModerationOutcome } from '../types';

export type AdminActionsProps = {
  postId: string;
  status: string;
  canModerate: boolean;
};

export function AdminActions({ postId, status, canModerate }: AdminActionsProps) {
  const locale = useLocale();
  const t = useTranslations('community');
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!canModerate) return null;

  const moderate = async (outcome: ModerationOutcome) => {
    setBusy(outcome);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(
        `/api/community/posts/${encodeURIComponent(postId)}/publish`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-locale': locale },
          body: JSON.stringify({ status: outcome }),
        },
      );
      if (!response.ok) {
        const payload = await readJsonSafe<{ error?: { message?: string } }>(
          response,
        );
        setError(payload?.error?.message ?? t('errors.generic'));
        return;
      }
      setMessage(t(`admin.${outcome}`));
      router.refresh();
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(null);
    }
  };

  return (
    <section
      className="flex flex-col gap-3 rounded-card border border-warning/40 bg-warning-soft p-4 text-start"
      data-testid="admin-actions"
    >
      <h2 className="text-base font-semibold text-ink">{t('admin.title')}</h2>
      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}
      {message ? (
        <Notice tone="success" live>
          {message}
        </Notice>
      ) : null}
      {status === 'pending' ? (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="action"
            loading={busy === 'published'}
            onClick={() => void moderate('published')}
            data-testid="admin-publish-button"
          >
            {t('admin.publish')}
          </Button>
          <Button
            type="button"
            variant="secondary"
            loading={busy === 'rejected'}
            onClick={() => void moderate('rejected')}
            data-testid="admin-reject-button"
          >
            {t('admin.reject')}
          </Button>
          <Button
            type="button"
            variant="danger"
            loading={busy === 'removed'}
            onClick={() => void moderate('removed')}
            data-testid="admin-remove-button"
          >
            {t('admin.remove')}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
