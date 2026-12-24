import 'server-only';
import { deleteRateLimitKeys } from '@/server/rate-limit';
import { registerUserData } from '@/modules/accounts/export-registry';
import { exportUserRecords, getRecordSummaryRateLimitKey } from './service';

registerUserData({
  key: 'records',
  export: (userId, db) => exportUserRecords(userId, { db }),
  deleteFiles: (userId, db) =>
    deleteRateLimitKeys([getRecordSummaryRateLimitKey(userId)], db),
});
