import type { PhotoViewerImage } from '@/modules/uploads/components/PhotoViewer';
import { getUploadUrl } from '@/modules/uploads/types';
import type { Picture } from './types';

export function lessonPictureViewerImage(
  picture: Picture,
  caption?: string | null,
  creditLabel?: string | null,
): PhotoViewerImage | null {
  const uploadId = typeof picture.uploadId === 'string' ? picture.uploadId.trim() : '';
  if (!uploadId) return null;
  const parts = [caption?.trim(), creditLabel?.trim()].filter(
    (part): part is string => typeof part === 'string' && part.length > 0,
  );
  return {
    id: uploadId,
    src: getUploadUrl(uploadId),
    alt: picture.alt,
    ...(parts.length > 0 ? { caption: parts.join('\n') } : {}),
  };
}
