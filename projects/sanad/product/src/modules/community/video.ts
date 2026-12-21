import 'server-only';
import { AppError, isAppError } from '@/lib/errors';
import { createUpload, deleteUpload } from '@/modules/uploads/service';
import { sniffFileType } from '@/modules/uploads/sniff';
import { logEvent } from '@/server/log';
import type { Upload } from '@/modules/uploads/types';
import type { CommunityServiceOptions } from './post-create';
import { resolveCommunityDb } from './feed';
import { assertNotSuspended } from '@/modules/moderation/db';
import { getStorage } from '@/server/storage';
import { MAX_VIDEO_BYTES, MAX_VIDEO_SECONDS } from './types';
import { validateVideoDuration } from './video-duration';

export type CommunityVideoUploadResult = {
  video: Upload;
  poster: Upload;
  videoUploadId: string;
  posterUploadId: string;
  durationS: number;
};

export async function uploadCommunityVideo(
  userId: string,
  input: {
    data: Buffer;
    posterData: Buffer | null;
    originalName: string;
    mimeType?: string | null;
  },
  opts: CommunityServiceOptions = {},
): Promise<CommunityVideoUploadResult> {
  const db = await resolveCommunityDb(opts.db);
  const storage = opts.storage ?? getStorage();
  const now = opts.now ?? new Date();
  await assertNotSuspended(db, userId, now);

  if (!Buffer.isBuffer(input.data) || input.data.byteLength === 0) {
    throw new AppError('bad_request', 400, { detail: 'missing_file' });
  }
  if (input.data.byteLength > MAX_VIDEO_BYTES) {
    throw new AppError('too_large', 413, {
      detail: 'too_large',
      maxBytes: MAX_VIDEO_BYTES,
    });
  }
  const declaredMime = (input.mimeType ?? '').toLowerCase();
  if (declaredMime.includes('quicktime')) {
    throw new AppError('unsupported_type', 415, { detail: 'wrong_type' });
  }
  const sniffed = sniffFileType(input.data);
  if (
    !sniffed ||
    sniffed.kind !== 'video' ||
    (sniffed.format !== 'mp4' && sniffed.format !== 'webm')
  ) {
    throw new AppError('unsupported_type', 415, { detail: 'wrong_type' });
  }
  if (!input.posterData || input.posterData.byteLength === 0) {
    throw new AppError('bad_request', 400, { detail: 'poster_needed' });
  }
  const duration = validateVideoDuration(input.data, sniffed.format);
  if (!duration.ok) {
    throw new AppError('bad_request', 400, { detail: duration.reason });
  }
  if (duration.durationS <= 0 || duration.durationS > MAX_VIDEO_SECONDS) {
    throw new AppError('bad_request', 400, { detail: 'too_long' });
  }

  const serviceOpts = { db, storage };
  let posterUploadId: string | null = null;
  try {
    const poster = await createUpload(
      {
        userId,
        data: input.posterData,
        originalName: `${input.originalName}-poster.jpg`,
      },
      serviceOpts,
    );
    posterUploadId = poster.id;
    const video = await createUpload(
      {
        userId,
        data: input.data,
        originalName: input.originalName,
        poster: input.posterData,
        durationS: duration.durationS,
      },
      serviceOpts,
    );
    return {
      video,
      poster,
      videoUploadId: video.id,
      posterUploadId: poster.id,
      durationS: duration.durationS,
    };
  } catch (error) {
    if (posterUploadId) {
      await deleteUpload(userId, posterUploadId, serviceOpts).catch((cleanupError) => {
        logEvent('error', 'community.video_cleanup_failed', {
          uploadId: posterUploadId,
          message:
            cleanupError instanceof Error ? cleanupError.message : String(cleanupError),
        });
      });
    }
    if (isAppError(error)) throw error;
    throw error;
  }
}
