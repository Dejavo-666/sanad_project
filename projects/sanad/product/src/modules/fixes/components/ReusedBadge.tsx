'use client';

import { useEffect, useRef, useState } from 'react';
import { Info, RefreshCw, ShieldCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Button,
  Card,
  LinkButton,
  Notice,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link, useRouter } from '@/i18n/navigation';
import { useJob } from '@/lib/use-job';
import {
  LimitNotice,
  readLimitError,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';

export function ShareFixesFirstNotice({
  projectId,
}: {
  projectId?: string;
} = {}) {
  const t = useTranslations('fixes.reused');
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const key = `sanad.fixes.shareNoticeSeen.v1:${projectId ?? 'default'}`;
    let timer: number | null = null;
    try {
      if (window.localStorage.getItem(key) === '1') {
        timer = window.setTimeout(() => setVisible(false), 0);
      } else {
        window.localStorage.setItem(key, '1');
      }
    } catch {
      // Storage can be unavailable in private browsing; show the notice.
    }
    return () => {
      if (timer !== null) {
        window.clearTimeout(timer);
      }
    };
  }, [projectId]);
  if (!visible) {
    return null;
  }
  return (
    <div data-testid="first-guide-share-notice">
      <Notice tone="info">
        <span className="inline-flex items-start gap-2">
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex flex-col gap-1">
            <span dir="auto">{t('firstGuide')}</span>
            <Link
              href="/profile#profile-fixes"
              className="font-semibold text-primary underline-offset-2 hover:underline"
            >
              {t('firstGuideLink')}
            </Link>
          </span>
        </span>
      </Notice>
    </div>
  );
}

export type ReusedBadgeProps = {
  projectId: string;
  label: 'same_model' | 'same_type' | string;
  fixId?: string | null;
  solved?: number;
  notSolved?: number;
  not_solved?: number;
  worked?: number;
  notHelped?: number;
  counts?: {
    solved?: number;
    notSolved?: number;
    not_solved?: number;
    worked?: number;
    notHelped?: number;
  };
  locale?: LocaleCode;
};

export function ReusedBadge({
  projectId,
  label,
  fixId,
  solved,
  notSolved,
  not_solved,
  worked: workedProp,
  notHelped: notHelpedProp,
  counts,
}: ReusedBadgeProps) {
  const t = useTranslations('fixes.reused');
  const uiLocale = useLocale() === 'ar' ? 'ar' : 'en';
  const router = useRouter();
  const [jobId, setJobId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);
  const handledJobRef = useRef<string | null>(null);
  const job = useJob<{ guideId?: string }>(jobId);

  const worked =
    typeof solved === 'number'
      ? solved
      : typeof workedProp === 'number'
        ? workedProp
        : typeof counts?.solved === 'number'
          ? counts.solved
          : typeof counts?.worked === 'number'
            ? counts.worked
            : 0;
  const notHelped =
    typeof notSolved === 'number'
      ? notSolved
      : typeof not_solved === 'number'
        ? not_solved
        : typeof notHelpedProp === 'number'
          ? notHelpedProp
          : typeof counts?.notSolved === 'number'
            ? counts.notSolved
            : typeof counts?.not_solved === 'number'
              ? counts.not_solved
              : typeof counts?.notHelped === 'number'
                ? counts.notHelped
                : 0;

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
      setError(t('freshError'));
      router.refresh();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [jobId, job.status, job.error, router, t]);

  const requestFresh = async () => {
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
            'x-locale': uiLocale,
          },
          body: JSON.stringify({ fresh: true }),
        },
      );
      const limit = response.ok ? null : await readLimitError(response);
      if (limit) {
        setLimitError(limit);
        setStarting(false);
        return;
      }
      let payload: { jobId?: string; error?: { message?: string } } = {};
      try {
        payload = (await response.json()) as typeof payload;
      } catch {
        payload = {};
      }
      if (!response.ok) {
        setError(t('freshError'));
        setStarting(false);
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
      setError(t('freshError'));
      setStarting(false);
    }
  };

  const busy =
    starting ||
    (jobId !== null &&
      (job.status === null ||
        job.status === 'queued' ||
        job.status === 'running'));

  return (
    <Card padding="md" data-testid="reused-badge">
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-2">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0 text-primary"
          />
          <p className="text-base font-medium text-ink" dir="auto">
            {worked === 0
              ? t('notYet')
              : t('counts', { worked, notHelped })}
          </p>
        </div>
        {label === 'same_type' ? (
          <p className="text-sm text-warning" dir="auto">
            {t('similarModel')}
          </p>
        ) : null}
        {limitError ? <LimitNotice {...limitError} /> : null}
        {error ? (
          <Notice tone="danger" live>
            {error}
          </Notice>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            loading={busy}
            disabled={busy}
            onClick={() => void requestFresh()}
            data-testid="fresh-guide-button"
          >
            <RefreshCw aria-hidden="true" className="h-4 w-4" />
            <span>{t('freshButton')}</span>
          </Button>
          {fixId ? (
            <LinkButton
              href={`/fixes/${encodeURIComponent(fixId)}`}
              variant="quiet"
              data-testid="view-fix-link"
            >
              {t('viewFix')}
            </LinkButton>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
