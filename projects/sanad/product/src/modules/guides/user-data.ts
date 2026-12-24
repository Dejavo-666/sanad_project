import 'server-only';
import { deleteRateLimitKeys } from '@/server/rate-limit';
import { registerUserData } from '@/modules/accounts/export-registry';
import { exportGuides, getGuideRequestRateLimitKey } from './service';

registerUserData({
  key: 'guides',
  export: (userId, db) => exportGuides(userId, { db }),
  deleteFiles: (userId, db) =>
    deleteRateLimitKeys([getGuideRequestRateLimitKey(userId)], db),
});
