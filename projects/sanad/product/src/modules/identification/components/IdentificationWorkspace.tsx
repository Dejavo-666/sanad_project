'use client';

/* eslint-disable @next/next/no-img-element */
// Project photos are served from the authenticated /api/uploads routes.

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Camera,
  Check,
  CircleAlert,
  Pencil,
  RotateCw,
  TriangleAlert,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  Confidence,
  Dialog,
  Field,
  Input,
  Notice,
  Section,
  StageProgress,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import { useJob } from '@/lib/use-job';
import {
  PhotoViewer,
  type PhotoViewerImage,
} from '@/modules/uploads/components/PhotoViewer';
import { UploadButton } from '@/modules/uploads/components/UploadButton';
import type { Upload } from '@/modules/uploads/types';
import type { AiStatus } from '@/server/ai/types';
import { maskIdentificationText } from '../normalize';
import type {
  AttributeKey,
  IdentificationNeeded,
  IdentificationRecordView,
  MeasurementView,
} from '../types';
import { AttributeTable } from './AttributeTable';
import {
  InlineMeasurementForm,
  MeasurementPanel,
  type AddMeasurementResult,
} from './MeasurementPanel';

const KNOWN_STAGES = new Set([
  'queued',
  'readingLabel',
  'matchingItem',
  'checkingResult',
  'savingResult',
  'done',
]);

type ConfirmPayload = {
  candidateName?: string;
  candidateIndex?: number;
  attributes?: Array<{
    key?: AttributeKey;
    label?: string;
    value: string;
  }>;
};

type CorrectionRow = {
  key: AttributeKey;
  label: string;
  value: string;
  originalValue: string;
};

