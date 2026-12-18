'use client';

import { useEffect, useRef, useState } from 'react';
import { Languages } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, Notice, StageProgress } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import { useJob } from '@/lib/use-job';

export type GuideLanguageSwitchProps = {
  projectId: string;
  currentLocale: LocaleCode;
  disabled?: boolean;
};

type TranslateResponse = {
  status?: 'active' | 'switched' | 'queued';
  guideId?: string;
  jobId?: string;
  error?: { code?: string; message?: string };
};

export function GuideLanguageSwitch({
  projectId,
  currentLocale,
  disabled = false,
}: GuideLanguageSwitchProps) {
  const t = useTranslations('regions');
  const uiLocale = useLocale();
  const router = useRouter();
  const targetLocale: LocaleCode = currentLocale === 'ar' ? 'en' : 'ar';
  const [jobId, setJobId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handledJobRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);
  const job = useJob<{ guideId?: string }>(jobId);

  const label =
    targetLocale === 'ar'
      ? t('languageSwitch.toArabic')
      : t('languageSwitch.toEnglish');

  useEffect(() => {
    if (!jobId) {
      return;
    }
    if (job.status !== 'done' && job.status !== 'failed') {
      return;
    }
    const key = `${jobId}:${job.status}`;
    if (handledJobRef.current === key) {
      return;
    }
    handledJobRef.current = key;
    const timer = window.setTimeout(() => {
      if (job.status === 'done') {
        setJobId(null);
        setBusy(false);
        setError(null);
        inFlightRef.current = false;
        router.refresh();
        return;
      }
      setJobId(null);
      setBusy(false);
      inFlightRef.current = false;
      setError(t('languageSwitch.failed'));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [jobId, job.status, router, t]);

  const handleClick = async () => {
    if (disabled || busy || inFlightRef.current) {
      return;
    }
    inFlightRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/translate/guide', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': uiLocale === 'ar' ? 'ar' : 'en',
        },
        body: JSON.stringify({ projectId, targetLocale }),
      });
      let payload: TranslateResponse = {};
      try {
        payload = (await response.json()) as TranslateResponse;
      } catch {
        payload = {};
      }
      if (!response.ok) {
        const code = payload.error?.code;
        if (code === 'rate_limited') {
          setError(t('languageSwitch.rateLimited'));
        } else if (code === 'ai_unavailable' || code === 'budget_reached') {
          setError(t('languageSwitch.unavailable'));
        } else {
          setError(payload.error?.message ?? t('languageSwitch.failed'));
        }
        setBusy(false);
        inFlightRef.current = false;
        return;
      }
      if (payload.status === 'active' || payload.status === 'switched') {
        setBusy(false);
        inFlightRef.current = false;
        router.refresh();
        return;
      }
      if (payload.jobId) {
        handledJobRef.current = null;
        setJobId(payload.jobId);
        return;
      }
      setBusy(false);
      inFlightRef.current = false;
    } catch {
      setError(t('languageSwitch.failed'));
      setBusy(false);
      inFlightRef.current = false;
    }
  };

  const running =
    busy ||
    (jobId !== null &&
      (job.status === null || job.status === 'queued' || job.status === 'running'));

  return (
    <div className="flex flex-col items-start gap-2" data-testid="guide-language-control">
      <Button
        variant="secondary"
        loading={running}
        disabled={disabled || running}
        onClick={() => void handleClick()}
        data-testid="guide-language-switch"
      >
        <Languages aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span>{running ? t('languageSwitch.switching') : label}</span>
      </Button>
      {running && jobId ? (
        <div className="w-full min-w-[12rem]" data-testid="guide-language-progress">
          <StageProgress
            stage={t('languageSwitch.switching')}
            value={Math.max(5, job.progress)}
          />
        </div>
      ) : null}
      {error ? (
        <div data-testid="guide-language-error">
          <Notice tone="danger" live>
            {error}
          </Notice>
        </div>
      ) : null}
    </div>
  );
}

export default GuideLanguageSwitch;
