'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { useRouter } from '@/i18n/navigation';
import type { LessonEditorLocale } from '../types';

export type RestoreVersionButtonProps = {
  slug: string;
  version: number;
  locale: LessonEditorLocale;
};

export function RestoreVersionButton({
  slug,
  version,
  locale,
}: RestoreVersionButtonProps) {
  const t = useTranslations('lessonEditor');
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const restore = async () => {
    setRestoring(true);
    setMessage(null);
    setFailed(false);
    try {
      const response = await fetch(
        `/api/admin/lessons/${encodeURIComponent(slug)}/restore`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ version }),
        },
      );
      if (!response.ok) {
        setFailed(true);
        setMessage(t('history.restoreFailed'));
        return;
      }
      const payload = (await response.json()) as { version?: number };
      setConfirming(false);
      setMessage(t('history.restored', { version: payload.version ?? version }));
      router.refresh();
    } catch {
      setFailed(true);
      setMessage(t('history.restoreFailed'));
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {confirming ? (
        <div className="rounded-control border border-warning/40 bg-warning-soft/50 p-3">
          <p className="text-sm font-semibold text-ink">
            {t('history.restoreConfirm', { version })}
          </p>
          <p className="mt-1 text-sm text-muted">
            {t('history.restoreConfirmText', { version })}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="action"
              loading={restoring}
              onClick={() => void restore()}
            >
              <RotateCcw className="h-4 w-4" />
              <span>
                {restoring
                  ? t('history.restoring')
                  : t('history.restoreConfirmButton')}
              </span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={restoring}
              onClick={() => setConfirming(false)}
            >
              {t('history.restoreCancel')}
            </Button>
          </div>
        </div>
      ) : (
        <Button type="button" variant="secondary" onClick={() => setConfirming(true)}>
          <RotateCcw className="h-4 w-4" />
          <span>{t('history.restore')}</span>
        </Button>
      )}
      {message ? (
        <Notice tone={failed ? 'danger' : 'success'} live>
          {message}
        </Notice>
      ) : null}
    </div>
  );
}
