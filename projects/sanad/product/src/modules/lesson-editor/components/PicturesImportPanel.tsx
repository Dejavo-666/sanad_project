'use client';

import { useEffect, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button, Card, Notice, Progress } from '@/components/ui';
import { useRouter } from '@/i18n/navigation';
import type { LessonEditorLocale } from '../types';

export type PictureImportResult = {
  imported: number;
  alreadyImported: number;
  ownerEdited: number;
  stale: number;
  failed: Array<{ lesson?: string; file: string; reason: string }>;
};

export type PictureImportJobState = {
  id: string;
  type?: string;
  status: 'queued' | 'running' | 'done' | 'failed';
  progress: number;
  stageKey?: string | null;
  result?: PictureImportResult | null;
  errorCode?: string | null;
  done?: number;
  total?: number | null;
};

export type PicturesImportState = {
  ready: number;
  job: PictureImportJobState | null;
};

type ImportReasonTranslator = (
  key: string,
  values?: Record<string, string | number>,
) => string;

function localizedFailureReason(reason: string, translate: ImportReasonTranslator): string {
  const parts = reason
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return translate('picturesImport.reasons.generic');
  const translated: string[] = [];
  for (const part of parts) {
    let match = /^must be at most 220 KB \(found (\d+) KB\)$/.exec(part);
    if (match?.[1]) {
      translated.push(
        translate('picturesImport.reasons.tooLarge', {
          size: Number(match[1]),
        }),
      );
      continue;
    }
    match = /^must be exactly 1024 x 768 pixels \(found (\d+) x (\d+)\)$/.exec(part);
    if (match?.[1] && match[2]) {
      translated.push(
        translate('picturesImport.reasons.wrongSize', {
          width: Number(match[1]),
          height: Number(match[2]),
        }),
      );
      continue;
    }
    if (part === 'must not have an alpha channel') {
      translated.push(translate('picturesImport.reasons.alpha'));
      continue;
    }
    if (part === 'must not contain EXIF, XMP or ICC metadata') {
      translated.push(translate('picturesImport.reasons.metadata'));
      continue;
    }
    match = /^must be a WebP file(?: \(found (.+)\))?$/.exec(part);
    if (match) {
      translated.push(
        match[1]
          ? translate('picturesImport.reasons.notWebpFound', { format: match[1] })
          : translate('picturesImport.reasons.notWebp'),
      );
      continue;
    }
    match = /^could not be read as an image \(.*\)$/.exec(part);
    if (match) {
      translated.push(translate('picturesImport.reasons.unreadable'));
      continue;
    }
    if (part === 'The picture file is missing.') {
      translated.push(translate('picturesImport.reasons.missing'));
      continue;
    }
    match = /^The picture file could not be read \(.*\)\.$/.exec(part);
    if (match) {
      translated.push(translate('picturesImport.reasons.readFailed'));
      continue;
    }
    return translate('picturesImport.reasons.generic');
  }
  return translated.join(translate('picturesImport.reasonSeparator'));
}

const FILE_PLACEHOLDER = '\u2060FILE\u2060';

/** `<lesson>/<file>` for a picture's failure, or the file alone (a manifest's own failure already has its path). */
function failurePath(failure: { lesson?: string; file: string }): string {
  return failure.lesson ? `${failure.lesson}/${failure.file}` : failure.file;
}

/** The translated sentence with the left-to-right file path isolated, so it does not scramble inside Arabic text. */
function FailedFileText({ text, path }: { text: string; path: string }) {
  const at = text.indexOf(FILE_PLACEHOLDER);
  if (at === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <bdi dir="ltr" className="break-words">{path}</bdi>
      {text.slice(at + FILE_PLACEHOLDER.length)}
    </>
  );
}