export type IdentificationWorkspaceProps = {
  projectId: string;
  locale: LocaleCode;
  aiStatus: AiStatus;
  initialLatest: IdentificationRecordView | null;
  initialVersions: IdentificationRecordView[];
  initialMeasurements: MeasurementView[];
  initialConfirmedId: string | null;
  initialPhotos: Upload[];
  /**
   * Changes whenever the server's identification data changes. The workspace takes the new server data in place
   * of its own copy, but keeps what the person has open (the photo panel, dialogs, messages), so a page refresh
   * after a run never closes a panel they are using.
   */
  dataKey: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function readJsonRecord(response: Response): Promise<Record<string, unknown>> {
  try {
    const parsed: unknown = await response.json();
    return isRecord(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function errorMessageFromRecord(
  record: Record<string, unknown>,
  fallback: string,
): string {
  const error = record.error;
  if (isRecord(error) && typeof error.message === 'string') {
    return error.message;
  }
  return fallback;
}

async function readErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  const record = await readJsonRecord(response);
  return errorMessageFromRecord(record, fallback);
}

function needsDoubtConfirmation(record: Record<string, unknown>): boolean {
  const error = record.error;
  if (!isRecord(error)) {
    return false;
  }
  const details = error.details;
  if (!isRecord(details)) {
    return false;
  }
  return details.requiresDoubtConfirmation === true;
}

export function IdentificationWorkspace({
  projectId,
  locale,
  aiStatus,
  initialLatest,
  initialVersions,
  initialMeasurements,
  initialConfirmedId,
  initialPhotos,
  dataKey,
}: IdentificationWorkspaceProps) {
  const t = useTranslations('identification');
  const router = useRouter();

  const [latest, setLatest] = useState<IdentificationRecordView | null>(
    initialLatest,
  );
  const [versions, setVersions] =
    useState<IdentificationRecordView[]>(initialVersions);
  const [measurements, setMeasurements] =
    useState<MeasurementView[]>(initialMeasurements);
  const [photos, setPhotos] = useState<Upload[]>(initialPhotos);
  const [confirmedId, setConfirmedId] = useState<string | null>(
    initialConfirmedId,
  );
  const [syncedDataKey, setSyncedDataKey] = useState(dataKey);
  if (syncedDataKey !== dataKey) {
    // New server data after a page refresh: take it in during render (no effect, no remount).
    setSyncedDataKey(dataKey);
    setLatest(initialLatest);
    setVersions(initialVersions);
    setMeasurements(initialMeasurements);
    setPhotos(initialPhotos);
    setConfirmedId(initialConfirmedId);
  }

  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showUploader, setShowUploader] = useState(false);
  const [photoTriggerCount, setPhotoTriggerCount] = useState(0);
  const uploadPanelRef = useRef<HTMLDivElement | null>(null);

  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<ConfirmPayload | null>(
    null,
  );
  const [doubtOpen, setDoubtOpen] = useState(false);
  const [othersOpen, setOthersOpen] = useState(false);
  const [selectedOther, setSelectedOther] = useState(0);
  const [correctOpen, setCorrectOpen] = useState(false);
  const [correctionRows, setCorrectionRows] = useState<CorrectionRow[]>([]);

  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  const handledJobRef = useRef<string | null>(null);
  const jobState = useJob<{ identificationId?: string }>(activeJobId);

  useEffect(() => {
    if (photoTriggerCount === 0) {
      return;
    }
    const root = uploadPanelRef.current;
    if (!root) {
      return;
    }
    const cameraInput = root.querySelector<HTMLInputElement>(
      '[data-testid="upload-camera-input"]',
    );
    const fileInput = root.querySelector<HTMLInputElement>(
      '[data-testid="upload-file-input"]',
    );
    (cameraInput ?? fileInput)?.click();
  }, [photoTriggerCount]);

  const refreshFromServer = useCallback(async (): Promise<boolean> => {
    try {
      const response = await fetch(`/api/projects/${projectId}/identify`, {
        method: 'GET',
        cache: 'no-store',
        headers: { 'x-locale': locale },
      });
      if (!response.ok) {
        return false;
      }
      const payload = await readJsonRecord(response);
      const nextLatest = payload.latest;
      if (nextLatest === null || isRecord(nextLatest)) {
        setLatest(nextLatest as IdentificationRecordView | null);
      }
      if (Array.isArray(payload.versions)) {
        setVersions(payload.versions as IdentificationRecordView[]);
      }
      if (Array.isArray(payload.measurements)) {
        setMeasurements(payload.measurements as MeasurementView[]);
      }
      if (typeof payload.confirmedId === 'string' || payload.confirmedId === null) {
        setConfirmedId(payload.confirmedId as string | null);
      }
      return true;
    } catch {
      return false;
    }
  }, [locale, projectId]);

  const startRun = useCallback(async (): Promise<boolean> => {
    if (activeJobId !== null || starting) {
      return false;
    }
    setStarting(true);
    setRunError(null);
    try {
      const response = await fetch(`/api/projects/${projectId}/identify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({}),
      });
      if (!response.ok) {
        setRunError(await readErrorMessage(response, t('failed.fallback')));
        return false;
      }
      const payload = await readJsonRecord(response);
      if (typeof payload.jobId !== 'string' || payload.jobId.length === 0) {
        setRunError(t('failed.fallback'));
        return false;
      }
      handledJobRef.current = null;
      setActiveJobId(payload.jobId);
      return true;
    } catch {
      setRunError(t('failed.fallback'));
      return false;
    } finally {
      setStarting(false);
    }
  }, [activeJobId, locale, projectId, starting, t]);

  useEffect(() => {
    if (!activeJobId || handledJobRef.current === activeJobId) {
      return;
    }
    if (jobState.status === 'done') {
      handledJobRef.current = activeJobId;
      void (async () => {
        await refreshFromServer();
        setActiveJobId(null);
        router.refresh();
      })();
    } else if (jobState.status === 'failed') {
      handledJobRef.current = activeJobId;
      void Promise.resolve().then(() => {
        setActiveJobId(null);
        setRunError(t('failed.fallback'));
      });
    }
  }, [
    activeJobId,
    jobState.status,
    refreshFromServer,
    router,
    t,
  ]);

  const handleUploaded = async (upload: Upload) => {
    setUploadError(null);
    setRunError(null);
    setUploading(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/uploads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify({ uploadIds: [upload.id] }),
      });
      if (!response.ok) {
        setUploadError(await readErrorMessage(response, t('errors.uploadFailed')));
        return;
      }
      setPhotos((current) =>
        current.some((photo) => photo.id === upload.id)
          ? current
          : [...current, upload],
      );
      setShowUploader(false);
      await startRun();
    } catch {
      setUploadError(t('errors.uploadFailed'));
    } finally {
      setUploading(false);
    }
  };

  const sendConfirm = async (
    payload: ConfirmPayload,
    confirmDespiteDoubt: boolean,
  ) => {
    if (!latest || confirming) {
      return;
    }
    setConfirming(true);
    setConfirmError(null);
    try {
      const body: Record<string, unknown> = { ...payload };
      if (confirmDespiteDoubt) {
        body.confirmedWithDoubt = true;
      }
      const response = await fetch(
        `/api/projects/${projectId}/identifications/${latest.id}/confirm`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify(body),
        },
      );
      if (!response.ok) {
        const record = await readJsonRecord(response);
        if (response.status === 409 && needsDoubtConfirmation(record)) {
          setPendingConfirm(payload);
          setDoubtOpen(true);
          setConfirming(false);
          return;
        }
        setConfirmError(errorMessageFromRecord(record, t('errors.generic')));
        setConfirming(false);
        return;
      }
      const record = await readJsonRecord(response);
      const identification = record.identification;
      if (isRecord(identification)) {
        setLatest(identification as unknown as IdentificationRecordView);
      }
      setConfirmedId(latest.id);
      setDoubtOpen(false);
      setOthersOpen(false);
      setCorrectOpen(false);
      setPendingConfirm(null);
      await refreshFromServer();
      router.refresh();
    } catch {
      setConfirmError(t('errors.generic'));
    } finally {
      setConfirming(false);
    }
  };

  const requestConfirm = (payload: ConfirmPayload) => {
    void sendConfirm(payload, false);
  };

  const openOthers = () => {
    if (!latest) {
      return;
    }
    const firstAlternative = latest.result.candidates.length > 1 ? 1 : 0;
    setSelectedOther(firstAlternative);
    setConfirmError(null);
    setOthersOpen(true);
  };

  const openCorrection = () => {
    if (!latest) {
      return;
    }
    setCorrectionRows(
      latest.result.attributes.map((attribute) => ({
        key: attribute.key,
        label: attribute.label,
        value: attribute.value,
        originalValue: attribute.value,
      })),
    );
    setConfirmError(null);
    setCorrectOpen(true);
  };

  const saveCorrections = () => {
    const changes = correctionRows
      .filter((row) => row.value.trim() !== row.originalValue.trim())
      .map((row) => ({
        key: row.key,
        label: row.label,
        value: row.value.trim(),
      }))
      .filter((row) => row.value.length > 0);

    if (changes.length === 0) {
      setCorrectOpen(false);
      return;
    }
    setCorrectOpen(false);
    requestConfirm({ attributes: changes });
  };

  const addMeasurement = async (input: {
    name: string;
    value: string;
    unit: string;
  }): Promise<AddMeasurementResult> => {
    try {
      const response = await fetch(`/api/projects/${projectId}/measurements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-locale': locale,
        },
        body: JSON.stringify(input),
      });
      if (!response.ok) {
        return {
          ok: false,
          error: await readErrorMessage(response, t('measurements.addFailed')),
        };
      }
      const payload = await readJsonRecord(response);
      const measurement = payload.measurement;
      if (!isRecord(measurement)) {
        return { ok: false, error: t('measurements.addFailed') };
      }
      setMeasurements((current) => [
        ...current,
        measurement as unknown as MeasurementView,
      ]);
      if (latest) {
        await startRun();
      }
      return { ok: true };
    } catch {
      return { ok: false, error: t('measurements.addFailed') };
    }
  };

  const removeMeasurement = async (id: string): Promise<boolean> => {
    try {
      const response = await fetch(
        `/api/projects/${projectId}/measurements/${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: { 'x-locale': locale },
        },
      );
      if (!response.ok) {
        return false;
      }
      setMeasurements((current) =>
        current.filter((measurement) => measurement.id !== id),
      );
      return true;
    } catch {
      return false;
    }
  };

  const labelPhotoIndexes = new Set<number>();
  if (latest) {
    for (const attribute of latest.result.attributes) {
      if (
        attribute.basis === 'read_from_label' &&
        typeof attribute.uploadIndex === 'number' &&
        attribute.uploadIndex >= 0
      ) {
        labelPhotoIndexes.add(attribute.uploadIndex);
      }
    }
  }

  const viewerImages: PhotoViewerImage[] = photos.map((photo, index) => ({
    id: photo.id,
    src: photo.url,
    alt: t('photos.alt', { number: String(index + 1) }),
    caption: photo.originalName,
    width: photo.width,
    height: photo.height,
  }));

  const waiting = activeJobId !== null;
  const stageKey =
    jobState.stage && KNOWN_STAGES.has(jobState.stage)
      ? jobState.stage
      : 'queued';
  const stageLabel = t(`waiting.${stageKey}`);
  const isConfirmed = Boolean(latest && latest.status === 'confirmed');
  const bestCandidate = latest?.result.candidates[0] ?? null;
  const alternatives = latest ? latest.result.candidates.slice(1) : [];

  return (
    <div
      data-testid="identification-section"
      data-confirmed-id={confirmedId ?? undefined}
    >
      <Section
        id="project-identification"
        title={t('section.title')}
        description={t('section.description')}
      >
        <div className="flex flex-col gap-4">
          {!aiStatus.available ? (
            <Notice
              tone="warning"
              title={t('aiUnavailable.title')}
            >
              {aiStatus.reason === 'budget_reached'
                ? t('aiUnavailable.budgetReached')
                : t('aiUnavailable.noKey')}
            </Notice>
          ) : null}

          {runError ? (
            <Notice
              tone="danger"
              live
              title={t('failed.title')}
              action={
                aiStatus.available ? (
                  <Button
                    type="button"
                    variant="action"
                    loading={starting}
                    onClick={() => {
                      void startRun();
                    }}
                    data-testid="identification-retry-button"
                  >
                    <RotateCw aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span>{t('failed.retry')}</span>
                  </Button>
                ) : undefined
              }
            >
              {runError}
            </Notice>
          ) : null}

          {waiting ? (
            <div data-testid="identification-waiting">
              <StageProgress
                stage={stageLabel}
                value={jobState.progress > 0 ? jobState.progress : 10}
                detail={t('waiting.detail')}
              />
            </div>
          ) : null}

          {!latest ? (
            <Card padding="md" data-testid="identification-empty">
              <div className="flex flex-col items-start gap-3">
                <h3 className="text-lg font-semibold text-ink">
                  {t('empty.title')}
                </h3>
                <p className="max-w-[68ch] text-base text-muted">
                  {t('empty.text')}
                </p>
                {aiStatus.available ? (
                  <Button
                    type="button"
                    variant="action"
                    loading={starting}
                    disabled={waiting}
                    onClick={() => {
                      void startRun();
                    }}
                    data-testid="identification-start-button"
                  >
                    <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
                    <span>
                      {starting ? t('empty.starting') : t('empty.start')}
                    </span>
                  </Button>
                ) : null}
              </div>
            </Card>
          ) : (
            <div className="flex flex-col gap-4" data-testid="identification-result">
              {confirmError ? (
                <Notice tone="danger" live title={t('errors.generic')}>
                  {confirmError}
                </Notice>
              ) : null}

              {bestCandidate ? (
                <Card
                  padding="lg"
                  data-testid="identification-best-candidate"
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                          {t('bestHeading')}
                        </p>
                        <h3 className="mt-1 text-xl font-semibold break-words text-ink">
                          {bestCandidate.name}
                        </h3>
                      </div>
                      <div className="flex flex-col items-start gap-1 sm:items-end">
                        <span className="text-xs font-medium text-muted">
                          {t('confidenceLabel')}
                        </span>
                        <span data-testid="identification-confidence">
                          <Confidence
                            value={bestCandidate.confidence}
                            confirmed={isConfirmed}
                          />
                        </span>
                      </div>
                    </div>

                    {latest.result.safetyNow ? (
                      <Notice tone="warning" title={t('safetyLabel')}>
                        {maskIdentificationText(
                          latest.result.safetyNow,
                          latest.result,
                        )}
                      </Notice>
                    ) : null}

                    {!latest.result.enoughToProceed &&
                    latest.result.reasonIfNot ? (
                      <Notice
                        tone="warning"
                        title={t('doubtReasonLabel')}
                      >
                        {maskIdentificationText(
                          latest.result.reasonIfNot,
                          latest.result,
                        )}
                      </Notice>
                    ) : null}

                    {isConfirmed ? (
                      <Notice
                        tone="success"
                        title={t('actions.confirmedTitle')}
                      >
                        {latest.result.confirmedWithDoubt
                          ? t('actions.confirmedWithDoubtText')
                          : t('actions.confirmedText')}
                      </Notice>
                    ) : null}

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {bestCandidate.reasons.length > 0 ? (
                        <div>
                          <h4 className="text-sm font-semibold text-ink">
                            {t('reasonsHeading')}
                          </h4>
                          <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                            {bestCandidate.reasons.map((reason, index) => (
                              <li key={`${reason}-${index}`}>
                                {maskIdentificationText(
                                  reason,
                                  latest.result,
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      {bestCandidate.against.length > 0 ? (
                        <div>
                          <h4 className="text-sm font-semibold text-ink">
                            {t('againstHeading')}
                          </h4>
                          <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                            {bestCandidate.against.map((point, index) => (
                              <li key={`${point}-${index}`}>
                                <span className="inline-flex items-start gap-1.5">
                                  <CircleAlert
                                    aria-hidden="true"
                                    className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                                  />
                                  <span>
                                    {maskIdentificationText(
                                      point,
                                      latest.result,
                                    )}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>

                    <div
                      className="flex flex-wrap gap-2"
                      data-testid="identification-actions"
                    >
                      {!isConfirmed ? (
                        <>
                          <Button
                            type="button"
                            variant="action"
                            loading={confirming}
                            onClick={() => requestConfirm({})}
                            data-testid="identification-confirm-button"
                          >
                            <Check
                              aria-hidden="true"
                              className="h-4 w-4 shrink-0"
                            />
                            <span>
                              {confirming
                                ? t('actions.confirming')
                                : t('actions.yes')}
                            </span>
                          </Button>
                          {alternatives.length > 0 ? (
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={openOthers}
                              data-testid="identification-others-button"
                            >
                              <span>{t('actions.others')}</span>
                            </Button>
                          ) : null}
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={openCorrection}
                            data-testid="identification-correct-button"
                          >
                            <Pencil
                              aria-hidden="true"
                              className="h-4 w-4 shrink-0"
                            />
                            <span>{t('actions.correct')}</span>
                          </Button>
                        </>
                      ) : null}
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => {
                          setShowUploader((open) => !open);
                        }}
                        data-testid="identification-try-again-button"
                      >
                        <Camera
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0"
                        />
                        <span>{t('actions.tryAgain')}</span>
                      </Button>
                    </div>

                    {showUploader ? (
                      <div
                        ref={uploadPanelRef}
                        data-testid="identification-upload-panel"
                      >
                        <UploadButton
                          kinds={['image']}
                          multiple={false}
                          disabled={
                            uploading || waiting || !aiStatus.available
                          }
                          onUploaded={(upload) => {
                            void handleUploaded(upload);
                          }}
                          onError={(message) => {
                            setUploadError(message);
                          }}
                        />
                        {uploading ? (
                          <p className="mt-2 text-sm text-muted">
                            {t('needed.uploading')}
                          </p>
                        ) : null}
                      </div>
                    ) : null}

                    {uploadError ? (
                      <Notice tone="danger" live>
                        {uploadError}
                      </Notice>
                    ) : null}
                  </div>
                </Card>
              ) : null}

              {latest.result.needed.length > 0 ? (
                <Card padding="md" data-testid="identification-needed">
                  <h3 className="text-base font-semibold text-ink">
                    {t('needed.heading')}
                  </h3>
                  <ul className="mt-3 flex flex-col gap-3">
                    {latest.result.needed.map(
                      (item: IdentificationNeeded, index: number) => (
                        <li
                          key={`${item.what}-${index}`}
                          className="rounded-control border border-line bg-page p-3"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="neutral">
                              {t(`needed.how.${item.how}`)}
                            </Badge>
                            <p className="text-sm font-semibold break-words text-ink">
                              {item.what}
                            </p>
                          </div>
                          {item.why ? (
                            <p className="mt-1 text-sm text-muted">
                              {item.why}
                            </p>
                          ) : null}
                          {item.example ? (
                            <p className="mt-1 text-xs text-muted">
                              {t('needed.example', {
                                example: maskIdentificationText(
                                  item.example,
                                  latest.result,
                                ),
                              })}
                            </p>
                          ) : null}
                          {item.separates.length > 0 ? (
                            <p className="mt-1 text-xs text-muted">
                              {t('needed.separates', {
                                items: item.separates
                                  .map((value) =>
                                    maskIdentificationText(
                                      value,
                                      latest.result,
                                    ),
                                  )
                                  .join(', '),
                              })}
                            </p>
                          ) : null}

                          {item.how === 'photo' && aiStatus.available ? (
                            <div className="mt-3">
                              <Button
                                type="button"
                                variant="secondary"
                                disabled={uploading || waiting}
                                onClick={() => {
                                  setShowUploader(true);
                                  setPhotoTriggerCount((count) => count + 1);
                                }}
                                data-testid="identification-needed-photo-button"
                              >
                                <Camera
                                  aria-hidden="true"
                                  className="h-4 w-4 shrink-0"
                                />
                                <span>{t('needed.takePhoto')}</span>
                              </Button>
                            </div>
                          ) : null}

                          {item.how === 'measurement' ? (
                            <InlineMeasurementForm
                              name={item.what}
                              onSubmit={(value, unit) =>
                                addMeasurement({
                                  name: item.what,
                                  value,
                                  unit,
                                })
                              }
                            />
                          ) : null}
                        </li>
                      ),
                    )}
                  </ul>
                </Card>
              ) : null}

              {alternatives.length > 0 ? (
                <Card padding="md" data-testid="identification-alternatives">
                  <h3 className="text-base font-semibold text-ink">
                    {t('alternativesHeading')}
                  </h3>
                  <ul className="mt-3 flex flex-col gap-3">
                    {alternatives.map((candidate, index) => (
                      <li
                        key={`${candidate.name}-${index}`}
                        className="flex flex-col gap-2 rounded-control border border-line bg-page p-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <p className="text-sm font-semibold break-words text-ink">
                            {maskIdentificationText(
                              candidate.name,
                              latest.result,
                            )}
                          </p>
                          <Confidence value={candidate.confidence} />
                        </div>
                        {candidate.reasons.length > 0 ? (
                          <p className="text-sm text-muted">
                            {candidate.reasons
                              .map((reason) =>
                                maskIdentificationText(reason, latest.result),
                              )
                              .join(' · ')}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </Card>
              ) : null}

              <AttributeTable result={latest.result} />

              {latest.result.possibleFaults.length > 0 ? (
                <Card padding="md" data-testid="identification-faults">
                  <h3 className="text-base font-semibold text-ink">
                    {t('faults.heading')}
                  </h3>
                  <ul className="mt-3 flex flex-col gap-2">
                    {latest.result.possibleFaults.map((fault, index) => (
                      <li
                        key={`${fault.fault}-${index}`}
                        className="rounded-control border border-line bg-page p-3"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            tone={
                              fault.likelihood === 'high'
                                ? 'warning'
                                : fault.likelihood === 'medium'
                                  ? 'info'
                                  : 'neutral'
                            }
                            icon={
                              fault.likelihood === 'high' ? (
                                <TriangleAlert className="h-3.5 w-3.5" />
                              ) : undefined
                            }
                          >
                            {t(`faults.likelihood.${fault.likelihood}`)}
                          </Badge>
                          <p className="text-sm font-medium text-ink">
                            {maskIdentificationText(
                              fault.fault,
                              latest.result,
                            )}
                          </p>
                        </div>
                        {fault.signs.length > 0 ? (
                          <p className="mt-1 text-xs text-muted">
                            <span className="font-medium text-ink">
                              {t('faults.signs')}:{' '}
                            </span>
                            {fault.signs
                              .map((sign) =>
                                maskIdentificationText(sign, latest.result),
                              )
                              .join(' · ')}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </Card>
              ) : null}

              <MeasurementPanel
                measurements={measurements}
                onAdd={addMeasurement}
                onRemove={removeMeasurement}
              />

              <Card padding="md" data-testid="identification-photos">
                <h3 className="text-base font-semibold text-ink">
                  {t('photos.heading')}
                </h3>
                {photos.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">
                    {t('photos.noPhotos')}
                  </p>
                ) : (
                  <ul
                    className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
                    data-testid="identification-photo-strip"
                  >
                    {photos.map((photo, index) => {
                      const hasLabel = labelPhotoIndexes.has(index);
                      return (
                        <li
                          key={photo.id}
                          className="overflow-hidden rounded-card border border-line bg-card"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setViewerIndex(index);
                              setViewerOpen(true);
                            }}
                            aria-label={t('photos.open', {
                              number: String(index + 1),
                            })}
                            className="block aspect-square w-full cursor-pointer overflow-hidden bg-page"
                          >
                            <img
                              src={photo.thumbUrl ?? photo.url}
                              alt={t('photos.alt', {
                                number: String(index + 1),
                              })}
                              width={400}
                              height={400}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </button>
                          {hasLabel ? (
                            <div className="border-t border-line p-2">
                              <Badge tone="info">{t('photos.markLabel')}</Badge>
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>

              <details
                data-testid="identification-versions"
                className="rounded-card border border-line bg-card p-4"
              >
                <summary className="cursor-pointer text-sm font-semibold text-ink">
                  {t('versions.heading')} ({versions.length})
                </summary>
                {versions.length === 0 ? (
                  <p className="mt-3 text-sm text-muted">
                    {t('versions.empty')}
                  </p>
                ) : (
                  <ul className="mt-3 flex flex-col gap-2">
                    {versions.map((version) => {
                      const best = version.result.candidates[0];
                      const statusLabel =
                        version.status === 'confirmed'
                          ? version.result.confirmedWithDoubt
                            ? t('versions.confirmedDoubt')
                            : t('versions.confirmed')
                          : version.status === 'rejected'
                            ? t('versions.rejected')
                            : t('versions.proposed');
                      return (
                        <li
                          key={version.id}
                          className="flex flex-col gap-1 rounded-control border border-line bg-page p-3 text-sm"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-medium text-ink">
                              {t('versions.version', {
                                version: String(version.version),
                              })}
                            </span>
                            <Badge
                              tone={
                                version.status === 'confirmed'
                                  ? 'success'
                                  : version.status === 'rejected'
                                    ? 'neutral'
                                    : 'info'
                              }
                            >
                              {statusLabel}
                            </Badge>
                          </div>
                          {best ? (
                            <p className="text-muted">
                              {t('versions.best', {
                                name: best.name,
                                confidence: String(best.confidence),
                              })}
                            </p>
                          ) : null}
                          <p className="text-xs text-muted">
                            <Tech>{version.createdAt.slice(0, 10)}</Tech>
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </details>
            </div>
          )}
        </div>
      </Section>

      {photos.length > 0 ? (
        <PhotoViewer
          open={viewerOpen}
          onClose={() => setViewerOpen(false)}
          images={viewerImages}
          initialIndex={viewerIndex}
          index={viewerIndex}
          onIndexChange={setViewerIndex}
          overlay={
            labelPhotoIndexes.has(viewerIndex) ? (
              <div className="absolute start-3 top-3">
                <Badge tone="info">{t('photos.markLabel')}</Badge>
              </div>
            ) : null
          }
        />
      ) : null}

      <Dialog
        open={doubtOpen}
        onClose={() => {
          setDoubtOpen(false);
          setPendingConfirm(null);
        }}
        title={t('doubtDialog.title')}
        description={t('doubtDialog.description')}
        size="md"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setDoubtOpen(false);
                setPendingConfirm(null);
              }}
            >
              <span>{t('doubtDialog.cancel')}</span>
            </Button>
            <Button
              type="button"
              variant="action"
              loading={confirming}
              onClick={() => {
                void sendConfirm(pendingConfirm ?? {}, true);
              }}
              data-testid="identification-doubt-confirm-button"
            >
              <span>{t('doubtDialog.confirm')}</span>
            </Button>
          </>
        }
      >
        {confirmError ? (
          <p role="alert" className="text-sm text-danger">
            {confirmError}
          </p>
        ) : null}
      </Dialog>

      <Dialog
        open={othersOpen}
        onClose={() => setOthersOpen(false)}
        title={t('othersDialog.title')}
        description={t('othersDialog.description')}
        size="md"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOthersOpen(false)}
            >
              <span>{t('othersDialog.cancel')}</span>
            </Button>
            <Button
              type="button"
              variant="action"
              loading={confirming}
              onClick={() => {
                requestConfirm({ candidateIndex: selectedOther });
              }}
              data-testid="identification-others-confirm"
            >
              <span>{t('othersDialog.confirm')}</span>
            </Button>
          </>
        }
      >
        <div data-testid="identification-others-dialog" className="flex flex-col gap-3">
          {latest?.result.candidates.map((candidate, index) => {
            if (index === 0) {
              return null;
            }
            return (
              <label
                key={`${candidate.name}-${index}`}
                className="flex cursor-pointer items-start gap-3 rounded-control border border-line bg-card p-3"
              >
                <input
                  type="radio"
                  name="identification-other-candidate"
                  value={String(index)}
                  checked={selectedOther === index}
                  onChange={() => setSelectedOther(index)}
                  className="mt-1 h-4 w-4 accent-primary"
                />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-sm font-semibold break-words text-ink">
                    {candidate.name}
                  </span>
                  <Confidence value={candidate.confidence} />
                  {candidate.reasons.length > 0 ? (
                    <span className="text-xs text-muted">
                      {candidate.reasons.join(' · ')}
                    </span>
                  ) : null}
                </span>
              </label>
            );
          })}
          {confirmError ? (
            <p role="alert" className="text-sm text-danger">
              {confirmError}
            </p>
          ) : null}
        </div>
      </Dialog>

      <Dialog
        open={correctOpen}
        onClose={() => setCorrectOpen(false)}
        title={t('correctionDialog.title')}
        description={t('correctionDialog.description')}
        size="lg"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCorrectOpen(false)}
            >
              <span>{t('correctionDialog.cancel')}</span>
            </Button>
            <Button
              type="button"
              variant="action"
              loading={confirming}
              onClick={saveCorrections}
              data-testid="identification-correction-save"
            >
              <span>{t('correctionDialog.save')}</span>
            </Button>
          </>
        }
      >
        <div
          data-testid="identification-correction-dialog"
          className="flex flex-col gap-3"
        >
          {correctionRows.map((row, index) => (
            <Field
              key={`${row.key}-${row.label}-${index}`}
              label={row.label || t('correctionDialog.label')}
            >
              <Input
                value={row.value}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  setCorrectionRows((current) =>
                    current.map((entry, entryIndex) =>
                      entryIndex === index
                        ? { ...entry, value: nextValue }
                        : entry,
                    ),
                  );
                }}
                maxLength={2000}
              />
            </Field>
          ))}
          {confirmError ? (
            <p role="alert" className="text-sm text-danger">
              {confirmError}
            </p>
          ) : null}
        </div>
      </Dialog>
    </div>
  );
}
