'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { readJsonSafe } from '@/modules/community/http-client';
import { formatModerationDate } from '../format';
import type { ModerationNoticeView } from '@/modules/moderation/types';

export function NoticesBox({
  initialNotices,
}: {
  initialNotices: readonly ModerationNoticeView[];
}) {
  const locale = useLocale();
  const t = useTranslations('moderation');
  const [notices, setNotices] = useState([...initialNotices]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (notices.length === 0) return null;

  const dismiss = async (id: string) => {
    setBusy(id);
    setError(null);
    try {
      const response = await fetch(
        `/api/moderation/notices/${encodeURIComponent(id)}/seen`,
        {
          method: 'POST',
          headers: { 'x-locale': locale },
        },
      );
      if (!response.ok) {
        const payload = await readJsonSafe<{ error?: { message?: string } }>(
          response,
        );
        setError(payload?.error?.message ?? t('errors.generic'));
        return;
      }
      setNotices((current) => current.filter((notice) => notice.id !== id));
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(null);
    }
  };

  const formatUntil = (until: string | null): string =>
    formatModerationDate(locale, until);

  return (
    <section
      className="flex flex-col gap-3 rounded-card border border-warning/40 bg-warning-soft p-4 text-start"
      data-testid="moderation-notices"
    >
      <h2 className="text-base font-semibold text-ink">{t('notices.title')}</h2>
      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}
      <ul className="flex flex-col gap-3">
        {notices.map((notice) => (
          <li
            key={notice.id}
            className="flex flex-wrap items-start justify-between gap-3 rounded-control border border-line bg-card p-3"
            data-testid={`moderation-notice-${notice.id}`}
          >
            <p className="max-w-[60ch] text-sm text-ink" dir="auto">
              {notice.kind === 'warning'
                ? t('notices.warning', { reason: notice.reason })
                : notice.kind === 'suspension'
                  ? t('notices.suspension', {
                      until: formatUntil(notice.until),
                      reason: notice.reason,
                    })
                  : t('notices.decision', {
                      title: notice.target ?? '',
                      reason: notice.reason,
                    })}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="md"
              loading={busy === notice.id}
              onClick={() => void dismiss(notice.id)}
              data-testid={`moderation-notice-dismiss-${notice.id}`}
            >
              {t('notices.dismiss')}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
