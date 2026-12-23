'use client';

/* eslint-disable @next/next/no-img-element */
// Full-size images are served from authenticated /api/uploads/[id] routes
// requiring browser session cookies.

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button, IconButton, Tech } from '@/components/ui';
import { getFocusableElements, trapFocusOnTab } from '@/components/ui/dialog';
import { cn } from '@/lib/cn';

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.5;
const WHEEL_ZOOM_STEP = 0.25;

export type PhotoViewerImage = {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  width?: number | null;
  height?: number | null;
};

export type PhotoViewerProps = {
  open: boolean;
  onClose: () => void;
  images: readonly PhotoViewerImage[];
  initialIndex?: number;
  index?: number;
  onIndexChange?: (nextIndex: number) => void;
  overlay?: ReactNode;
};

type TransformState = {
  imageId: string;
  zoom: number;
  x: number;
  y: number;
};

type PointerPoint = {
  x: number;
  y: number;
};

function clampZoom(value: number): number {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(value * 100) / 100));
}

function clampPan(offset: number, zoom: number, axisSpan: number): number {
  if (zoom <= 1) {
    return 0;
  }
  const maxPan = Math.max(120, ((zoom - 1) * axisSpan) / 2);
  return Math.max(-maxPan, Math.min(maxPan, offset));
}

