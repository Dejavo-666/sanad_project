'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Paperclip, Plus, Send, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Button,
  Field,
  Input,
  Notice,
  Select,
  Tech,
  Textarea,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { cn } from '@/lib/cn';
import {
  PhotoViewer,
  type PhotoViewerImage,
} from '@/modules/uploads/components/PhotoViewer';
import { UploadButton } from '@/modules/uploads/components/UploadButton';
import { UploadGrid } from '@/modules/uploads/components/UploadGrid';
import type { Upload } from '@/modules/uploads/types';
import type { AiStatus } from '@/server/ai/types';
import {
  MAX_EXPERT_MESSAGE_CHARS,
  MAX_EXPERT_MESSAGE_FILES,
  type ExpertAskFor,
} from '../types';
import { VoiceButton } from './VoiceButton';

const MEASUREMENT_UNIT_OPTIONS = [
  { value: 'mm', label: 'mm' },
  { value: 'cm', label: 'cm' },
  { value: 'in', label: 'in' },
  { value: 'Nm', label: 'Nm' },
  { value: 'ft-lb', label: 'ft-lb' },
  { value: 'bar', label: 'bar' },
  { value: 'psi', label: 'psi' },
  { value: 'V', label: 'V' },
  { value: 'A', label: 'A' },
  { value: 'W', label: 'W' },
  { value: '°C', label: '°C' },
  { value: '°F', label: '°F' },
  { value: 'L', label: 'L' },
  { value: 'mL', label: 'mL' },
  { value: 'g', label: 'g' },
  { value: 'kg', label: 'kg' },
] as const;

export type ComposerSendPayload = {
  text: string;
  uploadIds: string[];
  uploads: Upload[];
};

export type ComposerProps = {
  locale: LocaleCode;
  aiStatus: AiStatus;
  disabled?: boolean;
  sending?: boolean;
  value?: string;
  onValueChange?: (next: string) => void;
  maxFiles?: number;
  maxChars?: number;
  measurementPrompt?: ExpertAskFor | null;
  onClearMeasurementPrompt?: () => void;
  photoPrompt?: ExpertAskFor | null;
  photoTriggerCount?: number;
  onClearPhotoPrompt?: () => void;
  focusTextCount?: number;
  onSend: (payload: ComposerSendPayload) => Promise<boolean | void> | boolean | void;
  className?: string;
};

