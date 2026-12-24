import 'server-only';
import { deleteRateLimitKeys } from '@/server/rate-limit';
import { registerUserData } from '@/modules/accounts/export-registry';
import { exportFarmDesigns, getFarmPlanRateLimitKey } from './service';

// Farm designs cascade on account deletion through projects -> farm_designs.
// This handler removes the per-user farm-plan rate-limit key and adds the
// designs to the account export bundle.
registerUserData({
  key: 'farm',
  export: (userId, db) => exportFarmDesigns(userId, { db }),
  deleteFiles: (userId, db) =>
    deleteRateLimitKeys([getFarmPlanRateLimitKey(userId)], db),
});
