'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Card, Notice, PageHeader } from '@/components/ui';
import {
  PhotoViewer,
  type PhotoViewerImage,
} from '@/modules/uploads/components/PhotoViewer';
import { UploadButton } from '@/modules/uploads/components/UploadButton';
import { UploadGrid } from '@/modules/uploads/components/UploadGrid';
import type { Upload } from '@/modules/uploads/types';

export type UploadsShowcaseProps = {
  initialUploads: Upload[];
};

export function UploadsShowcase({ initialUploads }: UploadsShowcaseProps) {
  const t = useTranslations('uploads');
  const [uploads, setUploads] = useState<Upload[]>(initialUploads);
  const [removingIds, setRemovingIds] = useState<Set<string>>(() => new Set());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  const photoUploads = uploads.filter((u) => u.kind === 'image');
  const viewerImages: PhotoViewerImage[] = photoUploads.map((u) => ({
    id: u.id,
    src: u.url,
    alt: u.originalName,
    caption: u.originalName,
    width: u.width,
    height: u.height,
  }));

  const handleUploaded = (upload: Upload) => {
    setErrorMessage(null);
    setUploads((prev) => [...prev, upload]);
  };

  const handleRemove = async (upload: Upload) => {
    setErrorMessage(null);
    setRemovingIds((prev) => {
      const next = new Set(prev);
      next.add(upload.id);
      return next;
    });

    try {
      const res = await fetch(`/api/uploads/${encodeURIComponent(upload.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        let message = t('showcase.removeFailed');
        try {
          const json = (await res.json()) as { error?: { message?: string } };
          if (typeof json.error?.message === 'string') {
            message = json.error.message;
          }
        } catch {
          // Use fallback error message
        }
        setErrorMessage(message);
        return;
      }

      setUploads((prev) => prev.filter((item) => item.id !== upload.id));
    } catch {
      setErrorMessage(t('showcase.removeFailed'));
    } finally {
      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(upload.id);
        return next;
      });
    }
  };

  const handleOpen = (upload: Upload) => {
    if (upload.kind !== 'image') {
      return;
    }
    const photoIdx = photoUploads.findIndex((item) => item.id === upload.id);
    if (photoIdx >= 0) {
      setViewerIndex(photoIdx);
      setViewerOpen(true);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t('showcase.eyebrow')}
        title={t('showcase.title')}
        description={t('showcase.description')}
      />

      {errorMessage ? (
        <Notice tone="danger" live>
          {errorMessage}
        </Notice>
      ) : null}

      <Card className="flex flex-col gap-5">
        <UploadButton
          onUploaded={handleUploaded}
          kinds={['image', 'document', 'audio', 'video']}
          multiple
        />

        <UploadGrid
          uploads={uploads}
          onRemove={handleRemove}
          onOpen={handleOpen}
          removingIds={removingIds}
        />
      </Card>

      <PhotoViewer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        images={viewerImages}
        index={viewerIndex}
        onIndexChange={setViewerIndex}
      />
    </div>
  );
}
