'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Checkbox, Notice } from '@/components/ui';
import { useRouter } from '@/i18n/navigation';
import { readJsonSafe } from '@/modules/community/http-client';

type AiError = { error?: { message?: string; details?: { detail?: string } } };

const CHECKS = [
  'causeFitsSymptoms',
  'stepsSafeComplete',
  'partsFit',
  'valuesSourced',
] as const;

export function VerifyPostPanel({
  postId,
  verified,
}: {
  postId: string;
  verified: boolean;
}) {
  const locale = useLocale();
  const t = useTranslations('moderation');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mapError = (payload: AiError | null): string => {
    const detail = payload?.error?.details?.detail;
    if (detail === 'verify_checks') return t('errors.verifyChecks');
    if (detail === 'verify_not_allowed') return t('errors.verifyNotAllowed');
    if (detail === 'own_content') return t('errors.ownContent');
    if (detail === 'already_decided') return t('errors.alreadyDecided');
    return payload?.error?.message ?? t('errors.generic');
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/moderation/posts/${encodeURIComponent(postId)}/verify`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-locale': locale },
          body: JSON.stringify({
            checks: {
              causeFitsSymptoms: Boolean(checks.causeFitsSymptoms),
              stepsSafeComplete: Boolean(checks.stepsSafeComplete),
              partsFit: Boolean(checks.partsFit),
              valuesSourced: Boolean(checks.valuesSourced),
            },
          }),
        },
      );
      const payload = await readJsonSafe<AiError>(response);
      if (!response.ok) {
        setError(mapError(payload));
        return;
      }
      setOpen(false);
      setChecks({});
      router.refresh();
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/moderation/posts/${encodeURIComponent(postId)}/verify`,
        {
          method: 'DELETE',
          headers: { 'x-locale': locale },
        },
      );
      const payload = await readJsonSafe<AiError>(response);
      if (!response.ok) {
        setError(mapError(payload));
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
    <section
      className="flex flex-col gap-3 rounded-card border border-line bg-card p-4 text-start"
      data-testid="verify-panel"
    >
      {error ? (
        <Notice tone="danger" live>
          <span data-testid="verify-error">{error}</span>
        </Notice>
      ) : null}
      {verified ? (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm text-muted">{t('verify.badgeHelp')}</p>
          <Button
            type="button"
            variant="secondary"
            loading={busy}
            onClick={() => void remove()}
            data-testid="verify-remove-button"
          >
            {t('verify.remove')}
          </Button>
        </div>
      ) : !open ? (
        <div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setOpen(true)}
            data-testid="verify-open-button"
          >
            {t('verify.button')}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3" data-testid="verify-checklist">
          <h2 className="text-base font-semibold text-ink">
            {t('verify.title')}
          </h2>
          <div className="flex flex-col gap-2">
            {CHECKS.map((key) => (
              <Checkbox
                key={key}
                label={t(`verify.checks.${key}` as never)}
                checked={Boolean(checks[key])}
                onChange={(event) =>
                  setChecks((current) => ({
                    ...current,
                    [key]: event.target.checked,
                  }))
                }
                data-testid={`verify-check-${key}`}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="action"
              loading={busy}
              onClick={() => void submit()}
              data-testid="verify-confirm-button"
            >
              {t('verify.confirm')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
            >
              {t('queue.cancel')}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
