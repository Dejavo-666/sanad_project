'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Film } from 'lucide-react';
import { Tech } from '@/components/ui';
import { PhotoViewer } from '@/modules/uploads/components/PhotoViewer';
import type { PhotoViewerImage } from '@/modules/uploads/components/PhotoViewer';
import type { ReviewUploadView } from '../types';

export type ReviewEvidenceProps = {
  uploads: readonly ReviewUploadView[];
};

export function ReviewEvidence({ uploads }: ReviewEvidenceProps) {
  const t = useTranslations('skills.review');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  if (uploads.length === 0) {
    return <p className="text-sm text-muted">{t('evidenceEmpty')}</p>;
  }

  const images: PhotoViewerImage[] = uploads
    .filter((upload) => upload.kind === 'image')
    .map((upload) => ({
      id: upload.id,
      src: upload.url,
      alt: upload.originalName,
      caption: upload.originalName,
      width: upload.width,
      height: upload.height,
    }));

  return (
    <>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {uploads.map((upload, index) =>
          upload.kind === 'image' ? (
            <li
              key={upload.id}
              className="min-w-0 rounded-card border border-line bg-page p-3"
              data-testid={`review-evidence-item-${index}`}
            >
              <button
                type="button"
                data-testid={`review-evidence-open-${index}`}
                aria-label={t('evidenceOpenPhoto', { index: index + 1 })}
                onClick={() => {
                  const imageIndex = uploads
                    .slice(0, index)
                    .filter((entry) => entry.kind === 'image').length;
                  setActiveIndex(imageIndex);
                  setOpen(true);
                }}
                className="relative block aspect-[4/3] w-full overflow-hidden rounded-control border border-line bg-card"
              >
                <Image
                  unoptimized
                  src={upload.thumbUrl ?? upload.url}
                  alt={upload.originalName}
                  width={upload.width ?? 400}
                  height={upload.height ?? 300}
                  loading="lazy"
                  className="h-full w-full object-contain"
                />
              </button>
              <p className="mt-2 truncate text-xs text-muted">
                <Tech>{upload.originalName}</Tech>
              </p>
            </li>
          ) : (
            <li
              key={upload.id}
              className="min-w-0 rounded-card border border-line bg-page p-3"
              data-testid={`review-evidence-item-${index}`}
            >
              <div className="flex items-center gap-2 text-sm font-medium text-ink">
                <Film aria-hidden="true" className="h-4 w-4 text-primary" />
                <span className="truncate">
                  <Tech>{upload.originalName}</Tech>
                </span>
              </div>
              <video
                controls
                preload="metadata"
                src={upload.url}
                className="mt-2 max-h-72 w-full rounded-control bg-card"
              />
              <a
                href={upload.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline"
              >
                {t('evidenceOpenVideo')}
              </a>
            </li>
          ),
        )}
      </ul>
      <PhotoViewer
        open={open}
        onClose={() => setOpen(false)}
        images={images}
        index={activeIndex}
        onIndexChange={setActiveIndex}
      />
    </>
  );
}
