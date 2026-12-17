import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { exportUserFixes } from './service';

registerUserData({
  key: 'fixes',
  export: (userId, db) => exportUserFixes(userId, db),
});
