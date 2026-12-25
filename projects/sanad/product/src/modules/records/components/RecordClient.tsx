'use client';

import { useState, type FormEvent } from 'react';
import {
  Download,
  EyeOff,
  Pencil,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  Field,
  Input,
  LinkButton,
  Notice,
  Select,
  Tech,
  Textarea,
  getButtonClasses,
  useToast,
} from '@/components/ui';
import type { LocaleCode, ProjectStatus } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import {
  PHOTO_ROLES,
  RECORD_OUTCOMES,
  type MaintenanceReminderView,
  type PhotoRole,
  type ProjectRecordView,
  type RecordOutcome,
} from '../types';

export type RecordClientPhoto = {
  id: string;
  name: string;
  url: string;
  thumbUrl: string | null;
  role: PhotoRole | null;
};

export type RecordClientProps = {
  projectId: string;
  projectStatus: ProjectStatus;
  locale: LocaleCode;
  record: ProjectRecordView | null;
  guideMaintenance: string[];
  reminders: MaintenanceReminderView[];
  photos: RecordClientPhoto[];
  professionalInspectionText: string | null;
  hasActiveGuide: boolean;
};

function outcomeTone(
  outcome: string,
): 'success' | 'warning' | 'danger' | 'info' | 'neutral' {
  switch (outcome) {
    case 'solved':
      return 'success';
    case 'partly':
      return 'warning';
    case 'not_solved':
      return 'danger';
    case 'handed_to_professional':
      return 'info';
    default:
      return 'neutral';
  }
}

function formatDate(value: string, locale: LocaleCode): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value.slice(0, 10);
  }
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar' : 'en', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return value.slice(0, 10);
  }
}

