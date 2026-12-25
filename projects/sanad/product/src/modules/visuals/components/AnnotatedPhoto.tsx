'use client';

/* eslint-disable @next/next/no-img-element */
// Photos are served from the authenticated /api/uploads routes.

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { getUploadUrl } from '@/modules/uploads/types';
import {
  isValidPhotoBox,
  sanitizePhotoMarks,
  type AnnotatedPhotoSpec,
  type PhotoMark,
  type PhotoMarkKind,
  type VisualView,
} from '../types';

export type AnnotatedPhotoProps = {
  uploadId?: string;
  marks?: readonly PhotoMark[];
  spec?: Partial<AnnotatedPhotoSpec>;
  visual?: Pick<VisualView, 'id' | 'uploadId' | 'spec' | 'hiddenMarks'>;
  hiddenMarks?: readonly number[];
  locale?: string;
  projectId?: string;
  visualId?: string;
  readOnly?: boolean;
  alt?: string;
  className?: string;
  immediate?: boolean;
  onHideMark?: (index: number) => void;
};

const MARK_COLORS: Record<PhotoMarkKind, string> = {
  part: 'var(--color-primary)',
  look_here: 'var(--color-info)',
  danger: 'var(--color-danger)',
  direction: 'var(--color-action)',
};

const MARK_BADGES: Record<PhotoMarkKind, string> = {
  part: 'bg-primary text-on-solid',
  look_here: 'bg-info text-on-solid',
  danger: 'bg-danger text-on-solid',
  direction: 'bg-action text-on-solid',
};

export function AnnotatedPhoto({
  uploadId,
  marks,
  spec,
  visual,
  hiddenMarks,
  locale = 'en',
  projectId,
  visualId,
  readOnly = false,
  alt,
  className,
  immediate = false,
  onHideMark,
}: AnnotatedPhotoProps) {
  const t = useTranslations('visuals');
  const visualSpec = visual?.spec as Partial<AnnotatedPhotoSpec> | undefined;
  const resolvedUploadId = uploadId ?? visual?.uploadId ?? '';
  const resolvedMarks: readonly PhotoMark[] =
    marks ??
    (Array.isArray(spec?.marks)
      ? sanitizePhotoMarks(spec.marks)
      : Array.isArray(visualSpec?.marks)
        ? sanitizePhotoMarks(visualSpec.marks)
        : []);
  const resolvedHiddenMarks =
    hiddenMarks ??
    spec?.hiddenMarks ??
    visual?.hiddenMarks ??
    visualSpec?.hiddenMarks ??
    [];
  const resolvedVisualId = visualId ?? visual?.id;
  const [hidden, setHidden] = useState<Set<number>>(
    () => new Set(resolvedHiddenMarks),
  );
  const [hideError, setHideError] = useState<string | null>(null);
  const visible = resolvedMarks
    .map((mark, index) => ({ mark, index }))
    .filter(
      (entry) =>
        !hidden.has(entry.index) &&
        isValidPhotoBox(entry.mark.box) &&
        entry.mark.label.trim().length > 0,
    );
  const isRtl = locale.toLowerCase().startsWith('ar');
  const canHide = !readOnly && Boolean(projectId && resolvedVisualId);
  if (!resolvedUploadId) {
    return null;
  }

  const hideMark = async (index: number) => {
    if (!projectId || !resolvedVisualId) {
      return;
    }
    setHideError(null);
    try {
      const response = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/visuals`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-locale': locale === 'ar' ? 'ar' : 'en',
          },
          body: JSON.stringify({
            action: 'hide_mark',
            visualId: resolvedVisualId,
            markIndex: index,
          }),
        },
      );
      if (!response.ok) {
        setHideError(t('annotatedPhoto.hideFailed'));
        return;
      }
    } catch {
      setHideError(t('annotatedPhoto.hideFailed'));
      return;
    }
    setHidden((previous) => {
      const next = new Set(previous);
      next.add(index);
      return next;
    });
    onHideMark?.(index);
  };

  return (
    <figure
      data-testid="visual-annotated-photo"
      className={cn('flex flex-col gap-3', className)}
    >
      <div className="relative w-full overflow-hidden rounded-card border border-line bg-page">
        <img
          src={getUploadUrl(resolvedUploadId)}
          alt={alt?.trim() || t('annotatedPhoto.alt')}
          width={1000}
          height={1000}
          loading={immediate ? 'eager' : 'lazy'}
          className="block h-auto w-full"
        />
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {visible.map(({ mark, index }) => {
            const [y0, x0, y1, x1] = mark.box;
            const color = MARK_COLORS[mark.kind];
            return (
              <rect
                key={`box-${index}`}
                data-mark-index={index}
                data-mark-kind={mark.kind}
                x={x0}
                y={y0}
                width={Math.max(0, x1 - x0)}
                height={Math.max(0, y1 - y0)}
                fill="none"
                stroke={color}
                strokeWidth={3}
                vectorEffect="non-scaling-stroke"
                rx={8}
              />
            );
          })}
        </svg>
        {visible.map(({ mark, index }) => {
          const [y0, x0] = mark.box;
          return (
            <span
              key={`badge-${index}`}
              data-mark-badge={index}
              aria-hidden="true"
              className={cn(
                'absolute inline-flex h-7 min-w-7 -translate-y-1/2 translate-x-[-50%] items-center justify-center rounded-full px-1.5 text-xs font-semibold shadow-[var(--shadow-float)]',
                MARK_BADGES[mark.kind],
              )}
              style={{ left: `${x0 / 10}%`, top: `${y0 / 10}%` }}
            >
              {index + 1}
            </span>
          );
        })}
      </div>

      <figcaption className="text-sm text-muted">
        {t('annotatedPhoto.caption')}
      </figcaption>

      {visible.length > 0 ? (
        <ol
          data-testid="annotated-photo-legend"
          className="flex flex-col gap-2"
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          {visible.map(({ mark, index }) => (
            <li
              key={`legend-${index}`}
              data-legend-mark={index}
              className="flex flex-wrap items-center gap-2 text-sm text-ink"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                  MARK_BADGES[mark.kind],
                )}
              >
                {index + 1}
              </span>
              <span className="rounded-full border border-line bg-page px-2 py-0.5 text-xs font-medium text-muted">
                {t(`markKinds.${mark.kind}`)}
              </span>
              <span className="min-w-0 flex-1 break-words">{mark.label}</span>
              {canHide ? (
                <button
                  type="button"
                  onClick={() => void hideMark(index)}
                  data-testid={`hide-mark-${index}`}
                  className="inline-flex min-h-11 shrink-0 items-center rounded-control border border-line bg-card px-3 text-xs font-medium text-primary transition-colors duration-150 hover:bg-primary-soft"
                >
                  {t('annotatedPhoto.markWrong')}
                </button>
              ) : null}
            </li>
          ))}
        </ol>
      ) : null}
      {hideError ? (
        <p role="alert" className="text-sm text-danger">
          {hideError}
        </p>
      ) : null}
    </figure>
  );
}

export default AnnotatedPhoto;
