'use client';

/* eslint-disable @next/next/no-img-element */
// Illustrations are served from the authenticated /api/uploads routes.

import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { getUploadUrl } from '@/modules/uploads/types';
import type { VisualStatus } from '../types';

export type IllustrationProps = {
  uploadId?: string | null;
  alt?: string;
  status?: VisualStatus;
  errorCode?: string | null;
  locale?: string;
  className?: string;
  /** True only for the picture a person is looking at first, such as the step's. */
  immediate?: boolean;
};

export function Illustration({
  uploadId,
  alt,
  status = uploadId ? 'ready' : 'pending',
  errorCode,
  className,
  immediate = false,
}: IllustrationProps) {
  const t = useTranslations('visuals');
  if (status === 'ready' && uploadId) {
    return (
      <figure
        data-testid="visual-illustration"
        className={cn('flex flex-col gap-2', className)}
      >
        <div className="overflow-hidden rounded-card border border-line bg-page">
          <img
            src={getUploadUrl(uploadId)}
            alt={alt?.trim() || t('illustration.altFallback')}
            width={800}
            height={600}
            loading={immediate ? 'eager' : 'lazy'}
            className="block aspect-[4/3] w-full object-cover"
          />
        </div>
        <figcaption className="text-sm text-muted">
          {t('illustration.label')}
        </figcaption>
      </figure>
    );
  }
  const explanation =
    errorCode === 'budget_reached'
      ? t('budgetExplanation')
      : errorCode === 'ai_unavailable' || errorCode === 'no_key'
        ? t('aiUnavailable')
        : status === 'failed'
          ? t('illustration.failed')
          : t('pending');
  return (
    <div
      data-testid="visual-illustration-placeholder"
      data-status={status}
      className={cn(
        'flex min-h-28 items-center justify-center rounded-card border border-dashed border-line bg-page p-4 text-center text-sm text-muted',
        className,
      )}
    >
      {explanation}
    </div>
  );
}

export default Illustration;
