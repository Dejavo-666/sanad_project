import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { exportGuides } from './service';

registerUserData({
  key: 'guides',
  export: (userId, db) => exportGuides(userId, { db }),
});
