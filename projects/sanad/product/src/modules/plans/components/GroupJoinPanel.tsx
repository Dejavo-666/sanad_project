'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Checkbox, Field, Input, Notice } from '@/components/ui';
import { limitErrorFromPayload, type LimitErrorInfo } from '../limit-error';
import { postJson, type JsonResult } from './format';
import { LimitNotice } from './LimitNotice';

type JoinPreview = { organizationName: string; organizationId: string };

export function GroupJoinPanel({
  onReload,
  onJoined,
}: {
  onReload: () => Promise<void>;
  onJoined: (groupName: string) => void;
}) {
  const t = useTranslations('plans');
  const tUi = useTranslations('ui');
  const [code, setCode] = useState('');
  const [preview, setPreview] = useState<JoinPreview | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);

  const showFailure = (result: JsonResult<unknown>) => {
    const limit = limitErrorFromPayload(result.data);
    if (limit) setLimitError(limit);
    else if (result.status === 429) setError(t('group.tooManyTries'));
    else if (result.detail === 'owner_cannot_join') setError(t('group.ownerCannotJoin'));
    else if (result.detail === 'already_in_group') setError(t('group.alreadyInGroup'));
    else if (result.status === 400) setError(t('group.codeWrong'));
    else setError(result.message ?? t('group.failed'));
  };

  const send = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setLimitError(null);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const check = (event: FormEvent) => {
    event.preventDefault();
    void send(async () => {
      const result = await postJson<{ preview?: JoinPreview }>(
        '/api/plans/group/join/preview',
        'POST',
        { code },
      );
      if (!result.ok || !result.data?.preview) {
        showFailure(result);
        return;
      }
      setPreview(result.data.preview);
      setAgreed(false);
    });
  };

  const join = () => {
    void send(async () => {
      const result = await postJson<{ organizationName?: string }>(
        '/api/plans/group/join',
        'POST',
        { code, agreed },
      );
      if (!result.ok) {
        showFailure(result);
        return;
      }
      onJoined(result.data?.organizationName ?? preview?.organizationName ?? '');
      setPreview(null);
      setCode('');
      await onReload();
    });
  };

  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <h3 className="text-base font-semibold text-ink">{t('group.joinTitle')}</h3>
      <p className="text-sm text-muted">{t('group.joinHelp')}</p>
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      {limitError ? <LimitNotice {...limitError} showMakeRoom={false} showStillWorks={false} /> : null}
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