export function Composer({
  locale,
  aiStatus,
  disabled = false,
  sending = false,
  value,
  onValueChange,
  maxFiles = MAX_EXPERT_MESSAGE_FILES,
  maxChars = MAX_EXPERT_MESSAGE_CHARS,
  measurementPrompt = null,
  onClearMeasurementPrompt,
  photoPrompt = null,
  photoTriggerCount = 0,
  onClearPhotoPrompt,
  focusTextCount = 0,
  onSend,
  className,
}: ComposerProps) {
  const t = useTranslations('expert');

  const [internalText, setInternalText] = useState('');
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [showUploader, setShowUploader] = useState(true);

  const [measureValue, setMeasureValue] = useState('');
  const [measureUnit, setMeasureUnit] = useState('mm');
  const [measureError, setMeasureError] = useState<string | null>(null);

  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const measureInputRef = useRef<HTMLInputElement | null>(null);
  const uploadBoxRef = useRef<HTMLDivElement | null>(null);
  const lastPhotoTriggerRef = useRef(0);
  const lastFocusCountRef = useRef(0);

  const text = value !== undefined ? value : internalText;
  const setText = (next: string) => {
    const clipped = next.slice(0, maxChars);
    if (value === undefined) {
      setInternalText(clipped);
    }
    onValueChange?.(clipped);
  };

  useEffect(() => {
    if (photoTriggerCount > lastPhotoTriggerRef.current) {
      lastPhotoTriggerRef.current = photoTriggerCount;
      const root = uploadBoxRef.current;
      const cameraInput = root?.querySelector<HTMLInputElement>(
        '[data-testid="upload-camera-input"]',
      );
      const fileInput = root?.querySelector<HTMLInputElement>(
        '[data-testid="upload-file-input"]',
      );
      (cameraInput ?? fileInput)?.click();
    }
  }, [photoTriggerCount]);

  useEffect(() => {
    if (focusTextCount > lastFocusCountRef.current) {
      lastFocusCountRef.current = focusTextCount;
      textareaRef.current?.focus();
    }
  }, [focusTextCount]);

  useEffect(() => {
    if (measurementPrompt) {
      measureInputRef.current?.focus();
    }
  }, [measurementPrompt]);

  if (!aiStatus.available) {
    const reasonText =
      aiStatus.reason === 'budget_reached'
        ? t('aiUnavailable.budgetReached')
        : t('aiUnavailable.noKey');

    return (
      <div
        data-testid="expert-ai-unavailable"
        className={cn('w-full', className)}
      >
        <Notice tone="warning" title={t('aiUnavailable.title')}>
          {reasonText}
        </Notice>
      </div>
    );
  }

  const photoUploads = uploads.filter((upload) => upload.kind === 'image');
  const viewerImages: PhotoViewerImage[] = photoUploads.map((upload) => ({
    id: upload.id,
    src: upload.url,
    alt: upload.originalName,
    width: upload.width,
    height: upload.height,
  }));

  const isDisabled = disabled || sending;
  const canSend =
    !isDisabled && (text.trim().length > 0 || uploads.length > 0);
  const atFileLimit = uploads.length >= maxFiles;

  const handleUploaded = (upload: Upload) => {
    if (uploads.length >= maxFiles) {
      setUploadError(t('composer.maxFilesReached', { max: String(maxFiles) }));
      return;
    }
    setUploadError(null);
    setUploads((current) => {
      if (
        current.length >= maxFiles ||
        current.some((item) => item.id === upload.id)
      ) {
        return current;
      }
      return [...current, upload];
    });
    if (photoPrompt) {
      onClearPhotoPrompt?.();
    }
  };

  const handleAddMeasurement = () => {
    const trimmed = measureValue.trim();
    const numeric = Number(trimmed);
    if (trimmed.length === 0 || !Number.isFinite(numeric)) {
      setMeasureError(t('composer.measurementInvalid'));
      return;
    }

    const label = measurementPrompt?.what?.trim();
    const snippet = label
      ? `${label}: ${trimmed} ${measureUnit}`
      : `${trimmed} ${measureUnit}`;
    const nextText = text.trim().length > 0 ? `${text.trim()}\n${snippet}` : snippet;

    setText(nextText);
    setMeasureValue('');
    setMeasureError(null);
    onClearMeasurementPrompt?.();
    textareaRef.current?.focus();
  };

  const handleTranscribed = (spoken: string) => {
    const nextText =
      text.trim().length > 0 ? `${text.trim()} ${spoken}` : spoken;
    setText(nextText);
    textareaRef.current?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSend) {
      return;
    }

    setFormError(null);
    const currentText = text.trim();
    const currentUploads = uploads;

    try {
      const outcome = await onSend({
        text: currentText,
        uploadIds: currentUploads.map((u) => u.id),
        uploads: currentUploads,
      });
      if (outcome !== false) {
        setText('');
        setUploads([]);
        setUploadError(null);
        onClearMeasurementPrompt?.();
        onClearPhotoPrompt?.();
      }
    } catch {
      setFormError(t('composer.sendError'));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-testid="expert-composer"
      className={cn(
        'flex flex-col gap-3 rounded-card border border-line bg-card p-4 text-start',
        className,
      )}
    >
      {photoPrompt ? (
        <Notice
          tone="info"
          action={
            <Button
              type="button"
              variant="quiet"
              onClick={() => onClearPhotoPrompt?.()}
            >
              <X aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('composer.measurementCancel')}</span>
            </Button>
          }
        >
          {t('composer.photoPromptNotice', { what: photoPrompt.what })}
        </Notice>
      ) : null}

      {measurementPrompt ? (
        <div
          data-testid="measurement-panel"
          className="flex flex-col gap-3 rounded-control border border-primary/30 bg-primary-soft p-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-ink">
                {t('composer.measurementTitle', {
                  what: measurementPrompt.what,
                })}
              </p>
              <p className="text-xs text-muted">{measurementPrompt.why}</p>
            </div>
            <Button
              type="button"
              variant="quiet"
              onClick={() => {
                setMeasureError(null);
                onClearMeasurementPrompt?.();
              }}
            >
              <X aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{t('composer.measurementCancel')}</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Field
              label={t('composer.measurementValueLabel')}
              error={measureError ?? undefined}
            >
              {(control) => (
                <Input
                  ref={measureInputRef}
                  id={control.id}
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  value={measureValue}
                  onChange={(e) => {
                    setMeasureValue(e.target.value);
                    setMeasureError(null);
                  }}
                  placeholder={t('composer.measurementValuePlaceholder')}
                  aria-describedby={control.describedBy}
                  aria-invalid={control.invalid || undefined}
                />
              )}
            </Field>

            <Field label={t('composer.measurementUnitLabel')}>
              {(control) => (
                <Select
                  id={control.id}
                  value={measureUnit}
                  onChange={(e) => setMeasureUnit(e.target.value)}
                  options={[...MEASUREMENT_UNIT_OPTIONS]}
                  aria-describedby={control.describedBy}
                />
              )}
            </Field>

            <div className="flex items-end">
              <Button
                type="button"
                variant="primary"
                fullWidth
                onClick={handleAddMeasurement}
                data-testid="measurement-add-button"
              >
                <Plus aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{t('composer.measurementAdd')}</span>
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <Field label={t('composer.label')} error={formError ?? undefined}>
        {(control) => (
          <Textarea
            ref={textareaRef}
            id={control.id}
            name="expert-message"
            rows={3}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t('composer.placeholder')}
            maxLength={maxChars}
            disabled={isDisabled}
            aria-describedby={control.describedBy}
            aria-invalid={control.invalid || undefined}
            data-testid="expert-message-input"
          />
        )}
      </Field>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          {t('composer.filesLimit', {
            count: String(uploads.length),
            max: String(maxFiles),
          })}
        </span>
        <span>
          <Tech mono>
            {t('composer.charCount', {
              count: String(text.length),
              max: String(maxChars),
            })}
          </Tech>
        </span>
      </div>

      {uploadError ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {uploadError}
        </p>
      ) : null}

      <div
        ref={uploadBoxRef}
        className={cn(!showUploader && 'hidden')}
      >
        <UploadButton
          kinds={['image', 'document', 'video', 'audio']}
          multiple
          disabled={isDisabled || atFileLimit}
          onUploaded={handleUploaded}
          onError={(message) => setUploadError(message)}
        />
      </div>

      {uploads.length > 0 ? (
        <UploadGrid
          uploads={uploads}
          onRemove={(upload) => {
            setUploads((current) =>
              current.filter((entry) => entry.id !== upload.id),
            );
            setUploadError(null);
          }}
          onOpen={(upload) => {
            const idx = photoUploads.findIndex(
              (entry) => entry.id === upload.id,
            );
            if (idx >= 0) {
              setViewerIndex(idx);
              setViewerOpen(true);
            }
          }}
        />
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="quiet"
            disabled={isDisabled}
            onClick={() => setShowUploader((prev) => !prev)}
          >
            <Paperclip aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>
              {showUploader
                ? t('composer.hideFiles')
                : t('composer.attachFiles')}
            </span>
          </Button>

          <VoiceButton
            locale={locale}
            disabled={isDisabled}
            onTranscribed={handleTranscribed}
          />
        </div>

        <Button
          type="submit"
          variant="action"
          size="lg"
          loading={sending}
          disabled={!canSend}
          data-testid="expert-send-button"
        >
          <Send
            aria-hidden="true"
            className="h-5 w-5 shrink-0 rtl:-scale-x-100"
          />
          <span>{sending ? t('composer.sending') : t('composer.send')}</span>
        </Button>
      </div>

      <PhotoViewer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        images={viewerImages}
        index={viewerIndex}
        onIndexChange={setViewerIndex}
      />
    </form>
  );
}