export function PicturesImportPanel({
  ready,
  initialJob,
  locale,
}: {
  ready: number;
  initialJob: PictureImportJobState | null;
  locale: LessonEditorLocale;
}) {
  const t = useTranslations('lessonEditor');
  const translator: ImportReasonTranslator = (key, values) =>
    values ? t(key as never, values as never) : t(key as never);
  const router = useRouter();
  const [job, setJob] = useState<PictureImportJobState | null>(initialJob);
  const [trackedJobId, setTrackedJobId] = useState<string | null>(
    initialJob?.id ?? null,
  );
  const [totalReady, setTotalReady] = useState<number>(
    initialJob?.total ?? ready,
  );
  const [startingImport, setStartingImport] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [summary, setSummary] = useState<PictureImportResult | null>(null);
  const isRunning = job !== null && (job.status === 'queued' || job.status === 'running');

  useEffect(() => {
    if (!trackedJobId) return;
    let cancelled = false;
    const poll = async () => {
      try {
        const response = await fetch('/api/admin/lesson-pictures/import', {
          cache: 'no-store',
          headers: { 'x-locale': locale },
        });
        if (!response.ok) {
          if (!cancelled) {
            setImportError(t('picturesImport.loadFailed'));
            setTrackedJobId(null);
          }
          return;
        }
        const data = (await response.json()) as {
          ready?: number;
          job?: PictureImportJobState | null;
        };
        if (cancelled) return;
        const next = data.job ?? null;
        if (next && next.id === trackedJobId) {
          setJob(next);
          if (typeof next.total === 'number') setTotalReady(next.total);
          if (next.status === 'done') {
            const result = next.result ?? {
              imported: 0,
              alreadyImported: 0,
              ownerEdited: 0,
              stale: 0,
              failed: [],
            };
            setSummary(result);
            setTrackedJobId(null);
            router.refresh();
          } else if (next.status === 'failed') {
            setImportError(t('picturesImport.jobFailed'));
            setTrackedJobId(null);
            router.refresh();
          }
        } else if (!next) {
          setTrackedJobId(null);
        }
      } catch (error) {
        console.error('pictures import status failed', error);
        if (!cancelled) {
          setImportError(t('picturesImport.loadFailed'));
          setTrackedJobId(null);
        }
      }
    };
    void poll();
    const timer = window.setInterval(() => {
      void poll();
    }, 2000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [trackedJobId, locale, router, t]);

  const startImport = async () => {
    setStartingImport(true);
    setImportError(null);
    setSummary(null);
    try {
      const response = await fetch('/api/admin/lesson-pictures/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: '{}',
      });
      if (!response.ok) {
        setImportError(t('picturesImport.startFailed'));
        return;
      }
      const data = (await response.json()) as { jobId?: string };
      if (!data.jobId) {
        setImportError(t('picturesImport.startFailed'));
        return;
      }
      setTotalReady(ready);
      setJob({
        id: data.jobId,
        status: 'queued',
        progress: 0,
        done: 0,
        total: ready,
        result: null,
        errorCode: null,
      });
      setTrackedJobId(data.jobId);
    } catch (error) {
      console.error('pictures import start failed', error);
      setImportError(t('picturesImport.startFailed'));
    } finally {
      setStartingImport(false);
    }
  };

  const doneCount =
    job?.done ??
    (job && totalReady > 0
      ? Math.min(totalReady, Math.round((job.progress / 100) * totalReady))
      : 0);
  const totalCount = typeof job?.total === 'number' ? job.total : totalReady;
  const failedFiles = summary?.failed ?? [];
  const summaryParts = summary
    ? [
        t('picturesImport.summaryAdded', { count: summary.imported }),
        ...(summary.ownerEdited > 0
          ? [t('picturesImport.summaryKept', { count: summary.ownerEdited })]
          : []),
        ...(summary.stale > 0
          ? [t('picturesImport.summaryStale', { count: summary.stale })]
          : []),
      ]
    : [];
  const showPanel = ready > 0 || isRunning || summary !== null || importError !== null;

  if (!showPanel) return null;

  return (
    <Card padding="md" className="flex flex-col gap-3" data-testid="pictures-import-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          {ready > 0 ? (
            <p data-testid="pictures-import-ready" className="text-base font-semibold text-ink">
              {t('picturesImport.ready', { count: ready })}
            </p>
          ) : null}
          {isRunning ? (
            <p data-testid="pictures-import-progress-text" className="text-sm text-muted">
              {t('picturesImport.progress', {
                done: doneCount,
                total: totalCount,
              })}
            </p>
          ) : null}
        </div>
        {!isRunning && ready > 0 ? (
          <Button
            type="button"
            variant="action"
            loading={startingImport}
            data-testid="pictures-import-button"
            onClick={() => void startImport()}
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span>
              {startingImport
                ? t('picturesImport.adding')
                : t('picturesImport.addButton')}
            </span>
          </Button>
        ) : null}
      </div>
      {isRunning ? (
        <div data-testid="pictures-import-progress">
          <Progress
            value={job?.progress ?? 0}
            label={t('picturesImport.progressLabel')}
          />
        </div>
      ) : null}
      {importError ? (
        <Notice tone="danger" live>
          {importError}
        </Notice>
      ) : null}
      {summary ? (
        <Notice tone="success" live>
          <p data-testid="pictures-import-summary">{summaryParts.join(' ')}</p>
        </Notice>
      ) : null}
      {failedFiles.length > 0 ? (
        <Notice tone="danger" live title={t('picturesImport.errorsTitle')}>
          <ul className="flex flex-col gap-1">
            {failedFiles.map((failure, index) => (
              <li
                key={`${failure.lesson ?? ''}/${failure.file}-${index}`}
                className="flex flex-col gap-0.5"
                dir="auto"
              >
                <span>
                  <FailedFileText
                    text={t('picturesImport.fileFailed', { file: FILE_PLACEHOLDER })}
                    path={failurePath(failure)}
                  />
                </span>
                <span className="break-words text-xs text-muted">
                  {localizedFailureReason(failure.reason, translator)}
                </span>
              </li>
            ))}
          </ul>
        </Notice>
      ) : null}
    </Card>
  );
}