export function RecordClient({
  projectId,
  projectStatus,
  locale,
  record,
  guideMaintenance,
  reminders: initialReminders,
  photos: initialPhotos,
  professionalInspectionText,
  hasActiveGuide,
}: RecordClientProps) {
  const t = useTranslations('records');
  const router = useRouter();
  const { toast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(record?.summary.title ?? '');
  const [editCause, setEditCause] = useState(record?.summary.cause ?? '');
  const [editSolution, setEditSolution] = useState(
    record?.summary.solution ?? '',
  );
  const [editNotes, setEditNotes] = useState(record?.summary.notes ?? '');
  const [editRating, setEditRating] = useState(
    typeof record?.summary.rating === 'number'
      ? String(record.summary.rating)
      : '',
  );
  const [editOutcome, setEditOutcome] = useState<RecordOutcome>(
    record?.summary.outcome ?? 'not_solved',
  );
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [hiding, setHiding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [ending, setEnding] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const [reminders, setReminders] =
    useState<MaintenanceReminderView[]>(initialReminders);
  const [reminderSaving, setReminderSaving] = useState<string | null>(null);
  const [reminderError, setReminderError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<RecordClientPhoto[]>(initialPhotos);
  const [photoRoles, setPhotoRoles] = useState<Record<string, PhotoRole | ''>>(
    () => {
      const map: Record<string, PhotoRole | ''> = {};
      for (const photo of initialPhotos) {
        map[photo.id] = photo.role ?? '';
      }
      return map;
    },
  );
  const [photoBusy, setPhotoBusy] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const readErrorMessage = async (response: Response, fallback: string) => {
    try {
      const payload = (await response.json()) as {
        error?: { message?: string };
      };
      if (payload.error?.message) {
        return payload.error.message;
      }
    } catch {
      // Use fallback.
    }
    return fallback;
  };

  const openEdit = () => {
    setEditTitle(record?.summary.title ?? '');
    setEditCause(record?.summary.cause ?? '');
    setEditSolution(record?.summary.solution ?? '');
    setEditNotes(record?.summary.notes ?? '');
    setEditRating(
      typeof record?.summary.rating === 'number'
        ? String(record.summary.rating)
        : '',
    );
    setEditOutcome(record?.summary.outcome ?? 'not_solved');
    setEditError(null);
    setEditOpen(true);
  };

  const handleSaveEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEditError(null);
    setSaving(true);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/record`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({
            title: editTitle.trim() || undefined,
            cause: editCause.trim() || null,
            solution: editSolution.trim() || null,
            notes: editNotes.trim() || null,
            rating: editRating.length > 0 ? Number(editRating) : null,
            outcome: editOutcome,
          }),
        },
      );
      if (!response.ok) {
        setEditError(
          await readErrorMessage(response, t('recordActions.editError')),
        );
        setSaving(false);
        return;
      }
      setSaving(false);
      setEditOpen(false);
      router.refresh();
    } catch {
      setEditError(t('recordActions.editError'));
      setSaving(false);
    }
  };

  const toggleHidden = async (hidden: boolean) => {
    setActionError(null);
    setHiding(true);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/record`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({ hidden }),
        },
      );
      if (!response.ok) {
        setActionError(
          await readErrorMessage(response, t('recordActions.hideError')),
        );
        setHiding(false);
        return;
      }
      setHiding(false);
      router.refresh();
    } catch {
      setActionError(t('recordActions.hideError'));
      setHiding(false);
    }
  };

  const handleDelete = async () => {
    setActionError(null);
    setDeleting(true);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/record`,
        {
          method: 'DELETE',
          headers: { 'x-locale': locale },
        },
      );
      if (!response.ok) {
        setActionError(
          await readErrorMessage(response, t('recordActions.deleteError')),
        );
        setDeleting(false);
        setDeleteOpen(false);
        return;
      }
      setDeleting(false);
      setDeleteOpen(false);
      router.refresh();
    } catch {
      setActionError(t('recordActions.deleteError'));
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  const handleEndProject = async () => {
    setActionError(null);
    setEnding(true);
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
            outcome: 'not_solved',
            abandoned: true,
          }),
        },
      );
      if (!response.ok) {
        setActionError(
          await readErrorMessage(response, t('recordActions.endError')),
        );
        setEnding(false);
        setEndOpen(false);
        return;
      }
      setEnding(false);
      setEndOpen(false);
      router.refresh();
    } catch {
      setActionError(t('recordActions.endError'));
      setEnding(false);
      setEndOpen(false);
    }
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
        setReminderError(
          await readErrorMessage(response, t('recordActions.maintenanceError')),
        );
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
          photo.id === uploadId ? { ...photo, role: role || null } : photo,
        ),
      );
      setPhotoBusy(null);
    } catch {
      setPhotoError(t('recordActions.photoRoleError'));
      setPhotoBusy(null);
    }
  };

  const maintenanceItems =
    guideMaintenance.length > 0
      ? guideMaintenance.map((text, index) => ({
          itemKey: `maintenance-${index}`,
          text,
        }))
      : reminders.map((reminder) => ({
          itemKey: reminder.itemKey,
          text: reminder.text,
        }));
  const reminderByKey = new Map(
    reminders.map((reminder) => [reminder.itemKey, reminder.dueDate]),
  );

  const professionalText =
    record?.summary.professionalInspection.text ?? professionalInspectionText;
  const professionalStatus =
    record?.summary.professionalInspection.status === 'done' ? 'done' : 'not_yet';
  const professionalDoneBy = record?.summary.professionalInspection.doneBy ?? null;
  const professionalDate = record?.summary.professionalInspection.date ?? null;

  const canEndProject =
    projectStatus !== 'completed' && projectStatus !== 'abandoned';
  const summary = record?.summary ?? null;

  return (
    <div className="flex flex-col gap-4" data-testid="record-section">
      {actionError ? (
        <Notice tone="danger" live>
          {actionError}
        </Notice>
      ) : null}

      {!summary ? (
        <Card padding="lg" data-testid="record-empty">
          <div className="flex flex-col items-start gap-3">
            <h3 className="text-base font-semibold text-ink">
              {t('recordActions.emptyTitle')}
            </h3>
            <p className="max-w-[68ch] text-sm text-muted">
              {t('recordActions.emptyText')}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {hasActiveGuide ? (
                <LinkButton
                  href={`/projects/${projectId}/guide`}
                  variant="action"
                  data-testid="record-finish-link"
                >
                  {t('recordActions.finishLink')}
                </LinkButton>
              ) : null}
              {canEndProject ? (
                <Button
                  variant="danger"
                  onClick={() => setEndOpen(true)}
                  data-testid="end-project-button"
                >
                  <Wrench aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{t('recordActions.endProject')}</span>
                </Button>
              ) : null}
            </div>
          </div>
        </Card>
      ) : (
        <Card padding="lg" data-testid="saved-record">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={outcomeTone(summary.outcome)}>
                {t(`outcomes.${summary.outcome}`)}
              </Badge>
              {record?.hidden ? (
                <Badge tone="warning">{t('recordActions.hiddenTag')}</Badge>
              ) : null}
              {summary.rating !== null ? (
                <Badge tone="neutral">
                  <Tech>{summary.rating} / 5</Tech>
                </Badge>
              ) : null}
              <span className="text-sm text-muted">
                {formatDate(
                  summary.completedAt ?? summary.updatedAt ?? record?.updatedAt ?? '',
                  locale,
                )}
              </span>
            </div>

            {record?.hidden ? (
              <Notice tone="warning">
                {t('recordActions.hiddenNotice')}
              </Notice>
            ) : null}

            {summary.sentences.length > 0 ? (
              <div>
                <h3 className="text-sm font-semibold text-muted">
                  {t('recordActions.summary')}
                </h3>
                <p className="mt-1 max-w-[68ch] text-base text-ink">
                  {summary.sentences.join(' ')}
                </p>
              </div>
            ) : null}

            {summary.symptoms.length > 0 ? (
              <div>
                <h3 className="text-sm font-semibold text-muted">
                  {t('recordActions.symptoms')}
                </h3>
                <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                  {summary.symptoms.map((symptom, index) => (
                    <li key={`symptom-${index}`}>{symptom}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {summary.cause ? (
                <div>
                  <h3 className="text-sm font-semibold text-muted">
                    {t('recordActions.cause')}
                  </h3>
                  <p className="mt-1 text-sm text-ink">{summary.cause}</p>
                </div>
              ) : null}
              {summary.solution ? (
                <div>
                  <h3 className="text-sm font-semibold text-muted">
                    {t('recordActions.solution')}
                  </h3>
                  <p className="mt-1 text-sm text-ink">{summary.solution}</p>
                </div>
              ) : null}
            </div>

            <div>
              <h3 className="text-sm font-semibold text-muted">
                {t('recordActions.problems')}
              </h3>
              {summary.problems.length > 0 ? (
                <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                  {summary.problems.map((problem, index) => (
                    <li key={`problem-${index}`}>{problem}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">
                  {t('recordActions.noProblems')}
                </p>
              )}
            </div>

            {summary.finalCheck.failedTests.length > 0 ? (
              <div>
                <h3 className="text-sm font-semibold text-danger">
                  {t('recordActions.failedTests')}
                </h3>
                <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-danger">
                  {summary.finalCheck.failedTests.map((test, index) => (
                    <li key={`failed-test-${index}`}>{test}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-semibold text-muted">
                  {t('recordActions.parts')}
                </h3>
                {summary.parts.length > 0 ? (
                  <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                    {summary.parts.map((part, index) => (
                      <li key={`part-${index}`}>
                        <span>{part.name}</span>
                        {part.quantity || part.unit ? (
                          <>
                            {' '}
                            <Tech>
                              {[part.quantity, part.unit]
                                .filter(Boolean)
                                .join(' ')}
                            </Tech>
                          </>
                        ) : null}
                        {part.spec ? (
                          <>
                            {' — '}
                            <Tech>{part.spec}</Tech>
                          </>
                        ) : null}
                        {part.compatibility ? (
                          <span className="block text-muted">
                            {part.compatibility}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">
                    {t('recordActions.noParts')}
                  </p>
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-muted">
                  {t('recordActions.tools')}
                </h3>
                {summary.tools.length > 0 ? (
                  <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                    {summary.tools.map((tool, index) => (
                      <li key={`tool-${index}`}>
                        <span>{tool.name}</span>
                        {tool.size ? (
                          <>
                            {' '}
                            <Tech>{tool.size}</Tech>
                          </>
                        ) : null}
                        {tool.purpose ? (
                          <span className="block text-muted">{tool.purpose}</span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">
                    {t('recordActions.noTools')}
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-muted">
                {t('recordActions.stepsDone')}
              </h3>
              {summary.stepsDone.length > 0 ? (
                <ol className="mt-1 flex list-decimal flex-col gap-1 ps-5 text-sm text-ink">
                  {summary.stepsDone.map((step) => (
                    <li key={step.stepKey}>
                      <span>{step.title}</span>
                      {step.note ? (
                        <span className="block text-muted">{step.note}</span>
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-muted">
                  {t('recordActions.noSteps')}
                </p>
              )}
            </div>

            {summary.notes ? (
              <div>
                <h3 className="text-sm font-semibold text-muted">
                  {t('recordActions.notes')}
                </h3>
                <p className="mt-1 max-w-[68ch] whitespace-pre-line text-sm text-ink">
                  {summary.notes}
                </p>
              </div>
            ) : null}

            {professionalText ? (
              <div data-testid="record-professional-inspection">
                <h3 className="text-sm font-semibold text-muted">
                  {t('recordActions.professionalInspection')}
                </h3>
                <p className="mt-1 text-sm text-ink">{professionalText}</p>
                <p className="mt-1 text-sm text-muted">
                  {professionalStatus === 'done' && professionalDoneBy
                    ? professionalDate
                      ? t('recordActions.professionalDoneBy', {
                          name: professionalDoneBy,
                          date: professionalDate,
                        })
                      : t('recordActions.professionalDoneByNoDate', {
                          name: professionalDoneBy,
                        })
                    : t('recordActions.professionalNotYet')}
                </p>
              </div>
            ) : null}

            <div
              className="grid grid-cols-1 gap-3 border-t border-line pt-4 sm:grid-cols-2"
              data-testid="record-sources"
            >
              <div>
                <h3 className="text-sm font-semibold text-muted">
                  {t('sources.yourRecords')}
                </h3>
                {summary.sources.yourRecords.length > 0 ? (
                  <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                    {summary.sources.yourRecords.map((item, index) => (
                      <li key={`your-record-source-${index}`}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">{t('export.none')}</p>
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-muted">
                  {t('sources.verifiedCommunity')}
                </h3>
                {summary.sources.verifiedCommunity.length > 0 ? (
                  <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                    {summary.sources.verifiedCommunity.map((item, index) => (
                      <li key={`community-source-${index}`}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">{t('export.none')}</p>
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-muted">
                  {t('sources.generalKnowledge')}
                </h3>
                {summary.sources.generalKnowledge.length > 0 ? (
                  <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                    {summary.sources.generalKnowledge.map((item, index) => (
                      <li key={`general-source-${index}`}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">{t('export.none')}</p>
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-muted">
                  {t('sources.manufacturerDocuments')}
                </h3>
                {summary.sources.manufacturerDocuments.length > 0 ? (
                  <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
                    {summary.sources.manufacturerDocuments.map((source) => (
                      <li key={source.documentId}>
                        <span>{source.title}</span>
                        {source.pages ? (
                          <>
                            {' — '}
                            <Tech>{source.pages}</Tech>
                          </>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">{t('export.none')}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <Button
                variant="secondary"
                onClick={openEdit}
                data-testid="record-edit-button"
              >
                <Pencil aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t('recordActions.edit')}</span>
              </Button>
              <Button
                variant="secondary"
                loading={hiding}
                onClick={() => void toggleHidden(!record?.hidden)}
                data-testid="record-hide-button"
              >
                <EyeOff aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>
                  {record?.hidden
                    ? t('recordActions.unhide')
                    : hiding
                      ? t('recordActions.hiding')
                      : t('recordActions.hide')}
                </span>
              </Button>
              <a
                href={`/api/projects/${encodeURIComponent(projectId)}/export`}
                className={getButtonClasses({ variant: 'secondary' })}
                data-testid="record-export-link"
              >
                <Download aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t('recordActions.export')}</span>
              </a>
              <Button
                variant="danger"
                onClick={() => setDeleteOpen(true)}
                data-testid="record-delete-button"
              >
                <Trash2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t('recordActions.delete')}</span>
              </Button>
              {canEndProject ? (
                <Button
                  variant="danger"
                  onClick={() => setEndOpen(true)}
                  data-testid="end-project-button"
                >
                  <Wrench aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>{t('recordActions.endProject')}</span>
                </Button>
              ) : null}
            </div>
          </div>
        </Card>
      )}

      {!summary && professionalText ? (
        <Card padding="md" data-testid="record-professional-inspection">
          <h3 className="text-sm font-semibold text-muted">
            {t('recordActions.professionalInspection')}
          </h3>
          <p className="mt-1 text-sm text-ink">{professionalText}</p>
          <p className="mt-1 text-sm text-muted">
            {t('recordActions.professionalNotYet')}
          </p>
        </Card>
      ) : null}

      {maintenanceItems.length > 0 ? (
        <Card padding="md" data-testid="record-maintenance">
          <div className="flex flex-col gap-3">
            <h3 className="text-base font-semibold text-ink">
              {t('recordActions.maintenance')}
            </h3>
            {reminderError ? (
              <Notice tone="danger" live>
                {reminderError}
              </Notice>
            ) : null}
            {maintenanceItems.map((item, index) => (
              <div
                key={item.itemKey}
                className="flex flex-col gap-2 rounded-control border border-line bg-page p-3 sm:flex-row sm:items-end"
              >
                <p className="min-w-0 flex-1 text-sm text-ink">{item.text}</p>
                <Field label={t('finish.maintenanceDate')}>
                  {(control) => (
                    <Input
                      id={control.id}
                      type="date"
                      data-testid={`record-maintenance-date-${index}`}
                      value={reminderByKey.get(item.itemKey) ?? ''}
                      onChange={(event) => {
                        const dueDate = event.target.value;
                        setReminders((current) => {
                          const without = current.filter(
                            (entry) => entry.itemKey !== item.itemKey,
                          );
                          return dueDate
                            ? [
                                ...without,
                                {
                                  itemKey: item.itemKey,
                                  text: item.text,
                                  dueDate,
                                },
                              ]
                            : without;
                        });
                      }}
                    />
                  )}
                </Field>
                <Button
                  variant="secondary"
                  loading={reminderSaving === item.itemKey}
                  onClick={() => {
                    const current = reminders.find(
                      (entry) => entry.itemKey === item.itemKey,
                    );
                    void saveReminder(
                      item.itemKey,
                      item.text,
                      current?.dueDate ?? '',
                    );
                  }}
                >
                  {t('recordActions.maintenanceSet')}
                </Button>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {photos.length > 0 ? (
        <Card padding="md" data-testid="record-photos">
          <div className="flex flex-col gap-3">
            <h3 className="text-base font-semibold text-ink">
              {t('recordActions.photoRoles')}
            </h3>
            {photoError ? (
              <Notice tone="danger" live>
                {photoError}
              </Notice>
            ) : null}
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos.map((photo) => (
                <li
                  key={photo.id}
                  className="flex flex-col gap-2 rounded-card border border-line bg-page p-2"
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
          </div>
        </Card>
      ) : null}

      <Dialog
        open={editOpen}
        onClose={() => {
          if (!saving) {
            setEditOpen(false);
          }
        }}
        title={t('recordActions.editTitle')}
      >
        <form onSubmit={handleSaveEdit} className="flex flex-col gap-4" noValidate>
          {editError ? (
            <Notice tone="danger" live>
              {editError}
            </Notice>
          ) : null}
          <Field label={t('recordActions.title')} required>
            <Input
              value={editTitle}
              onChange={(event) => setEditTitle(event.target.value)}
              maxLength={200}
            />
          </Field>
          <Field label={t('recordActions.cause')}>
            <Textarea
              value={editCause}
              onChange={(event) => setEditCause(event.target.value)}
              rows={2}
              maxLength={2000}
            />
          </Field>
          <Field label={t('recordActions.solution')}>
            <Textarea
              value={editSolution}
              onChange={(event) => setEditSolution(event.target.value)}
              rows={2}
              maxLength={2000}
            />
          </Field>
          <Field label={t('recordActions.notes')}>
            <Textarea
              value={editNotes}
              onChange={(event) => setEditNotes(event.target.value)}
              rows={3}
              maxLength={5000}
            />
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label={t('recordActions.outcome')}>
              <Select
                value={editOutcome}
                onChange={(event) =>
                  setEditOutcome(
                    (RECORD_OUTCOMES as readonly string[]).includes(
                      event.target.value,
                    )
                      ? (event.target.value as RecordOutcome)
                      : 'not_solved',
                  )
                }
                options={RECORD_OUTCOMES.map((value) => ({
                  value,
                  label: t(`outcomes.${value}`),
                }))}
              />
            </Field>
            <Field label={t('recordActions.rating')}>
              <Select
                value={editRating}
                onChange={(event) => setEditRating(event.target.value)}
                options={[
                  { value: '', label: t('finish.ratingNone') },
                  ...[1, 2, 3, 4, 5].map((value) => ({
                    value: String(value),
                    label: t('finish.ratingValue', { value }),
                  })),
                ]}
              />
            </Field>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
            <Button
              type="button"
              variant="secondary"
              disabled={saving}
              onClick={() => setEditOpen(false)}
            >
              {t('recordActions.cancel')}
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {saving ? t('recordActions.saving') : t('recordActions.save')}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => {
          if (!deleting) {
            setDeleteOpen(false);
          }
        }}
        onConfirm={() => void handleDelete()}
        title={t('recordActions.deleteTitle')}
        description={t('recordActions.deleteBody')}
        confirmLabel={t('recordActions.deleteConfirm')}
        loading={deleting}
      />

      <ConfirmDialog
        open={endOpen}
        onClose={() => {
          if (!ending) {
            setEndOpen(false);
          }
        }}
        onConfirm={() => void handleEndProject()}
        title={t('recordActions.endTitle')}
        description={t('recordActions.endBody')}
        confirmLabel={t('recordActions.endConfirm')}
        loading={ending}
      />
    </div>
  );
}
