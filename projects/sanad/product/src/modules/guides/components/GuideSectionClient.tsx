'use client';

import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileText, Plus, Printer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  LinkButton,
  Notice,
  RiskBadge,
  StageProgress,
  TrustBadge,
} from '@/components/ui';
import type { LocaleCode, RiskLevel, TrustLevel } from '@/db/schema';
import { Link, useRouter } from '@/i18n/navigation';
import { useJob } from '@/lib/use-job';
import type { FactView } from '@/modules/claims/types';
import {
  LimitNotice,
  readLimitError,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';
import { GuideLanguageLabel } from '@/modules/regions/components/GuideLanguageLabel';
import { GuideField, GuideLocaleProvider } from './GuideText';

export type GuideSectionMissingKey =
  | 'product'
  | 'manual'
  | 'safetyCheck'
  | 'safetyConfirm';

export type GuideSectionGuideItem = {
  id: string;
  version: number;
  status: 'draft' | 'ready' | 'failed';
  riskLevel: RiskLevel;
  locale?: LocaleCode;
  createdAt: string;
  isActive: boolean;
};

export type GuideSectionActiveSummary = {
  id: string;
  version: number;
  locale?: LocaleCode;
  riskLevel: RiskLevel;
  trust: TrustLevel;
  goal: string;
  stepCount: number;
  started: boolean;
  continueStepKey: string | null;
  continueStepNumber: number | null;
};

export type GuideSectionClientProps = {
  projectId: string;
  locale: LocaleCode;
  missing: Array<{ key: GuideSectionMissingKey; href: string }>;
  canCreate: boolean;
  aiAvailable: boolean;
  aiReason: 'no_key' | 'budget_reached' | null;
  activeGuide: GuideSectionActiveSummary | null;
  latestFailed: { version: number; stage: string | null } | null;
  guides: GuideSectionGuideItem[];
  facts?: readonly FactView[];
};

const KNOWN_STAGES = new Set(['plan', 'facts', 'write', 'check', 'save']);

export function GuideSectionClient({
  projectId,
  locale,
  missing,
  canCreate,
  aiAvailable,
  aiReason,
  activeGuide,
  latestFailed,
  guides,
  facts = [],
}: GuideSectionClientProps) {
  const t = useTranslations('workspace');
  const tGuides = useTranslations('guides');
  const router = useRouter();

  const [jobId, setJobId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);
  const [confirmNewOpen, setConfirmNewOpen] = useState(false);
  const handledJobRef = useRef<string | null>(null);
  const job = useJob<{ guideId?: string }>(jobId);

  const stageKey =
    job.stage && KNOWN_STAGES.has(job.stage) ? job.stage : 'plan';
  const stageLabel = tGuides(`stages.${stageKey}`);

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
        setStarting(false);
        setJobId(null);
        setError(null);
        router.refresh();
        return;
      }
      setStarting(false);
      setJobId(null);
      setError(
        tGuides('errors.generationFailed', {
          stage: stageLabel,
        }),
      );
      router.refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [jobId, job.status, job.error, router, tGuides, stageLabel]);

  const startGuide = async (fresh: boolean) => {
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
          body: JSON.stringify(fresh ? { fresh: true } : {}),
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
        error?: { message?: string; code?: string; details?: { code?: string } };
      } = {};
      try {
        payload = (await response.json()) as typeof payload;
      } catch {
        payload = {};
      }
      if (!response.ok) {
        const code = payload.error?.details?.code;
        const mapped =
          code === 'identification_required'
            ? tGuides('errors.identificationRequired')
            : code === 'description_required'
              ? tGuides('errors.descriptionRequired')
              : code === 'risk_assessment_required'
                ? tGuides('errors.riskAssessmentRequired')
                : code === 'safety_confirmation_required'
                  ? tGuides('errors.safetyConfirmationRequired')
                  : null;
        setError(mapped ?? payload.error?.message ?? t('createFailed'));
        setStarting(false);
        return;
      }
      if (payload.jobId) {
        handledJobRef.current = null;
        setJobId(payload.jobId);
      } else {
        setStarting(false);
      }
    } catch {
      setError(t('createFailed'));
      setStarting(false);
    }
  };

  const busy =
    starting ||
    (jobId !== null &&
      (job.status === null ||
        job.status === 'queued' ||
        job.status === 'running'));
  const createDisabled = !canCreate || !aiAvailable || busy;

  return (
    <GuideLocaleProvider locale={activeGuide?.locale ?? locale}>
    <div className="flex flex-col gap-4" data-testid="guide-section">
      {!activeGuide && missing.length > 0 ? (
        <Notice tone="warning" title={t('missingTitle')}>
          <ul className="flex flex-col gap-2">
            {missing.map((item) => (
              <li key={item.key}>
                <a
                  href={item.href}
                  data-testid={`guide-missing-${item.key}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-control px-1 text-sm font-medium text-primary underline-offset-2 hover:underline"
                >
                  <FileText aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{t(`missing.${item.key}`)}</span>
                </a>
              </li>
            ))}
          </ul>
        </Notice>
      ) : null}

      {limitError ? (
        <div data-testid="guide-limit-error">
          <LimitNotice {...limitError} />
        </div>
      ) : null}

      {error ? (
        <div data-testid="guide-error">
          <Notice tone="danger" live>
            {error}
          </Notice>
        </div>
      ) : null}

      {latestFailed && !busy ? (
        <div data-testid="guide-failed-notice">
          <Notice tone="danger" title={t('jobFailed')}>
            {latestFailed.stage ? (
              <span>
                {tGuides('checks.failedStage', { stage: latestFailed.stage })}
              </span>
            ) : (
              <span>{t('jobFailed')}</span>
            )}
          </Notice>
        </div>
      ) : null}

      {busy ? (
        <div data-testid="guide-job-progress">
          <StageProgress
            stage={stageLabel}
            value={job.progress > 0 ? job.progress : 5}
            detail={t('waitingTime')}
          />
        </div>
      ) : null}

      {activeGuide ? (
        <Card padding="lg" data-testid="guide-summary">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">
                {t('versionLabel', { version: activeGuide.version })}
              </Badge>
              <RiskBadge level={activeGuide.riskLevel} />
              <TrustBadge level={activeGuide.trust} />
              {activeGuide.started ? (
                <Badge tone="success">{t('steps.started')}</Badge>
              ) : null}
            </div>
            <GuideField
              text={activeGuide.goal}
              facts={facts}
              locale={locale}
              as="p"
              className="max-w-[68ch] text-base text-ink"
            />
            {!aiAvailable ? (
              <div data-testid="guide-ai-unavailable">
                <Notice tone="warning">
                  {aiReason === 'budget_reached'
                    ? t('aiBudget')
                    : t('aiUnavailable')}
                </Notice>
              </div>
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              <LinkButton
                href={
                  activeGuide.started && activeGuide.continueStepKey
                    ? `/projects/${projectId}/guide/step/${encodeURIComponent(activeGuide.continueStepKey)}`
                    : `/projects/${projectId}/guide`
                }
                variant="action"
                size="lg"
                data-testid="guide-open-button"
              >
                <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>
                  {activeGuide.started && activeGuide.continueStepNumber
                    ? t('continueAtStep', {
                        step: activeGuide.continueStepNumber,
                      })
                    : t('openGuide')}
                </span>
              </LinkButton>
              <Button
                variant="secondary"
                onClick={() => setConfirmNewOpen(true)}
                disabled={busy || !aiAvailable}
                data-testid="guide-new-version-button"
              >
                <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t('newVersion')}</span>
              </Button>
              <LinkButton
                href={`/projects/${projectId}/guide/print`}
                variant="secondary"
                data-testid="guide-print-link"
              >
                <Printer aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t('printView')}</span>
              </LinkButton>
            </div>
            <p className="text-sm text-muted">{t('waitingTime')}</p>
          </div>
        </Card>
      ) : (
        <Card padding="lg" data-testid="guide-create-card">
          <div className="flex flex-col items-start gap-3">
            {!aiAvailable ? (
              <div data-testid="guide-ai-unavailable">
                <Notice tone="warning">
                  {aiReason === 'budget_reached'
                    ? t('aiBudget')
                    : t('aiUnavailable')}
                </Notice>
              </div>
            ) : null}
            {!canCreate && missing.length > 0 ? (
              <p className="text-sm text-muted">{t('createBlocked')}</p>
            ) : null}
            <p className="max-w-[68ch] text-sm text-muted">
              {t('waitingTime')}
            </p>
            <Button
              variant="action"
              size="lg"
              loading={starting}
              disabled={createDisabled}
              onClick={() => void startGuide(false)}
              data-testid="guide-create-button"
            >
              <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('createGuide')}</span>
            </Button>
          </div>
        </Card>
      )}

      {guides.length > 0 ? (
        <details open className="rounded-card border border-line bg-card p-4">
          <summary className="min-h-11 cursor-pointer text-sm font-semibold text-ink">
            {t('versionsTitle')}
          </summary>
          <ul className="mt-2 flex flex-col gap-1.5" data-testid="guide-versions">
            {guides.map((guide) => (
              <li key={guide.id} className="flex flex-wrap items-center gap-2">
                <Link
                  href={
                    guide.isActive
                      ? `/projects/${projectId}/guide`
                      : `/projects/${projectId}/guide?guideId=${encodeURIComponent(guide.id)}`
                  }
                  prefetch={false}
                  className="inline-flex min-h-11 items-center rounded-control px-2 text-sm font-medium text-primary hover:bg-primary-soft"
                  data-testid={`guide-version-link-${guide.version}`}
                >
                  {t('versionLabel', { version: guide.version })}
                  <GuideLanguageLabel locale={guide.locale} />
                </Link>
                {guide.isActive ? (
                  <Badge tone="primary">{t('activeVersion')}</Badge>
                ) : (
                  <Badge tone="neutral">{t('oldVersion')}</Badge>
                )}
                <span className="text-xs text-muted">
                  {new Date(guide.createdAt).toLocaleDateString(locale, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      <ConfirmDialog
        open={confirmNewOpen}
        onClose={() => setConfirmNewOpen(false)}
        onConfirm={() => {
          setConfirmNewOpen(false);
          void startGuide(true);
        }}
        title={t('newVersionConfirmTitle')}
        description={t('newVersionConfirmBody')}
        confirmLabel={t('newVersionConfirmAction')}
        variant="action"
      />
    </div>
    </GuideLocaleProvider>
  );
}
