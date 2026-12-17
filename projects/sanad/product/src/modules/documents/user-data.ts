import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { deleteUserDocumentFiles, exportUserDocuments } from './service';

registerUserData({
  key: 'documents',
  export: (userId, db) => exportUserDocuments(userId, { db }),
  deleteFiles: (userId, db) => deleteUserDocumentFiles(userId, { db }),
});
