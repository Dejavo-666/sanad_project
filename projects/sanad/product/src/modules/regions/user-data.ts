import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { deleteRateLimitKeys } from '@/server/rate-limit';
import { exportRegionalData } from './data';
import { getSupplierSearchRateLimitKey } from './supplier-search';
import { getSupplierAddRateLimitKey } from './suppliers';
import { getTranslateGuideRateLimitKey } from './translate-shared';

registerUserData({
  key: 'regions',
  export: (userId, db) => exportRegionalData(userId, db ? { db } : {}),
  // The database removes the person's rows (and unlinks shops they added) with the
  // account; the per-person
  // rate-limit keys are hashed, so they are deleted here.
  deleteFiles: (userId, db) =>
    deleteRateLimitKeys(
      [
        getSupplierAddRateLimitKey(userId),
        getSupplierSearchRateLimitKey(userId),
        getTranslateGuideRateLimitKey(userId),
      ],
      db,
    ),
});
