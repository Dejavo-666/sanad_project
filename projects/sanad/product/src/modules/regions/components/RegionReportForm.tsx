'use client';

import { useId, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Notice, Textarea } from '@/components/ui';

export type RegionReportFormProps = {
  country: string | null;
  statementKey: string;
};

export function RegionReportForm({
  country,
  statementKey,
}: RegionReportFormProps) {
  const t = useTranslations('regions');
  const locale = useLocale();
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (message.trim().length === 0) {
      setError(t('report.required'));
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch('/api/regions/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale === 'ar' ? 'ar' : 'en',
        },
        body: JSON.stringify({
          ...(country ? { country } : {}),
          statementKey,
          message: message.trim(),
        }),
      });
      if (!response.ok) {
        setError(t('report.error'));
        setSubmitting(false);
        return;
      }
      setSent(true);
      setOpen(false);
      setMessage('');
      setSubmitting(false);
    } catch {
      setError(t('report.error'));
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div data-testid="report-thank-you">
        <Notice tone="success" live>
          {t('report.thankYou')}
        </Notice>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      {open ? (
        <div
          className="flex w-full max-w-xl flex-col gap-2 rounded-card border border-line bg-page p-3"
          data-testid="region-report-form"
        >
          <p className="text-sm font-semibold text-ink">
            {t('report.title')}
          </p>
          <label
            htmlFor={fieldId}
            className="text-sm font-medium text-ink"
          >
            {t('report.label')}
          </label>
          <Textarea
            id={fieldId}
            dir="auto"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={t('report.placeholder')}
            maxLength={2000}
            data-testid="region-report-message"
          />
          {error ? (
            <Notice tone="danger" live>
              {error}
            </Notice>
          ) : null}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              loading={submitting}
              disabled={submitting}
              onClick={() => void submit()}
              data-testid="region-report-submit"
            >
              {submitting ? t('report.sending') : t('report.submit')}
            </Button>
            <Button
              variant="quiet"
              disabled={submitting}
              onClick={() => {
                setOpen(false);
                setError(null);
              }}
            >
              {t('report.cancel')}
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="quiet"
          onClick={() => setOpen(true)}
          data-testid={`report-mistake-${statementKey}`}
        >
          {t('report.button')}
        </Button>
      )}
    </div>
  );
}

export default RegionReportForm;
