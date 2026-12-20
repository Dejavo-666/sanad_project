'use client';

import { useState, type FormEvent } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Field, Textarea } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import type {
  LocalizedList,
  MarkingResult,
} from '../types';

export type ReviewDecisionFormProps = {
  submissionId: string;
  markingList: LocalizedList;
  locale: LocaleCode;
};

export function ReviewDecisionForm({
  submissionId,
  markingList,
  locale,
}: ReviewDecisionFormProps) {
  const t = useTranslations('skills.review');
  const router = useRouter();
  const [results, setResults] = useState<Record<number, MarkingResult>>({});
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const items = markingList[locale];

  const submit = async (decision: 'approved' | 'returned') => {
    setError(null);
    if (decision === 'approved') {
      const allAnswered = items.every((_, index) => results[index] !== undefined);
      if (!allAnswered) {
        setError(t('approveRequiresAll'));
        return;
      }
    }
    if (decision === 'returned' && feedback.trim().length < 10) {
      setError(t('returnRequiresFeedback'));
      return;
    }
    setSaving(true);
    try {
      const marking = Object.entries(results)
        .map(([index, result]) => ({ index: Number(index), result }))
        .sort((left, right) => left.index - right.index);
      const response = await fetch(
        `/api/admin/reviews/${encodeURIComponent(submissionId)}/decision`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({
            decision,
            marking,
            feedback: feedback.trim().length > 0 ? feedback.trim() : null,
          }),
        },
      );
      if (!response.ok) {
        let message = t('approveError');
        try {
          const payload = (await response.json()) as {
            error?: {
              message?: string;
              details?: { reason?: string };
            };
          };
          if (payload.error?.details?.reason === 'self_review') {
            message = t('selfReviewError');
          } else if (payload.error?.message) {
            message = payload.error.message;
          }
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
      setError(t('approveError'));
      setSaving(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit('approved');
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-4">
        {items.map((item, index) => (
          <fieldset
            key={`marking-${index}`}
            data-testid={`marking-item-${index}`}
            className="rounded-card border border-line bg-page p-4"
          >
            <legend className="px-1 text-sm font-semibold text-ink">
              {t('markingPointLabel', { index: index + 1 })}
            </legend>
            <p dir="auto" className="text-sm text-ink">
              {item}
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {(
                [
                  ['met', 'markingMet', Check],
                  ['not_met', 'markingNotMet', X],
                  ['cannot_see', 'markingCannotSee', RotateCcw],
                ] as const
              ).map(([value, labelKey, Icon]) => (
                <label
                  key={value}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-line bg-card px-3 text-sm text-ink has-checked:border-primary has-checked:bg-primary-soft"
                >
                  <input
                    type="radio"
                    name={`marking-${submissionId}-${index}`}
                    value={value}
                    checked={results[index] === value}
                    onChange={() =>
                      setResults((current) => ({
                        ...current,
                        [index]: value,
                      }))
                    }
                    className="h-4 w-4 accent-primary"
                  />
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{t(labelKey)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>

      <Field
        id="review-feedback"
        label={t('feedbackTitle')}
        hint={t('feedbackHint')}
      >
        <Textarea
          id="review-feedback"
          data-testid="review-feedback"
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
          placeholder={t('feedbackPlaceholder')}
          dir="auto"
          maxLength={4000}
        />
      </Field>

      {error ? (
        <p role="alert" data-testid="review-error" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          variant="action"
          size="lg"
          loading={saving}
          disabled={saving}
          data-testid="review-approve-button"
        >
          {t('approveButton')}
        </Button>
        <Button
          variant="secondary"
          size="lg"
          loading={saving}
          disabled={saving}
          data-testid="review-return-button"
          onClick={() => {
            void submit('returned');
          }}
        >
          {t('returnButton')}
        </Button>
      </div>
    </form>
  );
}
