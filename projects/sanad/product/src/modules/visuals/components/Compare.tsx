'use client';

/* eslint-disable @next/next/no-img-element */
// Comparison pictures are served from the authenticated /api/uploads routes.

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { getUploadUrl } from '@/modules/uploads/types';

export type CompareSide =
  | string
  | {
      src?: string;
      uploadId?: string;
      alt?: string;
      label?: string;
    };

export type CompareProps = {
  before?: CompareSide;
  after?: CompareSide;
  beforeImage?: CompareSide;
  afterImage?: CompareSide;
  first?: CompareSide;
  second?: CompareSide;
  expected?: CompareSide;
  own?: CompareSide;
  left?: CompareSide;
  right?: CompareSide;
  mode?: 'side_by_side' | 'side' | 'slider';
  slider?: boolean;
  layout?: 'side_by_side' | 'side' | 'slider';
  locale?: string;
  labels?: {
    before?: string;
    after?: string;
    expected?: string;
    own?: string;
    slider?: string;
  };
  className?: string;
};

type ResolvedSide = {
  src: string;
  alt: string;
  label: string;
};

function resolveSide(
  side: CompareSide | undefined,
  fallbackLabel: string,
): ResolvedSide | null {
  if (!side) {
    return null;
  }
  if (typeof side === 'string') {
    const trimmed = side.trim();
    if (!trimmed) {
      return null;
    }
    const src =
      trimmed.startsWith('/') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('data:')
        ? trimmed
        : getUploadUrl(trimmed);
    return { src, alt: fallbackLabel, label: fallbackLabel };
  }
  const src =
    side.src?.trim() ||
    (side.uploadId ? getUploadUrl(side.uploadId) : '');
  if (!src) {
    return null;
  }
  const label = side.label?.trim() || fallbackLabel;
  return { src, alt: side.alt?.trim() || label, label };
}

export function Compare({
  before,
  after,
  beforeImage,
  afterImage,
  first: firstAlias,
  second: secondAlias,
  expected,
  own,
  left,
  right,
  mode,
  slider,
  layout,
  locale = 'en',
  labels,
  className,
}: CompareProps) {
  const t = useTranslations('visuals');
  const isRtl = locale.toLowerCase().startsWith('ar');
  const firstInput =
    before ?? beforeImage ?? expected ?? firstAlias ?? left;
  const secondInput = after ?? afterImage ?? own ?? secondAlias ?? right;
  const firstFallback = before || beforeImage
    ? t('compare.before')
    : expected
      ? t('compare.expected')
      : t('compare.before');
  const secondFallback = after || afterImage
    ? t('compare.after')
    : own
      ? t('compare.own')
      : t('compare.after');
  const first = resolveSide(firstInput, labels?.before ?? labels?.expected ?? firstFallback);
  const second = resolveSide(secondInput, labels?.after ?? labels?.own ?? secondFallback);
  const effectiveMode =
    mode ??
    layout ??
    (slider === true ? 'slider' : slider === false ? 'side_by_side' : 'slider');
  const [value, setValue] = useState(50);

  if (!first || !second) {
    return null;
  }

  const sliderValue = Math.max(0, Math.min(100, value));
  const clipStyle = isRtl
    ? { clipPath: `inset(0 0 0 ${100 - sliderValue}%)` }
    : { clipPath: `inset(0 ${100 - sliderValue}% 0 0)` };
  const sliderLabel = labels?.slider ?? t('compare.sliderLabel');

  if (effectiveMode === 'slider') {
    return (
      <figure
        data-testid="visual-compare"
        data-mode="slider"
        dir={isRtl ? 'rtl' : 'ltr'}
        className={cn('flex flex-col gap-3', className)}
      >
        <div className="relative overflow-hidden rounded-card border border-line bg-page">
          <img
            src={second.src}
            alt={second.alt}
            width={800}
            height={600}
            loading="lazy"
            className="block aspect-[4/3] w-full object-cover"
          />
          <div className="absolute inset-0" style={clipStyle}>
            <img
              src={first.src}
              alt={first.alt}
              width={800}
              height={600}
              loading="lazy"
              className="block aspect-[4/3] h-full w-full object-cover"
            />
          </div>
          <span className="absolute bottom-2 start-2 rounded-full border border-line bg-card/95 px-2.5 py-1 text-xs font-medium text-ink">
            {first.label}
          </span>
          <span className="absolute bottom-2 end-2 rounded-full border border-line bg-card/95 px-2.5 py-1 text-xs font-medium text-ink">
            {second.label}
          </span>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-card"
            style={isRtl ? { right: `${sliderValue}%` } : { left: `${sliderValue}%` }}
          />
        </div>
        <label className="flex flex-col gap-1.5 text-sm text-ink">
          <span>{sliderLabel}</span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={sliderValue}
            dir={isRtl ? 'rtl' : 'ltr'}
            aria-label={sliderLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={sliderValue}
            data-testid="compare-slider"
            onChange={(event) => setValue(Number(event.target.value))}
            onKeyDown={(event) => {
              const step = event.shiftKey ? 10 : 5;
              let next: number | null = null;
              if (event.key === 'Home') {
                next = 0;
              } else if (event.key === 'End') {
                next = 100;
              } else if (event.key === 'ArrowRight') {
                next = isRtl ? sliderValue - step : sliderValue + step;
              } else if (event.key === 'ArrowLeft') {
                next = isRtl ? sliderValue + step : sliderValue - step;
              } else if (event.key === 'ArrowUp') {
                next = sliderValue + step;
              } else if (event.key === 'ArrowDown') {
                next = sliderValue - step;
              }
              if (next !== null) {
                event.preventDefault();
                setValue(Math.max(0, Math.min(100, next)));
              }
            }}
            className="h-11 w-full accent-[var(--color-primary)]"
          />
        </label>
      </figure>
    );
  }

  return (
    <figure
      data-testid="visual-compare"
      data-mode="side_by_side"
      dir={isRtl ? 'rtl' : 'ltr'}
      className={cn('grid grid-cols-1 gap-3 sm:grid-cols-2', className)}
    >
      {[first, second].map((side, index) => (
        <div
          key={`${side.src}-${index}`}
          className="flex flex-col gap-2 overflow-hidden rounded-card border border-line bg-card p-2"
        >
          <img
            src={side.src}
            alt={side.alt}
            width={800}
            height={600}
            loading="lazy"
            className="block aspect-[4/3] w-full rounded-control object-cover"
          />
          <span className="text-center text-sm font-medium text-ink">
            {side.label}
          </span>
        </div>
      ))}
    </figure>
  );
}

export default Compare;
