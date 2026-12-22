'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button, Card, Checkbox, Field, Notice, Select, Textarea } from '@/components/ui';
import { postJson } from '@/modules/plans/components/format';

type ReviewPiece = {
  id: string;
  status: string;
  latestVersion: number;
  riskLevel: string;
  returnReason: string | null;
  publishedVersion: number | null;
  outdatedAfter?: string | null;
};

const RISK_KEYS = ['low', 'caution', 'high', 'professional_only'] as const;
const CHECKLIST_KEYS = ['correct', 'complete', 'safe', 'sources', 'language'] as const;

export function StudioReviewActions({
  piece,
  version,
}: {
  piece: ReviewPiece;
  version: number | null;
}) {
  const t = useTranslations('studio');
  const tUi = useTranslations('ui');
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [risk, setRisk] = useState(piece.riskLevel);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const versionNumber = version ?? piece.latestVersion;

  const run = async (
    body: Record<string, unknown>,
    doneKey: string,
  ) => {
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const result = await postJson(`/api/admin/content/${piece.id}`, 'POST', body);
      if (!result.ok) {
        setError(t('review.changedByOther'));
        return;
      }
      setDone(doneKey);
      setReason('');
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const allChecked = CHECKLIST_KEYS.every((key) => checks[key] === true);
  const currentRank = RISK_KEYS.indexOf(piece.riskLevel as (typeof RISK_KEYS)[number]);
  const canReview = piece.status === 'review';
  const canRetry = piece.status === 'draft' || piece.status === 'returned' || piece.status === 'review';

  return (
    <Card padding="lg" className="flex flex-col gap-4" data-testid="studio-review-actions">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      {done ? <Notice tone="success" live>{t(`review.done.${done}`)}</Notice> : null}
      {piece.returnReason ? (
        <Notice tone="info" title={t('review.returnedReason')}>
          {piece.returnReason}
        </Notice>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {canReview ? (
          <Button
            type="button"
            variant="primary"
            loading={busy}
            onClick={() => void run({ action: 'publish', version: versionNumber }, 'published')}
          >
            {t('review.publish')}
          </Button>
        ) : null}
        {piece.status === 'hidden' ? (
          <Button
            type="button"
            variant="primary"
            loading={busy}
            onClick={() => void run({ action: 'show', version: versionNumber }, 'published')}
          >
            {t('review.show')}
          </Button>
        ) : (
          <Button
            type="button"
            variant="danger"
            loading={busy}
            onClick={() => {
              if (window.confirm(t('review.hideConfirm'))) {
                void run({ action: 'hide', version: versionNumber }, 'hidden');
              }
            }}
          >
            {t('review.hide')}
          </Button>
        )}
        {piece.publishedVersion !== null ? (
          <Button
            type="button"
            variant="secondary"
            loading={busy}
            onClick={() =>
              void run(
                { action: 'still_correct', version: versionNumber },
                'saved',
              )
            }
          >
            {t('outdated.stillCorrect')}
          </Button>
        ) : null}
        {canRetry ? (
          <Button
            type="button"
            variant="secondary"
            loading={busy}
            onClick={() => void run({ action: 'retry' }, 'saved')}
          >
            {t('review.retry')}
          </Button>
        ) : null}
      </div>
      <p className="text-sm text-muted">
        {t('review.publishHelp', { label: t(`trust.general_ai`) })}
      </p>

      <div className="flex flex-wrap items-end gap-2">
        <Field label={t('review.risk')}>
          <Select
            value={risk}
            onChange={(event) => setRisk(event.target.value)}
            options={RISK_KEYS.map((key, index) => ({
              value: key,
              label: tUi(`risk.${key}`),
              disabled: index < currentRank,
            }))}
          />
        </Field>
        <Button
          type="button"
          variant="secondary"
          size="md"
          loading={busy}
          disabled={RISK_KEYS.indexOf(risk as (typeof RISK_KEYS)[number]) <= currentRank}
          onClick={() => void run({ action: 'raise_risk', riskLevel: risk }, 'saved')}
        >
          {t('review.raiseRisk')}
        </Button>
      </div>

      {canReview ? (
        <div className="flex flex-col gap-3 border-t border-line pt-4">
          <h2 className="text-base font-semibold text-ink">{t('review.approveTitle')}</h2>
          <p className="text-sm text-muted">{t('review.approveHelp')}</p>
          {CHECKLIST_KEYS.map((key) => (
            <Checkbox
              key={key}
              checked={checks[key] === true}
              onChange={(event) =>
                setChecks((current) => ({ ...current, [key]: event.target.checked }))
              }
              label={t(`review.checklist.${key}`)}
              data-testid={`approve-check-${key}`}
            />
          ))}
          <div>
            <Button
              type="button"
              variant="primary"
              loading={busy}
              disabled={!allChecked}
              onClick={() =>
                void run(
                  {
                    action: 'approve',
                    version: versionNumber,
                    checklist: Object.fromEntries(CHECKLIST_KEYS.map((key) => [key, true])),
                  },
                  'approved',
                )
              }
            >
              {t('review.approve')}
            </Button>
          </div>
        </div>
      ) : null}

      {canReview ? (
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <Field label={t('review.reason')}>
            <Textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={t('review.reasonPlaceholder')}
              maxLength={1000}
              data-testid="send-back-reason"
            />
          </Field>
          <div>
            <Button
              type="button"
              variant="secondary"
              loading={busy}
              disabled={reason.trim().length < 10}
              onClick={() =>
                void run(
                  { action: 'send_back', version: versionNumber, reason: reason.trim() },
                  'returned',
                )
              }
            >
              {t('review.sendBack')}
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
