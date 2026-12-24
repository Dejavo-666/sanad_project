import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { searchPhotos } from '@/db/schema';
import { registerUserData } from '@/modules/accounts/export-registry';
import { deleteRateLimitKeys } from '@/server/rate-limit';
import {
  getSearchPhotoRateLimitKey,
  getSearchQueryRateLimitKey,
} from './rate-limit';

export async function exportSearchUserData(
  userId: string,
  dbOverride?: Db,
): Promise<unknown[]> {
  const db = dbOverride ?? (await getDb());
  const rows = await db
    .select({
      uploadId: searchPhotos.uploadId,
      understood: searchPhotos.understood,
      createdAt: searchPhotos.createdAt,
    })
    .from(searchPhotos)
    .where(eq(searchPhotos.userId, userId))
    .orderBy(desc(searchPhotos.createdAt));
  return rows.map((row) => ({
    uploadId: row.uploadId,
    understood: row.understood,
    createdAt: row.createdAt.toISOString(),
  }));
}

async function deleteSearchUserFiles(
  userId: string,
  dbOverride?: Db,
): Promise<void> {
  const db = dbOverride ?? (await getDb());
  await deleteRateLimitKeys(
    [getSearchPhotoRateLimitKey(userId), getSearchQueryRateLimitKey(userId)],
    db,
  );
}

registerUserData({
  key: 'search',
  export: (userId, db) => exportSearchUserData(userId, db),
  deleteFiles: (userId, db) => deleteSearchUserFiles(userId, db),
});
