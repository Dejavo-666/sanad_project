'use client';

import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Checkbox,
  Field,
  Notice,
  Select,
  Textarea,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import { UploadButton } from '@/modules/uploads/components/UploadButton';
import { UploadGrid } from '@/modules/uploads/components/UploadGrid';
import type { Upload } from '@/modules/uploads/types';
import type {
  PracticalSubmissionStatus,
  SkillProjectChoice,
} from '../types';

export type PracticalSubmissionFormProps = {
  taskId: string;
  locale: LocaleCode;
  projectChoices: readonly SkillProjectChoice[];
  lockedStatus: PracticalSubmissionStatus | null;
};

export function PracticalSubmissionForm({
  taskId,
  locale,
  projectChoices,
  lockedStatus,
}: PracticalSubmissionFormProps) {
  const t = useTranslations('skills.practical');
  const router = useRouter();
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [notes, setNotes] = useState('');
  const [projectId, setProjectId] = useState('');
  const [ownWork, setOwnWork] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedNow, setSubmittedNow] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveLocked =
    lockedStatus === 'submitted' || lockedStatus === 'approved'
      ? lockedStatus
      : null;
  const disabled = Boolean(effectiveLocked) || submittedNow || submitting;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) return;
    setError(null);
    const trimmedNotes = notes.trim();
    if (trimmedNotes.length === 0) {
      setError(t('errorNoNotes'));
      return;
    }
    if (!ownWork) {
      setError(t('errorOwnWork'));
      return;
    }
    const imageCount = uploads.filter((u) => u.kind === 'image').length;
    const videoCount = uploads.filter((u) => u.kind === 'video').length;
    const evidenceOk =
      (uploads.length === imageCount &&
        imageCount >= 2 &&
        imageCount <= 10) ||
      (videoCount === 1 && uploads.length === 1);
    if (!evidenceOk) {
      setError(t('errorUploads'));
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/practical/${encodeURIComponent(taskId)}/submissions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale,
          },
          body: JSON.stringify({
            uploadIds: uploads.map((upload) => upload.id),
            notes: trimmedNotes,
            projectId: projectId.length > 0 ? projectId : null,
            ownWorkConfirmed: ownWork,
            locale,
          }),
        },
      );
      if (!response.ok) {
        let message = t('errorGeneric');
        try {
          const payload = (await response.json()) as {
            error?: { message?: string };
          };
          if (payload.error?.message) message = payload.error.message;
        } catch {
          // wf-ok: keep the localized fallback when the error body is not JSON.
        }
        setError(message);
        setSubmitting(false);
        return;
      }
      setSubmittedNow(true);
      setSubmitting(false);
      router.refresh();
    } catch {
      setError(t('errorGeneric'));
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
      data-testid="practical-submission-form"
    >
      {effectiveLocked === 'submitted' || submittedNow ? (
        <Notice tone="success" title={t('submittedTitle')} live>
          {t('submittedText')}
        </Notice>
      ) : null}
      {effectiveLocked === 'approved' ? (
        <Notice tone="success" title={t('approvedTitle')} live>
          {t('approvedText')}
        </Notice>
      ) : null}

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-ink">{t('evidenceLabel')}</p>
        <p className="text-sm text-muted">{t('evidenceHint')}</p>
        <UploadButton
          kinds={['image', 'video']}
          multiple
          disabled={disabled || uploads.length >= 10}
          onUploaded={(upload) =>
            setUploads((current) => {
              if (current.some((entry) => entry.id === upload.id)) {
                return current;
              }
              return [...current, upload];
            })
          }
          onError={(message) => setError(message)}
        />
        <UploadGrid
          uploads={uploads}
          onRemove={(upload) =>
            setUploads((current) =>
              current.filter((entry) => entry.id !== upload.id),
            )
          }
        />
      </div>

      <Field id="practical-notes" label={t('notesLabel')} required>
        <Textarea
          id="practical-notes"
          data-testid="submission-notes-input"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder={t('notesPlaceholder')}
          disabled={disabled}
          dir="auto"
          maxLength={5000}
        />
      </Field>

      <Field id="practical-project" label={t('projectLabel')}>
        <Select
          id="practical-project"
          data-testid="submission-project-select"
          value={projectId}
          onChange={(event) => setProjectId(event.target.value)}
          disabled={disabled}
          options={[
            { value: '', label: t('projectNone') },
            ...projectChoices.map((project) => ({
              value: project.id,
              label: project.title,
            })),
          ]}
        />
      </Field>

      <Checkbox
        data-testid="own-work-checkbox"
        label={t('ownWorkLabel')}
        description={t('ownWorkDescription')}
        checked={ownWork}
        disabled={disabled}
        onChange={(event) => setOwnWork(event.target.checked)}
      />

      {error ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}

      <div>
        <Button
          type="submit"
          variant="action"
          size="lg"
          loading={submitting}
          disabled={disabled}
          data-testid="practical-submit-button"
        >
          <Send aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{submitting ? t('submitting') : t('submitButton')}</span>
        </Button>
      </div>
    </form>
  );
}
