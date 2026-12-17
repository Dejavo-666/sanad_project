import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { exportUserProjects } from './service';

// Projects and their events cascade on account deletion through the user_id
// foreign keys, so no separate cleanup hook is needed here; this handler only
// adds the user's projects to the account export bundle.
registerUserData({
  key: 'projects',
  export: (userId, db) => exportUserProjects(userId, { db }),
});
