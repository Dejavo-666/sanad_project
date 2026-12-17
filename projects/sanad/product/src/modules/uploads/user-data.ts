import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { deleteUserUploadFiles, exportUserUploads } from './service';

registerUserData({
  key: 'uploads',
  export: (userId, db) => exportUserUploads(userId, { db }),
  deleteFiles: (userId, db) => deleteUserUploadFiles(userId, { db }),
});
