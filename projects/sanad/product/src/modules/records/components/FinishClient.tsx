'use client';

import { useState } from 'react';
import { Camera, CheckCircle2, CircleAlert, Wrench } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  Field,
  Input,
  LinkButton,
  Notice,
  Select,
  Tech,
  Textarea,
  useToast,
} from '@/components/ui';
import type { LocaleCode, RiskLevel } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import { UploadButton } from '@/modules/uploads/components/UploadButton';
import type { Upload } from '@/modules/uploads/types';
import {
  FINAL_TEST_STATUSES,
  PHOTO_ROLES,
  RECORD_OUTCOMES,
  type FinalTestStatus,
  type MaintenanceReminderView,
  type PhotoRole,
  type RecordOutcome,
  type RecordSummary,
} from '../types';

export type FinishPhoto = {
  id: string;
  name: string;
  url: string;
  thumbUrl: string | null;
  role: PhotoRole | null;
};

export type FinishClientProps = {
  projectId: string;
  locale: LocaleCode;
  riskLevel: RiskLevel;
  checklistItems: Array<{ key: string; text: string }>;
  tests: string[];
  expected: string[];
  wrongSigns: string[];
  maintenance: string[];
  professionalInspection: string | null;
  defaultProblems: string[];
  defaultPartsUsed: string[];
  defaultToolsUsed: string[];
  photos: FinishPhoto[];
  reminders: MaintenanceReminderView[];
  existingRecord: RecordSummary | null;
  isEnded: boolean;
};

function parseLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function FinishClient({
  projectId,
  locale,
  riskLevel,
  checklistItems,
  tests,
  expected,
  wrongSigns,
  maintenance,
  professionalInspection,
  defaultProblems,
  defaultPartsUsed,
  defaultToolsUsed,
  photos: initialPhotos,
  reminders: initialReminders,
  existingRecord,
  isEnded,
}: FinishClientProps) {
  const t = useTranslations('records');
  const router = useRouter();
  const { toast } = useToast();

  const [checklist, setChecklist] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const item of checklistItems) {
      const existing = existingRecord?.finalCheck.checklist.find(
        (entry) => entry.key === item.key || entry.text === item.text,
      );
      initial[item.key] = existing?.checked ?? false;
    }
    return initial;
  });
  const [testStatuses, setTestStatuses] = useState<
    Record<number, FinalTestStatus | ''>
  >(() => {
    const initial: Record<number, FinalTestStatus | ''> = {};
    tests.forEach((_, index) => {
      const existing =
        existingRecord?.finalCheck.tests.find((entry) => entry.index === index) ??
        existingRecord?.finalCheck.tests[index];
      initial[index] = existing?.status ?? '';
    });
    return initial;
  });
  const [wrongSignsChecked, setWrongSignsChecked] = useState<boolean>(
    existingRecord?.finalCheck.wrongSignsChecked === true,
  );
  const [inspectionStatus, setInspectionStatus] = useState<'not_yet' | 'done'>(
    existingRecord?.professionalInspection.status === 'done' ? 'done' : 'not_yet',
  );
  const [inspectionName, setInspectionName] = useState(
    existingRecord?.professionalInspection.doneBy ?? '',
  );
  const [inspectionDate, setInspectionDate] = useState(
    existingRecord?.professionalInspection.date ?? '',
  );
  const [reminders, setReminders] = useState<MaintenanceReminderView[]>(
    initialReminders,
  );
  const [reminderSaving, setReminderSaving] = useState<string | null>(null);
  const [reminderError, setReminderError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<RecordOutcome | ''>(
    existingRecord?.outcome ?? '',
  );
  const [rating, setRating] = useState<string>(
    typeof existingRecord?.rating === 'number' ? String(existingRecord.rating) : '',
  );
  const [notes, setNotes] = useState(existingRecord?.notes ?? '');
  const [problemsText, setProblemsText] = useState(
    (existingRecord?.problems ?? defaultProblems).join('\n'),
  );
  const [partsText, setPartsText] = useState(
    (existingRecord?.partsUsed ?? defaultPartsUsed).join('\n'),
  );
  const [toolsText, setToolsText] = useState(
    (existingRecord?.toolsUsed ?? defaultToolsUsed).join('\n'),
  );
  const [photoRoles, setPhotoRoles] = useState<Record<string, PhotoRole | ''>>(
    () => {
      const initial: Record<string, PhotoRole | ''> = {};
      for (const photo of initialPhotos) {
        initial[photo.id] = photo.role ?? '';
      }
      return initial;
    },
  );
  const [photos, setPhotos] = useState<FinishPhoto[]>(initialPhotos);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [ending, setEnding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedTestBlocked, setFailedTestBlocked] = useState(false);
  const [endConfirmOpen, setEndConfirmOpen] = useState(false);

  const readErrorMessage = async (response: Response): Promise<string> => {
    try {
      const payload = (await response.json()) as {
        error?: { message?: string };
      };
      if (payload.error?.message) {
        return payload.error.message;
      }
    } catch {
      // Use fallback message.
    }
    return t('finish.error');
  };

  const saveReminder = async (
    itemKey: string,
    text: string,
    dueDate: string,
  ) => {
    setReminderError(null);
    setReminderSaving(itemKey);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/maintenance`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({
            itemKey,
            text,
            dueDate: dueDate || null,
          }),
        },
      );
      if (!response.ok) {
        setReminderError(await readErrorMessage(response));
        setReminderSaving(null);
        return;
      }
      const payload = (await response.json()) as {
        reminder: MaintenanceReminderView | null;
      };
      setReminders((current) =>
        payload.reminder
          ? [
              ...current.filter((entry) => entry.itemKey !== itemKey),
              payload.reminder as MaintenanceReminderView,
            ]
          : current.filter((entry) => entry.itemKey !== itemKey),
      );
      setReminderSaving(null);
      toast({ tone: 'success', title: t('recordActions.maintenanceSaved') });
    } catch {
      setReminderError(t('recordActions.maintenanceError'));
      setReminderSaving(null);
    }
  };

  const handlePhotoUploaded = async (upload: Upload) => {
    setPhotoError(null);
    try {
      const attach = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/uploads`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ uploadIds: [upload.id] }),
        },
      );
      if (!attach.ok) {
        setPhotoError(t('finish.photoSaveFailed'));
        return;
      }
      const roleResponse = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/photos`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ uploadId: upload.id, role: 'after' }),
        },
      );
      if (!roleResponse.ok) {
        setPhotoError(t('recordActions.photoRoleError'));
        return;
      }
      setPhotos((current) => [
        ...current,
        {
          id: upload.id,
          name: upload.originalName,
          url: upload.url,
          thumbUrl: upload.thumbUrl,
          role: 'after',
        },
      ]);
      setPhotoRoles((current) => ({ ...current, [upload.id]: 'after' }));
    } catch {
      setPhotoError(t('finish.photoSaveFailed'));
    }
  };

  const handlePhotoRoleChange = async (
    uploadId: string,
    role: PhotoRole | '',
  ) => {
    setPhotoError(null);
    setPhotoBusy(uploadId);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/photos`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ uploadId, role: role || 'during' }),
        },
      );
      if (!response.ok) {
        setPhotoError(t('recordActions.photoRoleError'));
        setPhotoBusy(null);
        return;
      }
      setPhotoRoles((current) => ({ ...current, [uploadId]: role }));
      setPhotos((current) =>
        current.map((photo) =>
          photo.id === uploadId
            ? { ...photo, role: role || null }
            : photo,
        ),
      );
      setPhotoBusy(null);
    } catch {
      setPhotoError(t('recordActions.photoRoleError'));
      setPhotoBusy(null);
    }
  };

  const buildFinalCheck = () => ({
    checklist: checklistItems.map((item) => ({
      key: item.key,
      text: item.text,
      checked: checklist[item.key] === true,
    })),
    tests: tests.map((test, index) => {
      const status = testStatuses[index];
      return status
        ? { index, test, status }
        : { index, test };
    }),
    wrongSignsChecked,
    professionalInspection: {
      status: inspectionStatus,
      doneBy: inspectionName.trim() || null,
      date: inspectionDate.trim() || null,
    },
  });

  const handleSubmit = async () => {
    if (!outcome) {
      setError(t('errors.badRequest'));
      return;
    }
    setError(null);
    setFailedTestBlocked(false);
    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/complete`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({
            outcome,
            rating: rating.length > 0 ? Number(rating) : null,
            notes: notes.trim().length > 0 ? notes.trim() : null,
            problems: parseLines(problemsText),
            partsUsed: parseLines(partsText),
            toolsUsed: parseLines(toolsText),
            finalCheck: buildFinalCheck(),
            photoRoles: Object.fromEntries(
              Object.entries(photoRoles).filter(
                (entry): entry is [string, PhotoRole] =>
                  entry[1] !== '' && Boolean(entry[1]),
              ),
            ),
            maintenanceReminders: reminders.map((reminder) => ({
              itemKey: reminder.itemKey,
              text: reminder.text,
              dueDate: reminder.dueDate,
            })),
          }),
        },
      );
      if (!response.ok) {
        try {
          const payload = (await response.json()) as {
            error?: {
              message?: string;
              details?: { code?: string };
            };
          };
          const code = payload.error?.details?.code;
          if (code === 'failed_final_test') {
            setFailedTestBlocked(true);
            setError(t('finish.failedTestBlocked'));
          } else if (code === 'final_check_incomplete') {
            setError(t('finish.requiredChecks'));
          } else {
            setError(payload.error?.message ?? t('finish.error'));
          }
        } catch {
          setError(t('finish.error'));
        }
        setSubmitting(false);
        return;
      }
      setSubmitting(false);
      router.push(`/projects/${projectId}`);
      router.refresh();
    } catch {
      setError(t('finish.error'));
      setSubmitting(false);
    }
  };

  const handleEndProject = async () => {
    setEnding(true);
    setError(null);
    setFailedTestBlocked(false);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/complete`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({
            outcome: outcome || 'not_solved',
            abandoned: true,
            rating: rating.length > 0 ? Number(rating) : null,
            notes: notes.trim().length > 0 ? notes.trim() : null,
            problems: parseLines(problemsText),
            partsUsed: parseLines(partsText),
            toolsUsed: parseLines(toolsText),
          }),
        },
      );
      if (!response.ok) {
        setError(await readErrorMessage(response));
        setEnding(false);
        setEndConfirmOpen(false);
        return;
      }
      setEnding(false);
      setEndConfirmOpen(false);
      router.push(`/projects/${projectId}`);
      router.refresh();
    } catch {
      setError(t('recordActions.endError'));
      setEnding(false);
      setEndConfirmOpen(false);
    }
  };

  if (isEnded && existingRecord) {
    return (
      <Card padding="lg" data-testid="finish-completed">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <CheckCircle2
              aria-hidden="true"
              className="h-5 w-5 text-success"
            />
            <h3 className="text-lg font-semibold text-ink">
              {t('finish.completed')}
            </h3>
            <Badge tone="success">
              {t(`outcomes.${existingRecord.outcome}`)}
            </Badge>
          </div>
          <p className="text-base text-ink">
            {t('finish.completedWith', {
              outcome: t(`outcomes.${existingRecord.outcome}`),
            })}
          </p>
          <div>
            <LinkButton href={`/projects/${projectId}`} variant="primary">
              {t('recordActions.title')}
            </LinkButton>
          </div>
        </div>
      </Card>
    );
  }

  const highOrAbove = riskLevel === 'high' || riskLevel === 'professional_only';
  const maintenanceReminderByKey = new Map(
    reminders.map((reminder) => [reminder.itemKey, reminder.dueDate]),
  );

  return (
    <Card padding="lg" data-testid="finish-panel">
      <div className="flex flex-col gap-5">
        <div>
          <h3 className="text-lg font-semibold text-ink">
            {t('finish.title')}
          </h3>
          <p className="mt-1 max-w-[68ch] text-sm text-muted">
            {t('finish.description')}
          </p>
        </div>

        {error ? (
          <Notice tone="danger" live>
            <span>{error}</span>
            {failedTestBlocked ? (
              <>
                {' '}
                <a
                  href={`/${locale}/projects/${projectId}/guide#problems`}
                  className="font-semibold underline"
                  data-testid="finish-problems-link"
                >
                  {t('finish.goToProblems')}
                </a>
              </>
            ) : null}
          </Notice>
        ) : null}

        {checklistItems.length > 0 ? (
          <fieldset className="flex flex-col gap-2">
            <legend className="text-base font-semibold text-ink">
              {t('finish.finalChecklist')}
            </legend>
            <p className="text-sm text-muted">
              {t('finish.finalChecklistHint')}
            </p>
            {checklistItems.map((item, index) => (
              <Checkbox
                key={item.key || `item-${index}`}
                data-testid={`final-checklist-${item.key || index}`}
                label={item.text}
                checked={checklist[item.key] === true}
                onChange={(event) => {
                  const checked = event.target.checked;
                  setChecklist((current) => ({
                    ...current,
                    [item.key]: checked,
                  }));
                }}
              />
            ))}
          </fieldset>
        ) : null}

        {tests.length > 0 ? (
          <div className="flex flex-col gap-3" data-testid="final-tests">
            <h4 className="text-base font-semibold text-ink">
              {t('finish.tests')}
            </h4>
            {tests.map((test, index) => (
              <div
                key={`test-${index}`}
                className="flex flex-col gap-2 rounded-control border border-line bg-page p-3"
              >
                <p className="text-sm font-medium text-ink">
                  <Tech>{test}</Tech>
                </p>
                {expected[index] ? (
                  <p className="text-sm text-muted">
                    {t('finish.expected')}: <Tech>{expected[index]}</Tech>
                  </p>
                ) : null}
                <Field label={t('finish.testStatus')}>
                  {(control) => (
                    <Select
                      id={control.id}
                      data-testid={`final-test-${index}`}
                      value={testStatuses[index] ?? ''}
                      onChange={(event) => {
                        const value = event.target.value;
                        setTestStatuses((current) => ({
                          ...current,
                          [index]:
                            value === 'passed' ||
                            value === 'failed' ||
                            value === 'not_done'
                              ? value
                              : '',
                        }));
                      }}
                      placeholder={t('finish.status.unanswered')}
                      options={FINAL_TEST_STATUSES.map((status) => ({
                        value: status,
                        label: t(`finish.status.${status}`),
                      }))}
                    />
                  )}
                </Field>
              </div>
            ))}
          </div>
        ) : null}

        {wrongSigns.length > 0 ? (
          <div className="flex flex-col gap-2">
            <h4 className="text-base font-semibold text-ink">
              {t('finish.wrongSigns')}
            </h4>
            <ul className="flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
              {wrongSigns.map((sign, index) => (
                <li key={`wrong-sign-${index}`}>{sign}</li>
              ))}
            </ul>
            <Checkbox
              data-testid="wrong-signs-checked"
              label={t('finish.wrongSignsChecked')}
              checked={wrongSignsChecked}
              onChange={(event) => setWrongSignsChecked(event.target.checked)}
            />
          </div>
        ) : null}

        {professionalInspection ? (
          <div className="flex flex-col gap-3" data-testid="professional-inspection">
            <h4 className="text-base font-semibold text-ink">
              {t('finish.professionalInspection')}
            </h4>
            <p className="text-sm text-ink">{professionalInspection}</p>
            <Field label={t('finish.professionalInspection')}>
              {(control) => (
                <Select
                  id={control.id}
                  data-testid="professional-inspection-status"
                  value={inspectionStatus}
                  onChange={(event) =>
                    setInspectionStatus(
                      event.target.value === 'done' ? 'done' : 'not_yet',
                    )
                  }
                  options={[
                    { value: 'not_yet', label: t('finish.inspectionNotYet') },
                    { value: 'done', label: t('finish.inspectionDone') },
                  ]}
                />
              )}
            </Field>
            {inspectionStatus === 'done' ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label={t('finish.inspectionName')}>
                  {(control) => (
                    <Input
                      id={control.id}
                      data-testid="professional-inspection-name"
                      value={inspectionName}
                      onChange={(event) => setInspectionName(event.target.value)}
                      maxLength={200}
                    />
                  )}
                </Field>
                <Field label={t('finish.inspectionDate')}>
                  {(control) => (
                    <Input
                      id={control.id}
                      data-testid="professional-inspection-date"
                      type="date"
                      value={inspectionDate}
                      onChange={(event) => setInspectionDate(event.target.value)}
                    />
                  )}
                </Field>
              </div>
            ) : null}
          </div>
        ) : null}

        {maintenance.length > 0 ? (
          <div className="flex flex-col gap-3" data-testid="finish-maintenance">
            <h4 className="text-base font-semibold text-ink">
              {t('finish.maintenance')}
            </h4>
            {reminderError ? (
              <Notice tone="danger" live>
                {reminderError}
              </Notice>
            ) : null}
            {maintenance.map((item, index) => {
              const itemKey = `maintenance-${index}`;
              return (
                <div
                  key={itemKey}
                  className="flex flex-col gap-2 rounded-control border border-line bg-page p-3 sm:flex-row sm:items-end"
                >
                  <p className="min-w-0 flex-1 text-sm text-ink">{item}</p>
                  <Field label={t('finish.maintenanceDate')}>
                    {(control) => (
                      <Input
                        id={control.id}
                        type="date"
                        data-testid={`maintenance-date-${index}`}
                        value={maintenanceReminderByKey.get(itemKey) ?? ''}
                        onChange={(event) => {
                          const dueDate = event.target.value;
                          setReminders((current) => {
                            const without = current.filter(
                              (entry) => entry.itemKey !== itemKey,
                            );
                            return dueDate
                              ? [
                                  ...without,
                                  { itemKey, text: item, dueDate },
                                ]
                              : without;
                          });
                        }}
                      />
                    )}
                  </Field>
                  <Button
                    variant="secondary"
                    loading={reminderSaving === itemKey}
                    onClick={() => {
                      const dueDate =
                        maintenanceReminderByKey.get(itemKey) ??
                        reminders.find((entry) => entry.itemKey === itemKey)
                          ?.dueDate ??
                        '';
                      void saveReminder(itemKey, item, dueDate);
                    }}
                  >
                    {t('recordActions.maintenanceSet')}
                  </Button>
                </div>
              );
            })}
          </div>
        ) : null}

        <div className="flex flex-col gap-3" data-testid="finish-photos">
          <h4 className="text-base font-semibold text-ink">
            {t('finish.afterPhotos')}
          </h4>
          <p className="text-sm text-muted">{t('finish.afterPhotosHint')}</p>
          {photoError ? (
            <Notice tone="danger" live>
              {photoError}
            </Notice>
          ) : null}
          {photos.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos.map((photo) => (
                <li
                  key={photo.id}
                  className="flex flex-col gap-2 overflow-hidden rounded-card border border-line bg-card p-2"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- served from the authenticated /api/uploads route */}
                  <img
                    src={photo.thumbUrl ?? photo.url}
                    alt={photo.name}
                    width={400}
                    height={400}
                    className="aspect-square w-full rounded-control object-cover"
                    loading="lazy"
                  />
                  <p className="truncate text-xs text-muted">
                    <Tech>{photo.name}</Tech>
                  </p>
                  <Select
                    aria-label={t('recordActions.photoRoles')}
                    data-testid={`photo-role-${photo.id}`}
                    value={photoRoles[photo.id] ?? ''}
                    disabled={photoBusy === photo.id}
                    onChange={(event) =>
                      void handlePhotoRoleChange(
                        photo.id,
                        event.target.value === 'before' ||
                          event.target.value === 'during' ||
                          event.target.value === 'after'
                          ? event.target.value
                          : '',
                      )
                    }
                    options={[
                      { value: '', label: t('recordActions.photoRoleUnmarked') },
                      ...PHOTO_ROLES.map((role) => ({
                        value: role,
                        label:
                          role === 'before'
                            ? t('recordActions.photoBefore')
                            : role === 'during'
                              ? t('recordActions.photoDuring')
                              : t('recordActions.photoAfter'),
                      })),
                    ]}
                  />
                </li>
              ))}
            </ul>
          ) : null}
          <UploadButton
            kinds={['image']}
            multiple
            onUploaded={(upload) => void handlePhotoUploaded(upload)}
            onError={(message) =>
              setPhotoError(message || t('finish.photoUploadFailed'))
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label={t('finish.outcome')} required>
            {(control) => (
              <Select
                id={control.id}
                data-testid="outcome-select"
                value={outcome}
                onChange={(event) => {
                  const value = event.target.value;
                  setOutcome(
                    (RECORD_OUTCOMES as readonly string[]).includes(value)
                      ? (value as RecordOutcome)
                      : '',
                  );
                }}
                placeholder={t('finish.outcome')}
                required
                options={RECORD_OUTCOMES.map((value) => ({
                  value,
                  label: t(`outcomes.${value}`),
                }))}
              />
            )}
          </Field>
          <Field label={t('finish.rating')}>
            {(control) => (
              <Select
                id={control.id}
                data-testid="rating-select"
                value={rating}
                onChange={(event) => setRating(event.target.value)}
                options={[
                  { value: '', label: t('finish.ratingNone') },
                  ...[1, 2, 3, 4, 5].map((value) => ({
                    value: String(value),
                    label: t('finish.ratingValue', { value }),
                  })),
                ]}
              />
            )}
          </Field>
        </div>

        <Field label={t('finish.notes')}>
          {(control) => (
            <Textarea
              id={control.id}
              data-testid="completion-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder={t('finish.notesPlaceholder')}
              maxLength={5000}
            />
          )}
        </Field>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Field label={t('finish.problems')} hint={t('finish.problemsHint')}>
            {(control) => (
              <Textarea
                id={control.id}
                data-testid="problems-input"
                value={problemsText}
                onChange={(event) => setProblemsText(event.target.value)}
                rows={4}
              />
            )}
          </Field>
          <Field label={t('finish.partsUsed')} hint={t('finish.partsUsedHint')}>
            {(control) => (
              <Textarea
                id={control.id}
                data-testid="parts-used-input"
                value={partsText}
                onChange={(event) => setPartsText(event.target.value)}
                rows={4}
              />
            )}
          </Field>
          <Field label={t('finish.toolsUsed')} hint={t('finish.toolsUsedHint')}>
            {(control) => (
              <Textarea
                id={control.id}
                data-testid="tools-used-input"
                value={toolsText}
                onChange={(event) => setToolsText(event.target.value)}
                rows={4}
              />
            )}
          </Field>
        </div>

        {highOrAbove ? (
          <Notice tone="info">
            <span className="inline-flex items-start gap-2">
              <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{t('finish.requiredChecks')}</span>
            </span>
          </Notice>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <Button
            variant="action"
            size="lg"
            loading={submitting}
            disabled={!outcome || ending}
            onClick={() => void handleSubmit()}
            data-testid="complete-project-button"
          >
            <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{submitting ? t('finish.submitting') : t('finish.submit')}</span>
          </Button>
          <Button
            variant="danger"
            disabled={submitting || ending}
            onClick={() => setEndConfirmOpen(true)}
            data-testid="finish-end-project-button"
          >
            <Wrench aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{t('recordActions.endProject')}</span>
          </Button>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted">
          <Camera aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{t('recordActions.title')}</span>
        </div>
      </div>

      <ConfirmDialog
        open={endConfirmOpen}
        onClose={() => {
          if (!ending) {
            setEndConfirmOpen(false);
          }
        }}
        onConfirm={() => void handleEndProject()}
        title={t('recordActions.endTitle')}
        description={t('recordActions.endBody')}
        confirmLabel={t('recordActions.endConfirm')}
        variant="danger"
        loading={ending}
      />
    </Card>
  );
}
