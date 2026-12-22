'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { Link } from '@/i18n/navigation';
import { readJsonSafe } from '@/modules/community/http-client';

export function RulesPrompt({
  onAccepted,
  onCancel,
}: {
  onAccepted: () => void;
  onCancel?: () => void;
}) {
  const locale = useLocale();
  const t = useTranslations('moderation');
  const tUi = useTranslations('ui');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const accept = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/community/rules/accept', {
        method: 'POST',
        headers: { 'x-locale': locale },
      });
      if (!response.ok) {
        const payload = await readJsonSafe<{ error?: { message?: string } }>(
          response,
        );
        setError(payload?.error?.message ?? t('errors.generic'));
        return;
      }
      onAccepted();
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      className="flex flex-col gap-3 rounded-card border border-primary/30 bg-primary-soft p-4 text-start"
      data-testid="rules-prompt"
    >
      <div>
        <h2 className="text-base font-semibold text-ink">{t('rules.promptTitle')}</h2>
        <p className="mt-1 text-sm text-muted">{t('rules.promptBody')}</p>
      </div>
      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="action"
          loading={busy}
          onClick={() => void accept()}
          data-testid="rules-accept-button"
        >
          {t('rules.accept')}
        </Button>
        <Link
          href="/community/rules"
          className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline"
          data-testid="rules-read-link"
        >
          {t('rules.readFull')}
        </Link>
        {onCancel ? (
          <Button type="button" variant="secondary" onClick={onCancel}>
            {tUi('actions.cancel')}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
