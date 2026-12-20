'use client';

/* eslint-disable @next/next/no-img-element */
// Lesson pictures are served from the authenticated /api/uploads routes.

import { useCallback, useEffect, useRef, useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { PhotoViewer } from '@/modules/uploads/components/PhotoViewer';
import { getUploadThumbUrl } from '@/modules/uploads/types';
import { lessonPictureViewerImage } from '../lesson-picture-viewer';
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

const HISTORY_MARKER_KEY = '__sanadLessonPictureViewer';

function nextMarker(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function LessonPicture({
  picture,
  caption,
  isAdmin = false,
  className,
}: LessonPictureProps) {
  const t = useTranslations('academy.lesson');
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const markerRef = useRef<string | null>(null);
  const wasOpenRef = useRef(false);

  const uploadId = typeof picture.uploadId === 'string' ? picture.uploadId.trim() : '';
  const creditLabel = picture.credit ? t(CREDIT_KEYS[picture.credit]) : null;
  const viewerImage = lessonPictureViewerImage(picture, caption, creditLabel);

  const handleOpen = useCallback(() => {
    if (!uploadId) return;
    const marker = nextMarker();
    markerRef.current = marker;
    if (typeof window !== 'undefined') {
      const current = window.history.state;
      const base =
        current && typeof current === 'object'
          ? (current as Record<string, unknown>)
          : {};
      window.history.pushState({ ...base, [HISTORY_MARKER_KEY]: marker }, '');
    }
    setOpen(true);
  }, [uploadId]);

  const handleClose = useCallback(() => {
    const marker = markerRef.current;
    markerRef.current = null;
    setOpen(false);
    if (marker && typeof window !== 'undefined') {
      const state = window.history.state as Record<string, unknown> | null;
      if (state && state[HISTORY_MARKER_KEY] === marker) {
        window.history.back();
      }
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const handlePopState = (event: PopStateEvent) => {
      const marker = markerRef.current;
      if (!marker) return;
      const state =
        event.state && typeof event.state === 'object'
          ? (event.state as Record<string, unknown>)
          : null;
      if (!state || state[HISTORY_MARKER_KEY] !== marker) {
        markerRef.current = null;
        setOpen(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [open]);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      return;
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    const focusButton = () => buttonRef.current?.focus();
    focusButton();
    if (typeof window === 'undefined') return;
    const frame = window.requestAnimationFrame(focusButton);
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  if (!uploadId) {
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

  const thumbUrl = getUploadThumbUrl(uploadId);
  const hasCaption = Boolean(caption && caption.trim().length > 0);

  return (
    <figure
      data-testid="lesson-picture"
      className={cn('flex flex-col gap-2', className)}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={t('pictureOpen')}
        onClick={handleOpen}
        className="group relative block w-full overflow-hidden rounded-card border border-line bg-page text-start focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary"
      >
        <span className="block aspect-[4/3] w-full overflow-hidden">
          <img
            src={thumbUrl}
            alt={picture.alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-[1.01]"
          />
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute end-2 bottom-2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-card/95 text-ink shadow-[var(--shadow-float)]"
        >
          <ZoomIn aria-hidden="true" className="h-4 w-4" />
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

      {open && viewerImage ? (
        <PhotoViewer
          open
          onClose={handleClose}
          images={[viewerImage]}
          overlay={
            hasCaption || creditLabel ? (
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-card/90 px-3 py-2 text-start">
                {hasCaption ? (
                  <p
                    data-testid="lesson-picture-viewer-caption"
                    className="text-sm text-ink"
                    dir="auto"
                  >
                    {caption}
                  </p>
                ) : null}
                {creditLabel ? (
                  <p
                    data-testid="lesson-picture-viewer-credit"
                    className="text-xs font-medium text-muted"
                    dir="auto"
                  >
                    {creditLabel}
                  </p>
                ) : null}
              </div>
            ) : undefined
          }
        />
      ) : null}
    </figure>
  );
}
