'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Field, Textarea } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';

export type WithdrawFormProps = {
  submissionId: string;
  locale: LocaleCode;
};

export function WithdrawForm({ submissionId, locale }: WithdrawFormProps) {
  const t = useTranslations('skills.review');
  const router = useRouter();
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const withdraw = async () => {
    setError(null);
    if (reason.trim().length === 0) {
      setError(t('withdrawHint'));
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(
        `/api/admin/reviews/${encodeURIComponent(submissionId)}/withdraw`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ reason: reason.trim() }),
        },
      );
      if (!response.ok) {
        let message = t('withdrawError');
        try {
          const payload = (await response.json()) as {
            error?: { message?: string };
          };
          if (payload.error?.message) message = payload.error.message;
        } catch {
          // wf-ok: keep the localized fallback when the error body is not JSON.
        }
        setError(message);
        setSaving(false);
        return;
      }
      setSaving(false);
      router.refresh();
    } catch {
      setError(t('withdrawError'));
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-3" data-testid="withdraw-form">
      <p className="text-sm font-semibold text-ink">{t('withdrawTitle')}</p>
      <p className="text-sm text-muted">{t('withdrawHint')}</p>
      <Field id="withdraw-reason" label={t('withdrawReasonLabel')} required>
        <Textarea
          id="withdraw-reason"
          data-testid="withdraw-reason-input"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          dir="auto"
          maxLength={4000}
        />
      </Field>
      {error ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
      <div>
        <Button
          variant="danger"
          disabled={saving}
          loading={saving}
          data-testid="withdraw-approval-button"
          onClick={() => {
            void withdraw();
          }}
        >
          {t('withdrawButton')}
        </Button>
      </div>
    </div>
  );
}
