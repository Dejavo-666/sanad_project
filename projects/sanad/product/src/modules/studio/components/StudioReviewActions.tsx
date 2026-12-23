'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Card, Checkbox, Field, Notice, Select, Textarea } from '@/components/ui';
import { formatDate } from '@/modules/plans/components/format';
import { StillCorrect } from './StillCorrect';
import { useStudioAction } from './useStudioAction';

type ReviewPiece = {
  id: string;
  status: string;
  latestVersion: number;
  riskLevel: string;
  returnReason: string | null;
  publishedVersion: number | null;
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
  const locale = useLocale() === 'ar' ? 'ar' : 'en';
  const { busy, error, run: send } = useStudioAction();
  const [done, setDone] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [risk, setRisk] = useState<string | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const versionNumber = version ?? piece.latestVersion;
  const chosenRisk = risk ?? piece.riskLevel;
  const written = versionNumber >= 1;
  const showsAgainAs =
    piece.publishedVersion !== null && piece.publishedVersion === piece.latestVersion
      ? t('review.done.published')
      : t('review.done.waiting');

  const run = async (body: Record<string, unknown>, doneText: string) => {
    setDone(null);
    const result = await send(`/api/admin/content/${piece.id}`, {
      ...body,
      ...(written ? { version: versionNumber } : {}),
    });
    if (!result.ok) return;
    setDone(doneText);
    setReason('');
    setRisk(null);
    setChecks({});
  };

  const allChecked = CHECKLIST_KEYS.every((key) => checks[key] === true);
  const currentRank = RISK_KEYS.indexOf(piece.riskLevel as (typeof RISK_KEYS)[number]);
  const canReview = piece.status === 'review';
  const canRetry = piece.status === 'draft' || piece.status === 'returned' || piece.status === 'review';

  return (
    <Card padding="lg" className="flex flex-col gap-4" data-testid="studio-review-actions">
      {error ? <Notice tone="danger" live>{error}</Notice> : null}
      {done ? <Notice tone="success" live>{done}</Notice> : null}
      {piece.returnReason ? (
        <Notice tone="info" title={t('review.returnedReason')}>
          <span dir="auto">{piece.returnReason}</span>
        </Notice>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {canReview ? (
          <Button
            type="button"
            variant="primary"
            loading={busy}
            onClick={() => void run({ action: 'publish' }, t('review.done.published'))}
          >
            {t('review.publish')}
          </Button>
        ) : null}
        {piece.status === 'hidden' ? (
          <Button
            type="button"
            variant="primary"
            loading={busy}
            onClick={() => void run({ action: 'show' }, showsAgainAs)}
          >
            {t('review.show')}
          </Button>
        ) : piece.publishedVersion !== null || ['review', 'returned'].includes(piece.status) ? (
          <Button
            type="button"
            variant="danger"
            loading={busy}
            onClick={() => {
              if (window.confirm(t('review.hideConfirm'))) {
                void run({ action: 'hide' }, t('review.done.hidden'));
              }
            }}
          >
            {t('review.hide')}
          </Button>
        ) : null}
        {piece.publishedVersion !== null ? (
          <StillCorrect
            busy={busy}
            onConfirm={(outdatedAfter) =>
              void run(
                { action: 'still_correct', outdatedAfter },
                t('outdated.marked', { date: formatDate(outdatedAfter, locale) }),
              )
            }
          />
        ) : null}
        {canRetry ? (
          <Button
            type="button"
            variant="secondary"
            loading={busy}
            onClick={() => {
              if (written && !window.confirm(t('review.retryConfirm'))) return;
              void run({ action: 'retry' }, t('form.started'));
            }}
          >
            {t('review.retry')}
          </Button>
        ) : null}
      </div>
      {canReview ? (
        <p className="text-sm text-muted">
          {t('review.publishHelp', { label: t('trust.general_ai') })}
        </p>
      ) : null}

      {written ? (
        <div className="flex flex-wrap items-end gap-2">
          <Field label={t('review.risk')}>
            <Select
              value={chosenRisk}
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
            disabled={RISK_KEYS.indexOf(chosenRisk as (typeof RISK_KEYS)[number]) <= currentRank}
            onClick={() => 
              void run(
                { action: 'raise_risk', riskLevel: chosenRisk },
                t('review.done.riskRaised'),
              )
            }
          >
            {t('review.raiseRisk')}
          </Button>
        </div>
      ) : null}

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
                    checklist: Object.fromEntries(CHECKLIST_KEYS.map((key) => [key, true])),
                  },
                  t('review.done.approved'),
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
                  { action: 'send_back', reason: reason.trim() },
                  t('review.done.returned'),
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
