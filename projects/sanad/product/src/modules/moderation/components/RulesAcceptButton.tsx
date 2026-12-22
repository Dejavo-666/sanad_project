'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { useRouter } from '@/i18n/navigation';
import { readJsonSafe } from '@/modules/community/http-client';

export function RulesAcceptButton() {
  const locale = useLocale();
  const t = useTranslations('moderation');
  const router = useRouter();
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
      router.refresh();
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}
      <div>
        <Button
          type="button"
          variant="action"
          loading={busy}
          onClick={() => void accept()}
          data-testid="rules-page-accept-button"
        >
          {t('rules.accept')}
        </Button>
      </div>
    </div>
  );
}
