'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Card,
  Field,
  Notice,
  Select,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import {
  FARM_PROJECT_TYPES,
  type FarmPlanResult,
  type FarmProjectType,
} from '../types';

export function FarmPlanPanel({
  projectId,
  locale,
}: {
  projectId: string;
  locale: LocaleCode;
}) {
  const t = useTranslations('farm');
  const [farmType, setFarmType] = useState<FarmProjectType>('crops');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FarmPlanResult | null>(null);

  const ask = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/farm-plan`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ farmType, locale }),
        },
      );
      let payload: FarmPlanResult | { error?: { message?: string } } = {};
      try {
        payload = (await response.json()) as typeof payload;
      } catch {
        payload = {};
      }
      if (!response.ok) {
        const message =
          'error' in payload && payload.error?.message
            ? payload.error.message
            : t('plan.error');
        setError(message);
        setLoading(false);
        return;
      }
      setResult(payload as FarmPlanResult);
    } catch {
      setError(t('plan.error'));
    } finally {
      setLoading(false);
    }
  };

  const typeOptions = FARM_PROJECT_TYPES.map((value) => ({
    value,
    label: t(`plan.types.${value}`),
  }));

  return (
    <Card padding="lg" data-testid="farm-plan-panel">
      <div className="flex flex-col gap-4">
        <div>
          <h3 className="text-lg font-semibold text-ink">{t('plan.title')}</h3>
          <p className="mt-1 max-w-[68ch] text-sm text-muted">
            {t('plan.description')}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field label={t('plan.typeLabel')} className="sm:max-w-xs sm:flex-1">
            {(control) => (
              <Select
                id={control.id}
                options={typeOptions}
                value={farmType}
                onChange={(event) =>
                  setFarmType(event.target.value as FarmProjectType)
                }
              />
            )}
          </Field>
          <Button
            variant="primary"
            loading={loading}
            onClick={() => void ask()}
            data-testid="farm-plan-submit"
          >
            {loading ? t('plan.loading') : t('plan.getQuestions')}
          </Button>
        </div>
        {error ? (
          <Notice tone="danger" live>
            {error}
          </Notice>
        ) : null}
        {result ? (
          <div className="flex flex-col gap-4" data-testid="farm-plan-result">
            {result.summary ? (
              <div>
                <h4 className="text-base font-semibold text-ink">
                  {t('plan.summaryTitle')}
                </h4>
                <p dir="auto" className="mt-1 text-sm text-ink">
                  {result.summary}
                </p>
              </div>
            ) : null}
            {result.questions.length > 0 ? (
              <div>
                <h4 className="text-base font-semibold text-ink">
                  {t('plan.questionsTitle')}
                </h4>
                <ol className="mt-2 flex list-decimal flex-col gap-3 ps-5 text-sm text-ink">
                  {result.questions.map((question) => (
                    <li key={question.key}>
                      <p dir="auto" className="font-medium">
                        {question.question}
                      </p>
                      {question.why ? (
                        <p dir="auto" className="text-muted">
                          {t('plan.whyLabel')}: {question.why}
                        </p>
                      ) : null}
                      {question.howToFind ? (
                        <p dir="auto" className="text-muted">
                          {t('plan.howToFindLabel')}: {question.howToFind}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
            {result.numbersToLookUp.length > 0 ? (
              <div>
                <h4 className="text-base font-semibold text-ink">
                  {t('plan.numbersTitle')}
                </h4>
                <ul className="mt-2 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                  {result.numbersToLookUp.map((item, index) => (
                    <li key={`${item.name}-${index}`} dir="auto">
                      {item.name}
                      {item.unit ? ` (${item.unit})` : ''}
                      {item.howToFind ? ` — ${item.howToFind}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {result.safetyNotes.length > 0 ? (
              <Notice tone="warning" title={t('plan.safetyTitle')}>
                <ul className="flex list-disc flex-col gap-1 ps-5">
                  {result.safetyNotes.map((note, index) => (
                    <li key={`safety-${index}`} dir="auto">
                      {note}
                    </li>
                  ))}
                </ul>
              </Notice>
            ) : null}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
