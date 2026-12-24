import 'server-only';
import { eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { user } from '@/db/schema';
import { deleteRateLimitKeys } from '@/server/rate-limit';
import { registerUserData } from './export-registry';
import { deleteResetLinks } from './password-reset';
import { getResetEmailRateLimitKey } from './password-reset-requests';
import { exportAccountData } from './service';

/** Queued emails go with the user row (jobs.user_id cascades). */
async function deletePasswordResetData(
  userId: string,
  dbOverride?: Db,
): Promise<void> {
  const db = dbOverride ?? (await getDb());
  await deleteResetLinks(userId, db);
  const [row] = await db
    .select({ email: user.email })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  if (row) {
    await deleteRateLimitKeys([getResetEmailRateLimitKey(row.email)], db);
  }
}

registerUserData({
  key: 'profile',
  export: (userId, db) => exportAccountData(userId, db),
  deleteFiles: (userId, db) => deletePasswordResetData(userId, db),
});
