import 'server-only';
import { eq, inArray } from 'drizzle-orm';
import { getDb } from '@/db/client';
import { auditLog, practicalSubmissions } from '@/db/schema';
import { registerUserData } from '@/modules/accounts/export-registry';
import { deleteRateLimitKeys } from '@/server/rate-limit';
import { exportUserSkillData } from './service-export';
import { getSkillsPrecheckRateLimitKey } from './service-precheck';
import { getSkillsSubmitRateLimitKey } from './service-submissions';
import {
  resolveSkillsDb,
  type DbOrSkillsOptions,
} from './service-helpers';

async function deleteUserSkillFiles(
  userId: string,
  dbOverride?: DbOrSkillsOptions,
): Promise<void> {
  const db = dbOverride ? await resolveSkillsDb(dbOverride) : await getDb();
  await deleteRateLimitKeys(
    [
      getSkillsSubmitRateLimitKey(userId),
      getSkillsPrecheckRateLimitKey(userId),
    ],
    db,
  );
  const submissionRows = await db
    .select({ id: practicalSubmissions.id })
    .from(practicalSubmissions)
    .where(eq(practicalSubmissions.userId, userId));
  if (submissionRows.length > 0) {
    await db
      .delete(auditLog)
      .where(
        inArray(
          auditLog.target,
          submissionRows.map((row) => `practical:${row.id}`),
        ),
      );
  }
}

registerUserData({
  key: 'skills',
  export: (userId, db) => exportUserSkillData(userId, db),
  deleteFiles: (userId, db) => deleteUserSkillFiles(userId, db),
});
