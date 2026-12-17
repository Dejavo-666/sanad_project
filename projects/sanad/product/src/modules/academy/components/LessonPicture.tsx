'use client';

/* eslint-disable @next/next/no-img-element */
// Lesson pictures are served from the authenticated /api/uploads routes.

import { useEffect, useId, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { IconButton } from '@/components/ui';
import { cn } from '@/lib/cn';
import { getUploadThumbUrl, getUploadUrl } from '@/modules/uploads/types';
import type { Picture, PictureCredit } from '../types';

export type LessonPictureProps = {
  picture: Picture;
  caption?: string;
  isAdmin?: boolean;
  className?: string;
};

const CREDIT_KEYS: Record<
  PictureCredit,
  'pictureCreditAi' | 'pictureCreditPhoto' | 'pictureCreditDrawing'
> = {
  ai_illustration: 'pictureCreditAi',
  photo: 'pictureCreditPhoto',
  drawing: 'pictureCreditDrawing',
};

export function LessonPicture({
  picture,
  caption,
  isAdmin = false,
  className,
}: LessonPictureProps) {
  const t = useTranslations('academy.lesson');
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!picture.uploadId) {
    if (!isAdmin) {
      return null;
    }
    return (
      <div
        data-testid="lesson-picture-wanted"
        className={cn(
          'flex flex-col gap-2 rounded-card border border-dashed border-line bg-page p-4 text-start',
          className,
        )}
      >
        <p className="text-sm font-semibold text-ink">{t('pictureWanted')}</p>
        <p className="text-sm text-muted">{picture.brief}</p>
      </div>
    );
  }

  const uploadId = picture.uploadId;
  const thumbUrl = getUploadThumbUrl(uploadId);
  const fullUrl = getUploadUrl(uploadId);
  const creditLabel = picture.credit ? t(CREDIT_KEYS[picture.credit]) : null;
  const hasCaption = Boolean(caption && caption.trim().length > 0);

  return (
    <figure
      data-testid="lesson-picture"
      className={cn('flex flex-col gap-2', className)}
    >
      <button
        type="button"
        aria-label={t('pictureOpen')}
        onClick={() => setOpen(true)}
        className="group block w-full overflow-hidden rounded-card border border-line bg-page text-start focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary"
      >
        <span className="block aspect-[4/3] w-full overflow-hidden">
          <img
            src={thumbUrl}
            alt={picture.alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-[1.01]"
          />
        </span>
      </button>

      {hasCaption ? (
        <figcaption className="text-sm text-muted">{caption}</figcaption>
      ) : null}
      {creditLabel ? (
        <span
          data-testid="lesson-picture-credit"
          className="text-xs font-medium text-muted"
        >
          {creditLabel}
        </span>
      ) : null}

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-card border border-line bg-card p-0 text-start text-ink shadow-[var(--shadow-float)]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
              <h2
                id={titleId}
                className="min-w-0 flex-1 truncate text-base font-semibold text-ink"
              >
                {hasCaption ? caption : t('pictureDialogLabel')}
              </h2>
              <IconButton
                label={t('pictureClose')}
                variant="quiet"
                onClick={() => setOpen(false)}
              >
                <X className="h-5 w-5" />
              </IconButton>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-page p-3">
              <img
                src={fullUrl}
                alt={picture.alt}
                className="block max-h-[75dvh] max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      ) : null}
    </figure>
  );
}
