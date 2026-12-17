'use client';

import type { Upload } from '@/modules/uploads/types';

const VIDEO_POSTER_TIMEOUT_MS = 3_000;
const VIDEO_POSTER_MAX_DIM = 800;

type UploadResponse = {
  upload?: Upload;
  error?: { message?: unknown };
};

function parseUploadJson(raw: string): UploadResponse {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return {};
    const record = parsed as UploadResponse;
    return record;
  } catch {
    return {};
  }
}

async function extractVideoPoster(
  file: File,
): Promise<{ poster: Blob | null; durationS: number | null }> {
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return { poster: null, durationS: null };
  }
  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';
  try {
    return await new Promise((resolve) => {
      let settled = false;
      const finish = (value: { poster: Blob | null; durationS: number | null }) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        resolve(value);
      };
      const timeoutId = setTimeout(() => finish({ poster: null, durationS: null }), VIDEO_POSTER_TIMEOUT_MS);
      video.onerror = () => finish({ poster: null, durationS: null });
      video.onloadedmetadata = () => {
        const durationS =
          Number.isFinite(video.duration) && video.duration >= 0 ? Math.round(video.duration) : null;
        const seekTarget =
          Number.isFinite(video.duration) && video.duration > 0
            ? Math.min(1, video.duration / 2)
            : 0;
        video.onseeked = () => {
          try {
            const vw = video.videoWidth;
            const vh = video.videoHeight;
            if (vw <= 0 || vh <= 0) {
              finish({ poster: null, durationS });
              return;
            }
            const scale = Math.min(1, VIDEO_POSTER_MAX_DIM / vw, VIDEO_POSTER_MAX_DIM / vh);
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(vw * scale));
            canvas.height = Math.max(1, Math.round(vh * scale));
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              finish({ poster: null, durationS });
              return;
            }
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            canvas.toBlob((blob) => finish({ poster: blob, durationS }), 'image/jpeg', 0.82);
          } catch {
            finish({ poster: null, durationS });
          }
        };
        try {
          video.currentTime = seekTarget;
        } catch {
          finish({ poster: null, durationS });
        }
      };
      video.src = objectUrl;
    });
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}

async function postMedia(
  formData: FormData,
  locale: string,
): Promise<string> {
  const response = await fetch('/api/uploads', {
    method: 'POST',
    headers: { 'x-locale': locale },
    body: formData,
  });
  const text = await response.text();
  const parsed = parseUploadJson(text);
  if (!response.ok || !parsed.upload) {
    const message =
      typeof parsed.error?.message === 'string' && parsed.error.message.trim().length > 0
        ? parsed.error.message
        : 'upload_failed';
    throw new Error(message);
  }
  return parsed.upload.id;
}

export async function uploadPictureFile(file: File, locale: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file, file.name || 'picture');
  formData.append('intent', 'image');
  return postMedia(formData, locale);
}

export async function uploadVideoFile(file: File, locale: string): Promise<string> {
  const extracted = await extractVideoPoster(file);
  const formData = new FormData();
  formData.append('file', file, file.name || 'video');
  if (extracted.durationS !== null) {
    formData.append('durationS', String(extracted.durationS));
  }
  if (extracted.poster) {
    formData.append('poster', extracted.poster, 'poster.jpg');
  }
  return postMedia(formData, locale);
}
