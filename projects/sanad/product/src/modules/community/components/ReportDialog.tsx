'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Dialog, Field, Notice, Select, Textarea } from '@/components/ui';
import { readJsonSafe } from '../http-client';
import { REPORT_REASONS, type ReportReason } from '../types';

export type ReportDialogProps = {
  open: boolean;
  onClose: () => void;
  targetType: 'post' | 'comment' | 'profile' | 'piece';
  targetId: string;
};

export function ReportDialog({
  open,
  onClose,
  targetType,
  targetId,
}: ReportDialogProps) {
  const locale = useLocale();
  const t = useTranslations('community');
  const tUi = useTranslations('ui');
  const [reason, setReason] = useState<ReportReason>('unsafe');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify({
          targetType,
          targetId,
          reason,
          details: details.trim() || undefined,
        }),
      });
      if (!response.ok) {
        const payload = await readJsonSafe<{ error?: { message?: string } }>(
          response,
        );
        setError(payload?.error?.message ?? t('errors.generic'));
        return;
      }
      setSent(true);
      setDetails('');
    } catch {
      setError(t('errors.generic'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('report.title')}
      data-testid="report-dialog"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error ? (
          <Notice tone="danger" live>
            {error}
          </Notice>
        ) : null}
        {sent ? (
          <Notice tone="success" live>
            {t('report.sent')}
          </Notice>
        ) : null}
        <Field label={t('report.reasonLabel')} required>
          <Select
            name="reason"
            value={reason}
            onChange={(event) => setReason(event.target.value as ReportReason)}
            data-testid="report-reason-select"
            options={REPORT_REASONS.map((item) => ({
              value: item,
              label: t(`report.reasons.${item}`),
            }))}
          />
        </Field>
        <Field label={t('report.detailsLabel')}>
          <Textarea
            name="details"
            dir="auto"
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            data-testid="report-details-input"
          />
        </Field>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            {tUi('actions.cancel')}
          </Button>
          <Button
            type="submit"
            variant="action"
            loading={submitting}
            data-testid="report-submit-button"
          >
            {t('report.submit')}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
