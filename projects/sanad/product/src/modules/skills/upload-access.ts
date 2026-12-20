import 'server-only';
import { and, inArray, ne, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { practicalSubmissions } from '@/db/schema';
import type { UploadAccessRule } from '@/modules/uploads/service';
import { logEvent } from '@/server/log';

async function resolveAccessDb(): Promise<Db> {
  const store = globalThis as typeof globalThis & {
    __sanadActiveTestDb__?: Db;
  };
  return store.__sanadActiveTestDb__ ?? (await getDb());
}

export const practicalEvidenceUploadAccessRule: UploadAccessRule = async (
  user,
  upload,
) => {
  if (!user.id) return false;
  if (user.role !== 'reviewer' && user.role !== 'admin') return false;
  if (upload.userId === user.id) return false;
  try {
    const db = await resolveAccessDb();
    const [row] = await db
      .select({ id: practicalSubmissions.id })
      .from(practicalSubmissions)
      .where(
        and(
          sql`${practicalSubmissions.uploadIds} @> ${JSON.stringify([upload.id])}::jsonb`,
          inArray(practicalSubmissions.status, [
            'submitted',
            'approved',
            'withdrawn',
          ]),
          ne(practicalSubmissions.userId, user.id),
        ),
      )
      .limit(1);
    return Boolean(row);
  } catch (error) {
    logEvent('error', 'skills.upload_access_check_failed', {
      uploadId: upload.id,
      message: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
};
