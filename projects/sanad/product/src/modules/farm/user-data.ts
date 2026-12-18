import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { exportFarmDesigns } from './service';

// Farm designs cascade on account deletion through projects -> farm_designs.
// This handler adds them to the account export bundle.
registerUserData({
  key: 'farm',
  export: (userId, db) => exportFarmDesigns(userId, { db }),
});
