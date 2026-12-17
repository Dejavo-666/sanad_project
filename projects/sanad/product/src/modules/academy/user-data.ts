import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { getAcademyProgress } from './service';

registerUserData({
  key: 'academy',
  export: (userId, db) => getAcademyProgress(userId, db),
});