function distanceBetween(a: PointerPoint, b: PointerPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function PhotoViewer({
  open,
  onClose,
  images,
  initialIndex = 0,
  index,
  onIndexChange,
  overlay,
}: PhotoViewerProps) {
  const t = useTranslations('uploads');
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const titleId = useId();

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, PointerPoint>>(new Map());
  const dragStartRef = useRef<{
    pointerId: number;
    pointerX: number;
    pointerY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const pinchStartRef = useRef<{
    distance: number;
    zoom: number;
  } | null>(null);

  const [uncontrolledIndex, setUncontrolledIndex] = useState(initialIndex);

  const rawIndex = index !== undefined ? index : uncontrolledIndex;
  const activeIndex =
    images.length > 0
      ? Math.max(0, Math.min(images.length - 1, rawIndex))
      : 0;
  const currentImage = images[activeIndex] ?? null;
  const currentImageId = currentImage?.id ?? '';

  const [transform, setTransform] = useState<TransformState>({
    imageId: currentImageId,
    zoom: 1,
    x: 0,
    y: 0,
  });

  const zoom = transform.imageId === currentImageId ? transform.zoom : 1;
  const offsetX = transform.imageId === currentImageId ? transform.x : 0;
  const offsetY = transform.imageId === currentImageId ? transform.y : 0;

  const setActiveIndex = useCallback(
    (next: number) => {
      if (images.length === 0) {
        return;
      }
      const wrapped = ((next % images.length) + images.length) % images.length;
      if (index === undefined) {
        setUncontrolledIndex(wrapped);
      }
      onIndexChange?.(wrapped);
    },
    [images.length, index, onIndexChange],
  );

  const applyTransform = useCallback(
    (nextZoom: number, nextX: number, nextY: number) => {
      const clampedZ = clampZoom(nextZoom);
      const rect = stageRef.current?.getBoundingClientRect();
      const spanX = rect?.width ?? 360;
      const spanY = rect?.height ?? 360;
      setTransform({
        imageId: currentImageId,
        zoom: clampedZ,
        x: clampPan(nextX, clampedZ, spanX),
        y: clampPan(nextY, clampedZ, spanY),
      });
    },
    [currentImageId],
  );

  const handleZoomIn = useCallback(() => {
    applyTransform(zoom + ZOOM_STEP, offsetX, offsetY);
  }, [applyTransform, offsetX, offsetY, zoom]);

  const handleZoomOut = useCallback(() => {
    const nextZoom = clampZoom(zoom - ZOOM_STEP);
    applyTransform(
      nextZoom,
      nextZoom === 1 ? 0 : offsetX,
      nextZoom === 1 ? 0 : offsetY,
    );
  }, [applyTransform, offsetX, offsetY, zoom]);

  const handleResetZoom = useCallback(() => {
    applyTransform(1, 0, 0);
  }, [applyTransform]);

  const handlePrev = useCallback(() => {
    if (images.length > 1) {
      setActiveIndex(activeIndex - 1);
    }
  }, [activeIndex, images.length, setActiveIndex]);

  const handleNext = useCallback(() => {
    if (images.length > 1) {
      setActiveIndex(activeIndex + 1);
    }
  }, [activeIndex, images.length, setActiveIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open && images.length > 0) {
      if (!dialog.open) {
        openerRef.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        dialog.showModal();
        const focusables = getFocusableElements(dialog);
        const firstFocusable = focusables[0];
        if (firstFocusable) {
          firstFocusable.focus();
        } else {
          dialog.focus();
        }
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
      const opener = openerRef.current;
      openerRef.current = null;
      if (opener && opener.isConnected) {
        opener.focus();
      }
    }
  }, [open, images.length]);

  useEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    trapFocusOnTab(event, dialogRef.current);

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (isRtl) {
        handlePrev();
      } else {
        handleNext();
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (isRtl) {
        handleNext();
      } else {
        handlePrev();
      }
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      handleZoomIn();
    } else if (event.key === '-') {
      event.preventDefault();
      handleZoomOut();
    } else if (event.key === '0') {
      event.preventDefault();
      handleResetZoom();
    }
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      onClose();
    }
  };

  const wheelStateRef = useRef({
    zoom,
    offsetX,
    offsetY,
    applyTransform,
  });

  useEffect(() => {
    wheelStateRef.current = {
      zoom,
      offsetX,
      offsetY,
      applyTransform,
    };
  }, [zoom, offsetX, offsetY, applyTransform]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }

    const onWheel = (event: globalThis.WheelEvent) => {
      event.preventDefault();
      const {
        zoom: currentZoom,
        offsetX: currentX,
        offsetY: currentY,
        applyTransform: apply,
      } = wheelStateRef.current;
      const delta = event.deltaY < 0 ? WHEEL_ZOOM_STEP : -WHEEL_ZOOM_STEP;
      const nextZoom = clampZoom(currentZoom + delta);
      apply(
        nextZoom,
        nextZoom === 1 ? 0 : currentX,
        nextZoom === 1 ? 0 : currentY,
      );
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      stage.removeEventListener('wheel', onWheel);
    };
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    const active = Array.from(pointersRef.current.values());
    if (active.length === 2 && active[0] && active[1]) {
      dragStartRef.current = null;
      pinchStartRef.current = {
        distance: Math.max(1, distanceBetween(active[0], active[1])),
        zoom,
      };
    } else if (active.length === 1 && zoom > 1) {
      pinchStartRef.current = null;
      dragStartRef.current = {
        pointerId: event.pointerId,
        pointerX: event.clientX,
        pointerY: event.clientY,
        originX: offsetX,
        originY: offsetY,
      };
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) {
      return;
    }
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    const active = Array.from(pointersRef.current.values());
    if (active.length === 2 && active[0] && active[1] && pinchStartRef.current) {
      const nextDist = distanceBetween(active[0], active[1]);
      const ratio = nextDist / pinchStartRef.current.distance;
      const nextZoom = clampZoom(pinchStartRef.current.zoom * ratio);
      applyTransform(
        nextZoom,
        nextZoom === 1 ? 0 : offsetX,
        nextZoom === 1 ? 0 : offsetY,
      );
      return;
    }

    if (
      active.length === 1 &&
      dragStartRef.current &&
      dragStartRef.current.pointerId === event.pointerId &&
      zoom > 1
    ) {
      const dx = event.clientX - dragStartRef.current.pointerX;
      const dy = event.clientY - dragStartRef.current.pointerY;
      applyTransform(
        zoom,
        dragStartRef.current.originX + dx,
        dragStartRef.current.originY + dy,
      );
    }
  };

  const handlePointerUpOrCancel = (event: PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    if (dragStartRef.current?.pointerId === event.pointerId) {
      dragStartRef.current = null;
    }
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
  };

  const zoomPercent = Math.round(zoom * 100);

  return (
    <dialog
      ref={dialogRef}
      data-testid="photo-viewer"
      tabIndex={-1}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (open) {
          onClose();
        }
      }}
      onClick={handleBackdropClick}
      onKeyDown={handleDialogKeyDown}
      className="m-auto w-[calc(100%-1.5rem)] max-w-4xl overflow-hidden rounded-card border border-line bg-card p-0 text-start text-ink shadow-[var(--shadow-float)]"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="truncate text-base font-semibold text-ink">
              {currentImage ? (
                <Tech>{currentImage.caption ?? currentImage.alt}</Tech>
              ) : (
                t('viewer.dialogTitle')
              )}
            </h2>
            {images.length > 1 ? (
              <p className="text-xs text-muted">
                {t('viewer.counter', {
                  current: String(activeIndex + 1),
                  total: String(images.length),
                })}
              </p>
            ) : null}
          </div>

          <IconButton
            label={t('viewer.close')}
            variant="quiet"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </IconButton>
        </div>

        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          className={cn(
            'relative flex min-h-[45dvh] flex-1 touch-none items-center justify-center overflow-hidden bg-page p-3 select-none',
            zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default',
          )}
        >
          {currentImage ? (
            <div
              data-testid="photo-viewer-stage"
              data-zoom={String(zoom)}
              className="relative inline-block max-h-full max-w-full transition-transform duration-100"
              style={{
                transform: `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${zoom})`,
                transformOrigin: 'center center',
              }}
            >
              <img
                data-testid="photo-viewer-image"
                src={currentImage.src}
                alt={currentImage.alt}
                width={1200}
                height={900}
                loading="lazy"
                draggable={false}
                className="block max-h-[60dvh] max-w-full object-contain select-none"
              />
              {overlay ? (
                <div className="pointer-events-none absolute inset-0">
                  {overlay}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-card px-4 py-3">
          <div className="flex items-center gap-2">
            {images.length > 1 ? (
              <>
                <IconButton
                  label={t('viewer.previous')}
                  variant="secondary"
                  onClick={handlePrev}
                >
                  <ChevronLeft className="h-5 w-5 rtl:-scale-x-100" />
                </IconButton>
                <IconButton
                  label={t('viewer.next')}
                  variant="secondary"
                  onClick={handleNext}
                >
                  <ChevronRight className="h-5 w-5 rtl:-scale-x-100" />
                </IconButton>
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <IconButton
              label={t('viewer.zoomOut')}
              variant="secondary"
              disabled={zoom <= MIN_ZOOM}
              onClick={handleZoomOut}
            >
              <ZoomOut className="h-5 w-5" />
            </IconButton>

            <Button
              data-testid="photo-viewer-zoom"
              variant="secondary"
              onClick={handleResetZoom}
              aria-label={`${t('viewer.resetZoom')} (${t('viewer.zoomPercent', { percent: String(zoomPercent) })})`}
              className="min-w-[4.5rem]"
            >
              <RotateCcw aria-hidden="true" className="h-4 w-4 shrink-0" />
              <Tech mono>
                {t('viewer.zoomPercent', { percent: String(zoomPercent) })}
              </Tech>
            </Button>

            <IconButton
              label={t('viewer.zoomIn')}
              variant="secondary"
              disabled={zoom >= MAX_ZOOM}
              onClick={handleZoomIn}
            >
              <ZoomIn className="h-5 w-5" />
            </IconButton>
          </div>
        </div>
      </div>
    </dialog>
  );
}
