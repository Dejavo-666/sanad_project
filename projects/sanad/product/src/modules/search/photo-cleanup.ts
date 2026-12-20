import 'server-only';
import { asc, eq, lt } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { projectUploads, searchPhotos } from '@/db/schema';
import { deleteUpload } from '@/modules/uploads/service';
import { isAppError } from '@/lib/errors';
import { logEvent } from '@/server/log';
import { getSearchJobDeps, type SearchJobDeps } from './job-deps';
import { SEARCH_PHOTO_TTL_HOURS } from './types';

export async function runSearchPhotoCleanupJob(
  options: SearchJobDeps = {},
): Promise<{ deleted: number; kept: number; failed: number }> {
  const deps = { ...getSearchJobDeps(), ...options };
  const db = deps.db ?? (await getDb());
  const now = deps.now ?? new Date();
  const cutoff = new Date(
    now.getTime() - SEARCH_PHOTO_TTL_HOURS * 60 * 60 * 1000,
  );

  const expired = await db
    .select({
      uploadId: searchPhotos.uploadId,
      userId: searchPhotos.userId,
      createdAt: searchPhotos.createdAt,
    })
    .from(searchPhotos)
    .where(lt(searchPhotos.createdAt, cutoff))
    .orderBy(asc(searchPhotos.createdAt));

  let deleted = 0;
  let kept = 0;
  let failed = 0;
  for (const row of expired) {
    const [projectLink] = await db
      .select({ id: projectUploads.id })
      .from(projectUploads)
      .where(eq(projectUploads.uploadId, row.uploadId))
      .limit(1);
    if (projectLink) {
      kept += 1;
      continue;
    }
    try {
      await deleteUpload(row.userId, row.uploadId, {
        db,
        storage: deps.storage,
      });
      deleted += 1;
    } catch (error) {
      failed += 1;
      logEvent('warn', 'search.photo_cleanup_failed', {
        uploadId: row.uploadId,
        reason: isAppError(error)
          ? error.code
          : error instanceof Error
            ? error.name
            : 'unknown',
      });
    }
  }
  return { deleted, kept, failed };
}
