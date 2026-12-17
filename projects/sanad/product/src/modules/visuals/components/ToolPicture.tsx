'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Notice } from '@/components/ui';
import { useJob } from '@/lib/use-job';
import type { LocaleCode } from '@/db/schema';
import type { VisualView } from '../types';
import { Illustration } from './Illustration';

export type ToolPictureProps = {
  projectId?: string;
  toolKey: string;
  toolName: string;
  guideId?: string;
  locale?: LocaleCode;
  initialVisual?: VisualView | null;
  visual?: VisualView | null;
  readOnly?: boolean;
  className?: string;
};

type ToolJobResult = {
  visualId?: string;
  status?: string;
  uploadId?: string | null;
};

export function ToolPicture({
  projectId = '',
  toolKey,
  toolName,
  guideId,
  locale = 'en',
  initialVisual = null,
  visual: visualProp = null,
  readOnly = false,
  className,
}: ToolPictureProps) {
  const t = useTranslations('visuals');
  const [visual, setVisual] = useState<VisualView | null>(
    initialVisual ?? visualProp,
  );
  const [jobId, setJobId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handledJobRef = useRef<string | null>(null);
  const job = useJob<ToolJobResult>(jobId);
  const requestedInitialRef = useRef(false);

  const query = new URLSearchParams({ toolKey, toolName });
  if (guideId) {
    query.set('guideId', guideId);
  }

  const refreshVisual = async () => {
    if (!projectId) {
      return;
    }
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/visuals?${query.toString()}`,
        { cache: 'no-store' },
      );
      if (!response.ok) {
        return;
      }
      const payload = (await response.json()) as {
        toolPicture?: VisualView | null;
        visual?: VisualView | null;
      };
      const found = payload.toolPicture ?? payload.visual ?? null;
      if (found) {
        setVisual(found);
      }
    } catch {
      // Ignore refresh failures; the current picture stays visible.
    }
  };

  useEffect(() => {
    if (
      initialVisual ||
      visualProp ||
      requestedInitialRef.current ||
      readOnly ||
      !projectId
    ) {
      return;
    }
    requestedInitialRef.current = true;
    void refreshVisual();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialVisual, projectId, toolKey, toolName, readOnly]);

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
        void refreshVisual();
        return;
      }
      setError(
        job.error === 'budget_reached'
          ? t('budgetExplanation')
          : job.error === 'ai_unavailable'
            ? t('aiUnavailable')
            : t('toolPicture.failed'),
      );
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, job.status, job.error]);

  const requestPicture = async () => {
    if (starting || jobId !== null || readOnly || !projectId) {
      return;
    }
    setError(null);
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
          body: JSON.stringify({
            action: 'tool_picture',
            toolKey,
            toolName,
            ...(guideId ? { guideId } : {}),
          }),
        },
      );
      let payload: { jobId?: string; error?: { message?: string; code?: string } } = {};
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
              : t('toolPicture.failed'),
        );
        return;
      }
      if (payload.jobId) {
        handledJobRef.current = null;
        setJobId(payload.jobId);
      } else {
        setStarting(false);
        void refreshVisual();
      }
    } catch {
      setStarting(false);
      setError(t('toolPicture.failed'));
    }
  };

  const busy =
    starting ||
    (jobId !== null &&
      (job.status === null ||
        job.status === 'queued' ||
        job.status === 'running'));
  const ready = visual?.status === 'ready' && Boolean(visual.uploadId);
  const failedVisual = visual?.status === 'failed';
  const visualError =
    failedVisual && visual?.errorCode === 'budget_reached'
      ? t('budgetExplanation')
      : failedVisual && visual?.errorCode === 'ai_unavailable'
        ? t('aiUnavailable')
        : null;

  return (
    <div
      data-testid={`tool-picture-${toolKey}`}
      className={className ?? 'flex flex-col gap-2'}
    >
      {ready && visual ? (
        <Illustration
          uploadId={visual.uploadId}
          alt={toolName}
          status="ready"
          locale={locale}
        />
      ) : null}
      {busy || visual?.status === 'pending' ? (
        <p className="text-sm text-muted">{t('toolPicture.loading')}</p>
      ) : null}
      {visualError ? (
        <Notice tone="warning">{visualError}</Notice>
      ) : null}
      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}
      {!ready && !readOnly ? (
        <Button
          type="button"
          variant="secondary"
          size="md"
          loading={busy}
          disabled={busy}
          onClick={() => void requestPicture()}
          data-testid={`tool-picture-request-${toolKey}`}
        >
          {failedVisual ? t('toolPicture.retry') : t('toolPicture.make')}
        </Button>
      ) : null}
    </div>
  );
}

export default ToolPicture;
