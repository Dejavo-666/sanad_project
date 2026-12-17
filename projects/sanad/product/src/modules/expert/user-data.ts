import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { deleteUserExpertData, exportUserConversations } from './service';

registerUserData({
  key: 'expert',
  export: (userId, db) => exportUserConversations(userId, { db }),
  deleteFiles: (userId, db) => deleteUserExpertData(userId, { db }),
});
