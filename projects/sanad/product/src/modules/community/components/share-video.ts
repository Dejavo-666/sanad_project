import { readJsonSafe } from '../http-client';

export type ShareApiError = {
  error?: { code?: string; message?: string; details?: { detail?: string } };
};

export type ShareVideoPayload = ShareApiError & {
  videoUploadId?: string;
  posterUploadId?: string;
};

export async function uploadCommunityVideo(input: {
  videoFile: File;
  posterFile: File | null;
  locale: string;
}): Promise<
  | { ok: true; videoUploadId: string; posterUploadId: string }
  | { ok: false; payload: ShareVideoPayload | null }
> {
  if (!input.posterFile) {
    return { ok: false, payload: null };
  }
  const formData = new FormData();
  formData.append('file', input.videoFile);
  formData.append('poster', input.posterFile);
  const response = await fetch('/api/community/videos', {
    method: 'POST',
    headers: { 'x-locale': input.locale },
    body: formData,
  });
  const payload = await readJsonSafe<ShareVideoPayload>(response);
  if (!response.ok) {
    return { ok: false, payload };
  }
  if (!payload?.videoUploadId || !payload?.posterUploadId) {
    return { ok: false, payload };
  }
  return {
    ok: true,
    videoUploadId: payload.videoUploadId,
    posterUploadId: payload.posterUploadId,
  };
}
