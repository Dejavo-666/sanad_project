'use client';

import { useId, useState, type FormEvent } from 'react';
import { Flag } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Card, Notice, Textarea } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';

export type LessonReportFormProps = {
  lessonId: string;
  locale?: LocaleCode;
};

export function LessonReportForm({ lessonId, locale }: LessonReportFormProps) {
  const t = useTranslations('academy.lesson');
  const textareaId = useId();
  const [details, setDetails] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    setSent(false);
    try {
      const response = await fetch(`/api/lessons/${lessonId}/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(locale ? { 'x-locale': locale } : {}),
        },
        body: JSON.stringify(details.trim() ? { details: details.trim() } : {}),
      });
      if (!response.ok) {
        setError(t('reportMistakeError'));
        setSending(false);
        return;
      }
      setSent(true);
      setDetails('');
      setSending(false);
    } catch {
      setError(t('reportMistakeError'));
      setSending(false);
    }
  };

  return (
    <Card padding="md" className="flex max-w-[68ch] flex-col gap-3">
      <div data-testid="lesson-report">
        <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
          <Flag aria-hidden="true" className="h-4 w-4 text-primary" />
          <span>{t('reportMistake')}</span>
        </h2>
        <p className="mt-1 text-sm text-muted">{t('reportMistakeHelp')}</p>
        {sent ? (
          <Notice tone="success" live className="mt-3">
            {t('reportMistakeSent')}
          </Notice>
        ) : null}
        {error ? (
          <Notice tone="danger" live className="mt-3">
            {error}
          </Notice>
        ) : null}
        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3" noValidate>
          <label htmlFor={textareaId} className="text-sm font-medium text-ink">
            {t('reportMistakePlaceholder')}
          </label>
          <Textarea
            id={textareaId}
            dir="auto"
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            placeholder={t('reportMistakePlaceholder')}
            maxLength={2000}
            data-testid="lesson-report-details"
          />
          <div>
            <Button
              type="submit"
              variant="secondary"
              size="md"
              loading={sending}
              data-testid="lesson-report-submit"
            >
              {sending ? t('reportMistakeSending') : t('reportMistakeSubmit')}
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}
