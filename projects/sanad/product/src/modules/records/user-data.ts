import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { exportUserRecords } from './service';

registerUserData({
  key: 'records',
  export: (userId, db) => exportUserRecords(userId, { db }),
});
