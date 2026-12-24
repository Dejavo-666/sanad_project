'use client';

/* eslint-disable @next/next/no-img-element */
// Uploaded thumbnails are served from authenticated /api/uploads/[id]/thumb routes
// that rely on browser session cookies rather than next/image's unauthenticated optimizer.

import { FileText, Film, Music, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge, IconButton, Tech } from '@/components/ui';
import { cn } from '@/lib/cn';
import { formatFileSize, type Upload } from '../types';

export type UploadGridProps = {
  uploads: readonly Upload[];
  onRemove?: (upload: Upload) => void | Promise<void>;
  onOpen?: (upload: Upload, index: number) => void;
  removingIds?: ReadonlySet<string>;
  className?: string;
};

export function UploadGrid({
  uploads,
  onRemove,
  onOpen,
  removingIds,
  className,
}: UploadGridProps) {
  const t = useTranslations('uploads');

  if (uploads.length === 0) {
    return (
      <p className={cn('text-sm text-muted', className)}>{t('grid.empty')}</p>
    );
  }

  return (
    <ul
      aria-label={t('grid.listLabel')}
      className={cn(
        'grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4',
        className,
      )}
    >
      {uploads.map((upload, index) => {
        const isRemoving = removingIds?.has(upload.id) ?? false;
        const previewSrc = upload.thumbUrl ?? (upload.kind === 'image' ? upload.url : null);

        return (
          <li
            key={upload.id}
            data-testid={`upload-card-${upload.kind}`}
            aria-busy={isRemoving || undefined}
            className="relative flex flex-col overflow-hidden rounded-card border border-line bg-card text-start"
          >
            {onRemove ? (
              <div className="absolute end-1.5 top-1.5 z-10">
                <IconButton
                  label={t('grid.removeItem', { name: upload.originalName })}
                  variant="secondary"
                  loading={isRemoving}
                  disabled={isRemoving}
                  onClick={() => {
                    void onRemove(upload);
                  }}
                  className="bg-card/95 shadow-sm"
                >
                  <X className="h-4 w-4" />
                </IconButton>
              </div>
            ) : null}

            {upload.kind === 'image' && previewSrc ? (
              <button
                type="button"
                aria-label={t('grid.openPhoto', { name: upload.originalName })}
                onClick={() => onOpen?.(upload, index)}
                className="group relative flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden bg-page focus-visible:outline-offset-[-3px]"
              >
                <img
                  src={previewSrc}
                  alt={upload.originalName}
                  width={400}
                  height={400}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-[1.02]"
                />
              </button>
            ) : upload.kind === 'document' ? (
              <a
                href={upload.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('grid.openDocument', { name: upload.originalName })}
                className="flex aspect-square w-full flex-col items-center justify-center gap-2 bg-page p-4 text-center text-primary hover:bg-primary-soft"
              >
                <FileText aria-hidden="true" className="h-8 w-8" />
                <Badge tone="info">{t('grid.pdfBadge')}</Badge>
                {upload.pages !== null ? (
                  <span className="text-xs text-muted">
                    {t('grid.pages', { count: upload.pages })}
                  </span>
                ) : null}
              </a>
            ) : upload.kind === 'video' ? (
              <a
                href={upload.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('grid.openVideo', { name: upload.originalName })}
                className="relative flex aspect-square w-full flex-col items-center justify-center gap-2 overflow-hidden bg-page text-primary hover:bg-primary-soft"
              >
                {previewSrc ? (
                  <img
                    src={previewSrc}
                    alt={upload.originalName}
                    width={400}
                    height={400}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <Film aria-hidden="true" className="h-8 w-8" />
                    <Badge tone="neutral">{t('grid.videoBadge')}</Badge>
                  </>
                )}
              </a>
            ) : (
              <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 bg-page p-3">
                <Music aria-hidden="true" className="h-7 w-7 text-primary" />
                <Badge tone="neutral">{t('grid.audioBadge')}</Badge>
                <audio
                  controls
                  preload="none"
                  src={upload.url}
                  className="w-full max-w-full"
                />
              </div>
            )}

            <div className="flex flex-col gap-0.5 border-t border-line p-2.5">
              <p className="truncate text-xs font-medium text-ink">
                <Tech>{upload.originalName}</Tech>
              </p>
              <p className="text-xs text-muted">
                <Tech>{formatFileSize(upload.size)}</Tech>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
