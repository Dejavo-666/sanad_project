'use client';

/* eslint-disable @next/next/no-img-element */
// Pictures are served through the authenticated upload routes.

import { useId, useRef, useState, type ChangeEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Badge, Button, Field, Input, Notice, Select, Textarea } from '@/components/ui';
import { getUploadThumbUrl } from '@/modules/uploads/types';
import type { Picture, PictureCredit } from '@/modules/academy/types';
import type { LessonEditorLocale } from '../types';
import { uploadPictureFile } from './media-upload';

export type PicturePatch = {
  brief?: string;
  alt?: string;
  uploadId?: string | null;
  credit?: PictureCredit | null;
};

export type PictureSlotEditorProps = {
  locale: LessonEditorLocale;
  otherLocale: LessonEditorLocale;
  picture: Picture;
  otherPicture: Picture | null;
  path: string;
  errors: Record<string, string>;
  onChange: (patch: PicturePatch, shared: boolean) => void;
  onRemoveSlot?: () => void;
};

export function PictureSlotEditor({
  locale,
  otherLocale,
  picture,
  otherPicture,
  path,
  errors,
  onChange,
  onRemoveSlot,
}: PictureSlotEditorProps) {
  const t = useTranslations('lessonEditor');
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [confirmRemoveSlot, setConfirmRemoveSlot] = useState(false);
  const hasUpload = Boolean(picture.uploadId && picture.uploadId.trim().length > 0);
  const needsOtherLabel = otherLocale === 'ar' ? t('editor.needsArabic') : t('editor.needsEnglish');
  const otherBriefEmpty = !otherPicture || otherPicture.brief.trim().length === 0;
  const otherAltEmpty = !otherPicture || otherPicture.alt.trim().length === 0;

  const creditOptions: Array<{ value: PictureCredit; label: string }> = [
    { value: 'photo', label: t('picture.creditPhoto') },
    { value: 'drawing', label: t('picture.creditDrawing') },
    { value: 'ai_illustration', label: t('picture.creditAi') },
  ];

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const uploadId = await uploadPictureFile(file, locale);
      onChange(
        {
          uploadId,
          credit: picture.credit ?? 'photo',
        },
        true,
      );
    } catch {
      setUploadError(t('picture.uploadFailed'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      data-testid="picture-slot"
      data-picture-path={path}
      className="flex flex-col gap-3 rounded-card border border-line bg-page/50 p-4"
    >
      <input
        id={inputId}
        ref={inputRef}
        data-testid="picture-file-input"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif"
        className="hidden"
        tabIndex={-1}
        onChange={(event) => void handleFile(event)}
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">{t('picture.current')}</p>
          {hasUpload && picture.uploadId ? (
            <div className="mt-2 max-w-xs overflow-hidden rounded-control border border-line bg-card">
              <img
                src={getUploadThumbUrl(picture.uploadId)}
                alt={t('picture.pictureAlt')}
                width={800}
                height={600}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          ) : (
            <p className="mt-1 text-sm text-muted">{t('picture.noPicture')}</p>
          )}
        </div>

        <div className="flex flex-wrap items-start gap-2">
          <Button
            type="button"
            variant={hasUpload ? 'secondary' : 'primary'}
            size="md"
            loading={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading
              ? t('picture.uploading')
              : hasUpload
                ? t('picture.replacePicture')
                : t('picture.uploadPicture')}
          </Button>
          {hasUpload ? (
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setConfirmRemove(true)}
            >
              {t('picture.removePicture')}
            </Button>
          ) : null}
        </div>
      </div>

      {uploadError ? (
        <Notice tone="danger" live>
          {uploadError}
        </Notice>
      ) : null}

      {confirmRemove ? (
        <div className="rounded-control border border-warning/40 bg-warning-soft/50 p-3">
          <p className="text-sm font-medium text-ink">{t('picture.removeConfirm')}</p>
          <p className="mt-1 text-sm text-muted">{t('picture.removeConfirmText')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="danger"
              onClick={() => {
                onChange({ uploadId: null, credit: null }, true);
                setConfirmRemove(false);
              }}
            >
              {t('picture.removeConfirmButton')}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setConfirmRemove(false)}>
              {t('picture.cancel')}
            </Button>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field
          label={t('picture.brief')}
          hint={t('picture.briefHint')}
          error={errors[`${path}.brief`]}
        >
          <Textarea
            value={picture.brief}
            onChange={(event) => onChange({ brief: event.target.value }, false)}
            rows={2}
            autoGrow={false}
          />
        </Field>
        <Field
          label={
            otherAltEmpty
              ? `${t('picture.alt')} (${needsOtherLabel})`
              : t('picture.alt')
          }
          hint={t('picture.altHint')}
          error={errors[`${path}.alt`]}
        >
          <Input
            type="text"
            value={picture.alt}
            onChange={(event) => onChange({ alt: event.target.value }, false)}
          />
        </Field>
      </div>
      {otherBriefEmpty || otherAltEmpty ? (
        <div>
          <Badge tone="warning">{needsOtherLabel}</Badge>
        </div>
      ) : null}
      {errors[`${path}.credit`] ? (
        <p role="alert" className="text-sm text-danger">
          {errors[`${path}.credit`]}
        </p>
      ) : null}

      <Field label={t('picture.creditLabel')}>
        <Select
          value={picture.credit ?? 'photo'}
          options={creditOptions}
          onChange={(event) => {
            const value = event.target.value;
            const credit: PictureCredit =
              value === 'drawing' || value === 'ai_illustration' ? value : 'photo';
            onChange({ credit }, true);
          }}
        />
      </Field>

      {onRemoveSlot ? (
        confirmRemoveSlot ? (
          <div className="rounded-control border border-danger/30 bg-danger-soft/40 p-3">
            <p className="text-sm font-medium text-ink">{t('picture.removeSlotConfirm')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="danger"
                onClick={() => {
                  onRemoveSlot();
                  setConfirmRemoveSlot(false);
                }}
              >
                {t('picture.removeStepPicture')}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setConfirmRemoveSlot(false)}
              >
                {t('picture.cancel')}
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <Button
              type="button"
              variant="quiet"
              onClick={() => setConfirmRemoveSlot(true)}
            >
              {t('picture.removeStepPicture')}
            </Button>
          </div>
        )
      ) : null}
    </div>
  );
}
