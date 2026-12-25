import 'server-only';
import type { Db } from '@/db/client';
import { getDb } from '@/db/client';
import { getUpload } from '@/modules/uploads/service';
import { enqueueJob } from '@/server/jobs';
import { enforceRateLimit } from '@/server/rate-limit';
import { ensureSearchJobsRegistered } from './jobs';
import { getSearchPhotoRateLimitKey } from './rate-limit';
import {
  SEARCH_PHOTO_CLEANUP_JOB_TYPE,
  SEARCH_PHOTO_JOB_TYPE,
  SEARCH_PHOTO_RATE_LIMIT,
  SEARCH_PHOTO_RATE_WINDOW_SECONDS,
} from './types';

export { getSearchPhotoRateLimitKey };

export type StartPhotoSearchOptions = {
  db?: Db;
  now?: Date;
  locale?: 'en' | 'ar';
};

export async function startPhotoSearch(
  userId: string,
  uploadId: string,
  options: StartPhotoSearchOptions = {},
): Promise<{ jobId: string }> {
  ensureSearchJobsRegistered();
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  await getUpload(userId, uploadId, { db });
  await enforceRateLimit(
    getSearchPhotoRateLimitKey(userId),
    SEARCH_PHOTO_RATE_LIMIT,
    SEARCH_PHOTO_RATE_WINDOW_SECONDS,
    { db, now },
  );
  const jobId = await enqueueJob(
    SEARCH_PHOTO_JOB_TYPE,
    userId,
    {
      uploadId,
      ...(options.locale === 'ar' || options.locale === 'en'
        ? { locale: options.locale }
        : {}),
    },
    { db },
  );
  const hourKey = now.toISOString().slice(0, 13);
  const dedupeKey = `search.photo-cleanup:${userId}:${hourKey}`;
  await enqueueJob(
    SEARCH_PHOTO_CLEANUP_JOB_TYPE,
    userId,
    {},
    { db, dedupeKey },
  );
  return { jobId };
}
