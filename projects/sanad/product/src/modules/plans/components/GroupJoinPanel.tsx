'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Checkbox, Field, Input, Notice } from '@/components/ui';
import {
  LimitNotice,
  readLimitError,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';

type ErrorShape = { error?: { code?: string; details?: { detail?: string } } };

type JoinPreview = { organizationName: string; organizationId: string };

type PreviewResponse = { preview?: JoinPreview; error?: ErrorShape['error'] };
type JoinResponse = { organizationName?: string; error?: ErrorShape['error'] };

function errorInfo(data: unknown): { code: string; detail: string } {
  const payload = data as ErrorShape | null;
  return {
    code: payload?.error?.code ?? '',
    detail: payload?.error?.details?.detail ?? '',
  };
}

export function GroupJoinPanel({
  onReload,
  onJoined,
}: {
  onReload: () => Promise<void>;
  onJoined: (groupName: string) => void;
}) {
  const t = useTranslations('plans');
  const tUi = useTranslations('ui');
  const locale = useLocale() === 'ar' ? 'ar' : 'en';
  const [code, setCode] = useState('');
  const [preview, setPreview] = useState<JoinPreview | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);

  const post = (path: string, body: unknown): Promise<Response> =>
    fetch(path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-locale': locale,
      },
      body: JSON.stringify(body),
    });

  const check = (event: FormEvent) => {
    event.preventDefault();
    void (async () => {
      setBusy(true);
      setError(null);
      setLimitError(null);
      try {
        const response = await post('/api/plans/group/join/preview', { code });
        const limit = response.ok ? null : await readLimitError(response);
        if (limit) {
          setLimitError(limit);
          return;
        }
        let data: PreviewResponse | null = null;
        try {
          data = (await response.json()) as PreviewResponse;
        } catch {
          data = null;
        }
        const info = errorInfo(data);
        if (!response.ok || !data || !data.preview) {
          if (info.code === 'rate_limited') setError(t('group.tooManyTries'));
          else if (info.code === 'conflict') {
            setError(
              info.detail === 'owner_cannot_join'
                ? t('group.ownerCannotJoin')
                : t('group.alreadyInGroup'),
            );
          } else setError(t('group.codeWrong'));
          return;
        }
        setPreview(data.preview);
        setAgreed(false);
      } finally {
        setBusy(false);
      }
    })();
  };

  const join = () => {
    void (async () => {
      setBusy(true);
      setError(null);
      setLimitError(null);
      try {
        const response = await post('/api/plans/group/join', { code, agreed });
        const limit = response.ok ? null : await readLimitError(response);
        if (limit) {
          setLimitError(limit);
          return;
        }
        let data: JoinResponse | null = null;
        try {
          data = (await response.json()) as JoinResponse;
        } catch {
          data = null;
        }
        const info = errorInfo(data);
        if (!response.ok) {
          if (info.code === 'rate_limited') setError(t('group.tooManyTries'));
          else if (info.detail === 'agreement_required') {
            setError(t('group.codeWrong'));
          } else if (info.code === 'conflict') {
            setError(
              info.detail === 'owner_cannot_join'
                ? t('group.ownerCannotJoin')
                : t('group.alreadyInGroup'),
            );
          } else setError(t('group.codeWrong'));
          return;
        }
        const name = data?.organizationName ?? preview?.organizationName ?? '';
        setPreview(null);
        setCode('');
        onJoined(name);
        await onReload();
      } finally {
        setBusy(false);
      }
    })();
  };

  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <h3 className="text-base font-semibold text-ink">{t('group.joinTitle')}</h3>
      <p className="text-sm text-muted">{t('group.joinHelp')}</p>
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      {limitError ? <LimitNotice {...limitError} /> : null}
      {preview ? (
        <div className="flex flex-col gap-3 rounded-card border border-line p-3">
          <h4 className="text-base font-semibold text-ink">
            {t('group.consentTitle', { group: preview.organizationName })}
          </h4>
          <p className="text-sm text-ink">{t('group.consentSees')}</p>
          <p className="text-sm text-ink">{t('group.consentNever')}</p>
          <p className="text-sm text-muted">{t('group.consentLeave')}</p>
          <Checkbox
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
            label={t('group.consentTick', { group: preview.organizationName })}
            data-testid="group-consent"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="primary"
              disabled={!agreed || busy}
              loading={busy}
              onClick={join}
              data-testid="group-join-button"
            >
              {t('group.join')}
            </Button>
            <Button type="button" variant="quiet" onClick={() => setPreview(null)}>
              {tUi('actions.cancel')}
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={check} className="flex flex-wrap items-end gap-3">
          <Field label={t('group.code')} className="min-w-[200px] flex-1">
            <Input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              dir="ltr"
              autoComplete="off"
              required
            />
          </Field>
          <Button type="submit" variant="secondary" loading={busy}>
            {t('group.checkCode')}
          </Button>
        </form>
      )}
    </div>
  );
}
