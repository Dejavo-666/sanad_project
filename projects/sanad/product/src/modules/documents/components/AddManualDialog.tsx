'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Globe, Upload as UploadIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Dialog,
  Field,
  Input,
  Notice,
  StageProgress,
  Tabs,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useJob } from '@/lib/use-job';
import { UploadButton } from '@/modules/uploads/components/UploadButton';
import type { Upload } from '@/modules/uploads/types';
import {
  LimitNotice,
  readLimitError,
  type LimitErrorInfo,
} from '@/modules/plans/components/LimitNotice';
import {
  parseModelsCsv,
  type DocumentView,
  type IngestDocumentResult,
} from '../types';

export type AddManualDialogProps = {
  open: boolean;
  onClose: () => void;
  locale: LocaleCode;
  projectId?: string;
  onCompleted: (document: DocumentView) => void;
};

type ActiveIngest = {
  document: DocumentView;
  jobId: string | null;
  deduplicated: boolean;
  restarted: boolean;
};

const KNOWN_ERROR_CODES = new Set([
  'invalid_url',
  'ssrf_blocked',
  'robots_disallowed',
  'source_access_denied',
  'too_many_redirects',
  'fetch_timeout',
  'fetch_failed',
  'document_too_large',
  'unsupported_type',
  'too_many_pages',
  'pdf_password_protected',
  'pdf_corrupt',
  'empty_document',
  'document_limit_reached',
  'internal',
]);

