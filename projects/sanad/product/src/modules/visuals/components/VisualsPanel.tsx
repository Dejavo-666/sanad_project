'use client';

import { useEffect, useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import { useJob } from '@/lib/use-job';
import {
  LimitNotice,
  readLimitError,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';
import type { VisualView } from '../types';
import { VisualCard } from './VisualCard';

export type VisualsPanelProps = {
  projectId: string;
  guideId: string;
  stepKey: string;
  visuals: readonly VisualView[];
  locale: LocaleCode;
  readOnly?: boolean;
  aiAvailable: boolean;
  aiReason: 'no_key' | 'budget_reached' | null;
  canAutoRequest: boolean;
};

type VisualJobResult = {
  visualIds?: string[];
  planned?: VisualView[];
};

export function VisualsPanel({
  projectId,
  guideId,
  stepKey,
  visuals,
  locale,
  readOnly = false,
  aiAvailable,
  aiReason,
  canAutoRequest,
}: VisualsPanelProps) {
  const t = useTranslations('visuals');
  const router = useRouter();
  const [jobId, setJobId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);
  const handledJobRef = useRef<string | null>(null);
  const autoRequestedRef = useRef(false);
  const job = useJob<VisualJobResult>(jobId);

  useEffect(() => {
    if (!jobId || (job.status !== 'done' && job.status !== 'failed')) {
      return;
    }
    const key = `${jobId}:${job.status}:${job.error ?? ''}`;
    if (handledJobRef.current === key) {
      return;
    }
    handledJobRef.current = key;
    const timer = window.setTimeout(() => {
      setStarting(false);
      setJobId(null);
      if (job.status === 'done') {
        setError(null);
        router.refresh();
        return;
      }
      setError(
        job.error === 'budget_reached'
          ? t('budgetExplanation')
          : job.error === 'ai_unavailable'
            ? t('aiUnavailable')
            : t('makeAllFailed'),
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, [jobId, job.status, job.error, router, t]);

  const startJob = async (body: Record<string, unknown>) => {
    if (starting || jobId !== null) {
      return;
    }
    setError(null);
    setLimitError(null);
    setStarting(true);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/visuals`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale === 'ar' ? 'ar' : 'en',
          },
          body: JSON.stringify(body),
        },
      );
      const limit = response.ok ? null : await readLimitError(response);
      if (limit) {
        setLimitError(limit);
        setStarting(false);
        return;
      }
      let payload: {
        jobId?: string;
        error?: { code?: string; message?: string };
      } = {};
      try {
        payload = (await response.json()) as typeof payload;
      } catch {
        payload = {};
      }
      if (!response.ok) {
        setStarting(false);
        setError(
          payload.error?.code === 'budget_reached'
            ? t('budgetExplanation')
            : payload.error?.code === 'ai_unavailable'
              ? t('aiUnavailable')
              : t('makeAllFailed'),
        );
        return;
      }
      if (payload.jobId) {
        handledJobRef.current = null;
        setJobId(payload.jobId);
      } else {
        setStarting(false);
        router.refresh();
      }
    } catch {
      setStarting(false);
      setError(t('makeAllFailed'));
    }
  };

  useEffect(() => {
    if (
      !canAutoRequest ||
      readOnly ||
      !aiAvailable ||
      autoRequestedRef.current ||
      visuals.length > 0
    ) {
      return;
    }
    autoRequestedRef.current = true;
    const timer = window.setTimeout(() => {
      void startJob({
        action: 'plan',
        guideId,
        stepKey,
        mode: 'step',
      });
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canAutoRequest, readOnly, aiAvailable, visuals.length, guideId, stepKey]);

  const busy =
    starting ||
    (jobId !== null &&
      (job.status === null ||
        job.status === 'queued' ||
        job.status === 'running'));
  const hasIllustrationFailure = visuals.some(
    (visual) =>
      visual.status === 'failed' &&
      (visual.errorCode === 'budget_reached' ||
        visual.errorCode === 'ai_unavailable'),
  );
  const showAiNotice =
    !aiAvailable ||
    (aiReason === 'budget_reached' && hasIllustrationFailure);

  return (
    <section
      data-testid="step-visuals"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-ink">{t('title')}</h2>
        {!readOnly ? (
          <Button
            type="button"
            variant="secondary"
            size="md"
            loading={busy}
            disabled={busy || !aiAvailable}
            onClick={() =>
              void startJob({
                action: 'plan_all',
                guideId,
                mode: 'all',
              })
            }
            data-testid="make-all-visuals-button"
          >
            <ImagePlus aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t('makeAll')}</span>
          </Button>
        ) : null}
      </div>

      {showAiNotice ? (
        <Notice tone="warning">
          {aiReason === 'budget_reached'
            ? t('budgetExplanation')
            : t('aiUnavailable')}
        </Notice>
      ) : null}

      {limitError ? <LimitNotice {...limitError} /> : null}

      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}

      {visuals.length === 0 ? (
        <p className="text-sm text-muted">{t('empty')}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visuals.map((visual, index) => (
            <VisualCard
              key={visual.id}
              visual={visual}
              projectId={projectId}
              readOnly={readOnly}
              locale={locale}
              immediate={index === 0}
              className={visual.kind === 'annotated_photo' ? 'lg:col-span-2' : undefined}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default VisualsPanel;
