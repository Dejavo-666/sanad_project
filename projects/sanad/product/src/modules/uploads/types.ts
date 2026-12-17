export type UploadKind = 'image' | 'document' | 'audio' | 'video';

export type UploadIntent = 'audio';

export type UploadErrorDetail =
  | 'heic'
  | 'pdf_password_protected'
  | 'pdf_corrupt'
  | 'image_dimensions_too_large'
  | 'image_corrupt'
  | 'file_too_large'
  | 'poster_invalid'
  | 'upload_in_use'
  | 'missing_file'
  | 'multiple_files_not_allowed'
  | 'too_many_ai_files'
  | 'ai_parts_too_large';

export type Upload = {
  id: string;
  userId: string;
  kind: UploadKind;
  mime: string;
  size: number;
  originalName: string;
  width: number | null;
  height: number | null;
  durationS: number | null;
  pages: number | null;
  sha256: string;
  hasThumb: boolean;
  url: string;
  thumbUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type UploadRecord = Upload & {
  storageKey: string;
  thumbKey: string | null;
};

export const UPLOAD_LIMITS_BYTES: Record<UploadKind, number> = {
  image: 20 * 1024 * 1024,
  document: 50 * 1024 * 1024,
  audio: 15 * 1024 * 1024,
  video: 50 * 1024 * 1024,
};

export const MAX_POSTER_BYTES = 2 * 1024 * 1024;
export const MAX_MULTIPART_OVERHEAD_BYTES = 5 * 1024 * 1024;
export const MAX_MULTIPART_REQUEST_BYTES =
  Math.max(...Object.values(UPLOAD_LIMITS_BYTES)) +
  MAX_MULTIPART_OVERHEAD_BYTES;

export const MAX_IMAGE_DIMENSION = 2048;
export const THUMB_MAX_DIMENSION = 400;
export const MAX_INPUT_PIXELS = 50_000_000;

export const UPLOAD_RATE_LIMIT = 60;
export const UPLOAD_RATE_WINDOW_SECONDS = 60 * 60;

export const MAX_AI_PART_FILES = 10;
export const MAX_AI_PART_TOTAL_BYTES = 80 * 1024 * 1024;

export const ALL_UPLOAD_KINDS: readonly UploadKind[] = [
  'image',
  'document',
  'audio',
  'video',
];

export const ACCEPT_BY_KIND: Record<UploadKind, string> = {
  image: 'image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif',
  document: 'application/pdf,.pdf',
  audio: 'audio/wav,audio/mpeg,audio/ogg,audio/webm,audio/mp4,.wav,.mp3,.ogg,.m4a,.webm',
  video: 'video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm',
};

export function getAcceptAttribute(kinds: readonly UploadKind[]): string {
  const effective = kinds.length > 0 ? kinds : ALL_UPLOAD_KINDS;
  const parts = new Set<string>();
  for (const kind of effective) {
    for (const token of ACCEPT_BY_KIND[kind].split(',')) {
      const trimmed = token.trim();
      if (trimmed.length > 0) {
        parts.add(trimmed);
      }
    }
  }
  return Array.from(parts).join(',');
}

export function getUploadUrl(id: string): string {
  return `/api/uploads/${encodeURIComponent(id)}`;
}

export function getUploadThumbUrl(id: string): string {
  return `/api/uploads/${encodeURIComponent(id)}/thumb`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }
  if (bytes < 1024) {
    return `${Math.round(bytes)} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb >= 100 ? Math.round(kb) : kb.toFixed(1)} KB`;
  }
  const mb = kb / 1024;
  return `${mb >= 100 ? Math.round(mb) : mb.toFixed(1)} MB`;
}