export function AddManualDialog({
  open,
  onClose,
  locale,
  projectId,
  onCompleted,
}: AddManualDialogProps) {
  const t = useTranslations('documents');

  const [tab, setTab] = useState<'upload' | 'link'>('upload');
  const [url, setUrl] = useState('');
  const [publisher, setPublisher] = useState('');
  const [modelsText, setModelsText] = useState('');
  const [uploadedFile, setUploadedFile] = useState<Upload | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [limitError, setLimitError] = useState<LimitErrorInfo | null>(null);
  const [limitValue, setLimitValue] = useState<number | null>(null);
  const [activeIngest, setActiveIngest] = useState<ActiveIngest | null>(null);
  const [finishedDoc, setFinishedDoc] = useState<DocumentView | null>(null);
  const [failedDocError, setFailedDocError] = useState<string | null>(null);

  const notifiedDocIdRef = useRef<string | null>(null);

  const jobState = useJob<{ documentId?: string }>(activeIngest?.jobId ?? null);

  const resolveErrorCodeText = (code: string | null | undefined): string => {
    if (code && KNOWN_ERROR_CODES.has(code)) {
      if (code === 'too_many_pages') {
        return t('errors.too_many_pages', { maxPages: 1500 });
      }
      if (code === 'document_limit_reached') {
        return t('errors.document_limit_reached', {
          maxDocuments: limitValue ?? limitError?.limit ?? '',
        });
      }
      return t(`errors.${code as 'internal'}`);
    }
    return t('errors.internal');
  };

  useEffect(() => {
    const docId = activeIngest?.document.id;
    const jobId = activeIngest?.jobId;
    if (!docId || !jobId) {
      return;
    }
    if (jobState.status !== 'done' && jobState.status !== 'failed') {
      return;
    }
    if (notifiedDocIdRef.current === `${jobId}:${jobState.status}`) {
      return;
    }
    notifiedDocIdRef.current = `${jobId}:${jobState.status}`;

    let cancelled = false;

    async function refreshAfterJob() {
      try {
        const res = await fetch(`/api/documents/${encodeURIComponent(docId!)}`, {
          cache: 'no-store',
        });
        if (!res.ok || cancelled) {
          if (!cancelled && jobState.status === 'failed') {
            setFailedDocError(t('errors.internal'));
          }
          return;
        }
        const payload = (await res.json()) as { document?: DocumentView };
        if (cancelled || !payload.document) {
          return;
        }

        if (payload.document.status === 'failed') {
          setFailedDocError(resolveErrorCodeText(payload.document.errorCode));
        } else {
          setFinishedDoc(payload.document);
          onCompleted(payload.document);
        }
      } catch {
        if (!cancelled && jobState.status === 'failed') {
          setFailedDocError(t('errors.internal'));
        }
      }
    }

    void refreshAfterJob();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIngest, jobState.status]);

  const resetState = () => {
    setUrl('');
    setPublisher('');
    setModelsText('');
    setUploadedFile(null);
    setSubmitting(false);
    setErrorMessage(null);
    setLimitError(null);
    setActiveIngest(null);
    setFinishedDoc(null);
    setFailedDocError(null);
    notifiedDocIdRef.current = null;
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const readApiError = async (response: Response): Promise<string> => {
    try {
      const payload = (await response.json()) as {
        error?: { message?: string };
      };
      if (payload.error?.message) {
        return payload.error.message;
      }
    } catch {
      // Fall back to generic message.
    }
    return t('errors.internal');
  };

  const startIngest = async (body: Record<string, unknown>) => {
    setErrorMessage(null);
    setLimitError(null);
    setFailedDocError(null);
    setFinishedDoc(null);
    notifiedDocIdRef.current = null;
    setSubmitting(true);

    try {
      const response = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const limit = await readLimitError(response);
        if (limit) {
          setLimitError(limit);
          setLimitValue(limit.limit);
          setSubmitting(false);
          return;
        }
        setErrorMessage(await readApiError(response));
        setSubmitting(false);
        return;
      }

      const result = (await response.json()) as IngestDocumentResult;
      setSubmitting(false);
      setActiveIngest(result);

      if (!result.jobId) {
        if (result.document.status === 'failed') {
          setFailedDocError(resolveErrorCodeText(result.document.errorCode));
        } else {
          setFinishedDoc(result.document);
          onCompleted(result.document);
        }
      }
    } catch {
      setErrorMessage(t('errors.internal'));
      setSubmitting(false);
    }
  };

  const handleSubmitUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!uploadedFile) {
      return;
    }
    await startIngest({
      uploadId: uploadedFile.id,
      publisher: publisher.trim() || null,
      models: parseModelsCsv(modelsText),
      projectId: projectId ?? null,
    });
  };

  const handleSubmitLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (url.trim().length === 0) {
      setErrorMessage(t('errors.invalid_url'));
      return;
    }
    await startIngest({
      url: url.trim(),
      publisher: publisher.trim() || null,
      models: parseModelsCsv(modelsText),
      projectId: projectId ?? null,
    });
  };

  const stageLabel = (() => {
    if (jobState.status === 'done') {
      return t('stages.done');
    }
    switch (jobState.stage) {
      case 'downloading':
        return t('stages.downloading');
      case 'reading':
        return t('stages.reading');
      case 'indexing':
        return t('stages.indexing');
      default:
        return t('stages.queued');
    }
  })();

  const isRunningJob =
    activeIngest !== null &&
    activeIngest.jobId !== null &&
    finishedDoc === null &&
    failedDocError === null;

  const sharedMetaFields = (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label={t('add.publisherLabel')}>
        <Input
          type="text"
          name="publisher"
          value={publisher}
          onChange={(event) => setPublisher(event.target.value)}
          placeholder={t('add.publisherPlaceholder')}
          maxLength={160}
        />
      </Field>

      <Field label={t('add.modelsLabel')} hint={t('add.modelsHint')}>
        <Input
          type="text"
          name="models"
          value={modelsText}
          onChange={(event) => setModelsText(event.target.value)}
          placeholder={t('add.modelsPlaceholder')}
          maxLength={300}
        />
      </Field>
    </div>
  );

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={t('add.dialogTitle')}
      description={t('add.dialogDescription')}
      size="lg"
    >
      <div className="flex flex-col gap-4" data-testid="add-manual-dialog">
        <Notice tone="info" title={t('add.privacyTitle')}>
          {t('add.privacyText')}
        </Notice>

        {limitError ? <LimitNotice {...limitError} /> : null}

        {errorMessage ? (
          <Notice tone="danger" live>
            {errorMessage}
          </Notice>
        ) : null}

        {failedDocError ? (
          <Notice tone="danger" live>
            {failedDocError}
          </Notice>
        ) : null}

        {isRunningJob && activeIngest?.restarted ? (
          <div data-testid="document-ingest-restarted">
            <Notice tone="info" live>
              {t('add.restartedNotice')}
            </Notice>
          </div>
        ) : null}

        {isRunningJob || (finishedDoc !== null && activeIngest?.jobId !== null) ? (
          <div data-testid="document-ingest-progress">
            <StageProgress
              stage={finishedDoc ? t('stages.done') : stageLabel}
              value={finishedDoc ? 100 : jobState.progress}
              detail={finishedDoc ? undefined : t('stages.detail')}
            />
          </div>
        ) : null}

        {finishedDoc ? (
          <div className="flex flex-col gap-3" data-testid="document-ingest-done">
            <Notice tone="success" live>
              {activeIngest?.deduplicated && !activeIngest?.restarted
                ? t('add.duplicateNotice')
                : t('add.doneNotice')}
            </Notice>
            <div className="flex justify-end">
              <Button variant="primary" onClick={handleClose}>
                {t('add.close')}
              </Button>
            </div>
          </div>
        ) : null}

        {!isRunningJob && !finishedDoc ? (
          <Tabs
            label={t('add.tabsLabel')}
            value={tab}
            onValueChange={(next) => {
              if (next === 'upload' || next === 'link') {
                setTab(next);
                setErrorMessage(null);
                setFailedDocError(null);
              }
            }}
            items={[
              {
                id: 'upload',
                label: t('add.uploadTab'),
                content: (
                  <form
                    onSubmit={handleSubmitUpload}
                    className="flex flex-col gap-4"
                    noValidate
                  >
                    <UploadButton
                      kinds={['document']}
                      multiple={false}
                      disabled={submitting}
                      onUploaded={(upload) => {
                        setUploadedFile(upload);
                        setErrorMessage(null);
                      }}
                      onError={(message) => {
                        setErrorMessage(message);
                      }}
                    />

                    {uploadedFile ? (
                      <p
                        className="text-sm font-medium text-success"
                        data-testid="manual-upload-ready"
                      >
                        {t('add.uploadedReady', {
                          name: uploadedFile.originalName,
                        })}{' '}
                        (<Tech>{uploadedFile.originalName}</Tech>)
                      </p>
                    ) : null}

                    {sharedMetaFields}

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        variant="action"
                        loading={submitting}
                        disabled={!uploadedFile || submitting}
                        data-testid="submit-upload-manual"
                      >
                        <UploadIcon
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0"
                        />
                        <span>{t('add.submitUpload')}</span>
                      </Button>
                    </div>
                  </form>
                ),
              },
              {
                id: 'link',
                label: t('add.linkTab'),
                content: (
                  <form
                    onSubmit={handleSubmitLink}
                    className="flex flex-col gap-4"
                    noValidate
                  >
                    <Field
                      label={t('add.urlLabel')}
                      hint={t('add.urlHint')}
                      required
                    >
                      <Input
                        type="url"
                        name="url"
                        dir="ltr"
                        value={url}
                        onChange={(event) => setUrl(event.target.value)}
                        placeholder={t('add.urlPlaceholder')}
                        maxLength={2048}
                      />
                    </Field>

                    {sharedMetaFields}

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        variant="action"
                        loading={submitting}
                        disabled={url.trim().length === 0 || submitting}
                        data-testid="submit-link-manual"
                      >
                        <Globe
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0"
                        />
                        <span>{t('add.submitLink')}</span>
                      </Button>
                    </div>
                  </form>
                ),
              },
            ]}
          />
        ) : null}
      </div>
    </Dialog>
  );
}
