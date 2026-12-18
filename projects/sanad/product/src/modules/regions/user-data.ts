import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { exportRegionalData } from './data';

registerUserData({
  key: 'regions',
  export: (userId, db) => exportRegionalData(userId, db ? { db } : {}),
});
