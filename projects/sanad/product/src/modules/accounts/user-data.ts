import 'server-only';
import { registerUserData } from './export-registry';
import { exportAccountData } from './service';

registerUserData({
  key: 'profile',
  export: (userId, db) => exportAccountData(userId, db),
});
