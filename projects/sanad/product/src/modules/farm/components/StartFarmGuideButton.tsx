'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, LinkButton, Notice } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import { useJob } from '@/lib/use-job';
import {
  LimitNotice,
  readLimitError,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';

export type StartFarmGuideButtonProps = {
  projectId: string;
  locale: LocaleCode;
  activeGuide?: { id: string; version: number } | null;
};

export function StartFarmGuideButton({
  projectId,
  locale,
  activeGuide = null,
}: StartFarmGuideButtonProps) {
  const t = useTranslations('farm');
  const tGuides = useTranslations('guides');
  const router = useRouter();
  const [jobId, setJobId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);
  const [guideId, setGuideId] = useState<string | null>(activeGuide?.id ?? null);
  const handledJobRef = useRef<string | null>(null);
  const job = useJob<{ guideId?: string }>(jobId);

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
      if (job.status === 'done') {
        if (job.result?.guideId) {
          setGuideId(job.result.guideId);
        }
        setStarting(false);
        setError(null);
        setJobId(null);
        return;
      }
      setStarting(false);
      setError(
        job.error === 'conflict'
          ? tGuides('errors.safetyLevelChanged')
          : t('result.guideError'),
      );
      setJobId(null);
      router.refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [jobId, job.status, job.error, job.result, router, t, tGuides]);

  const startGuide = async () => {
    if (starting || jobId !== null) {
      return;
    }
    setError(null);
    setLimitError(null);
    setStarting(true);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/guides`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({}),
        },
      );
      const limit = response.ok ? null : await readLimitError(response);
      if (limit) {
        setLimitError(limit);
        setStarting(false);
        return;
      }
      let payload: { jobId?: string; error?: { message?: string; details?: { code?: string } };
      } = {};
      try {
        payload = (await response.json()) as typeof payload;
      } catch {
        payload = {};
      }
      if (!response.ok) {
        const code = payload.error?.details?.code;
        setError(
          code === 'safety_confirmation_required'
            ? tGuides('errors.safetyConfirmationRequired')
            : (payload.error?.message ?? t('result.guideError')),
        );
        setStarting(false);
        if (code === 'safety_confirmation_required') {
          // The job was judged again just now: show its level and its boxes.
          router.refresh();
        }
        return;
      }
      if (payload.jobId) {
        handledJobRef.current = null;
        setJobId(payload.jobId);
      } else {
        setStarting(false);
      }
    } catch {
      setError(t('result.guideError'));
      setStarting(false);
    }
  };

  const busy =
    starting ||
    (jobId !== null &&
      (job.status === null || job.status === 'queued' || job.status === 'running'));

  if (guideId) {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <LinkButton
          href={`/projects/${projectId}/guide`}
          variant="action"
          size="lg"
          data-testid="farm-open-guide"
        >
          {t('result.openGuide')}
        </LinkButton>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-3">
      {limitError ? (
        <div data-testid="farm-limit-error">
          <LimitNotice {...limitError} />
        </div>
      ) : null}
      {error ? (
        <div data-testid="farm-guide-error">
          <Notice tone="danger" live>
            {error}
          </Notice>
        </div>
      ) : null}
      <Button
        variant="action"
        size="lg"
        loading={busy}
        onClick={() => void startGuide()}
        data-testid="farm-start-guide"
      >
        {busy ? t('result.startingGuide') : t('result.startGuide')}
      </Button>
    </div>
  );
}
