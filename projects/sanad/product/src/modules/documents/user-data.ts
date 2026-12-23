import 'server-only';
import { registerUserData } from '@/modules/accounts/export-registry';
import { deleteUserDocumentFiles, exportUserDocuments } from './service';

import { getManualSearchRateLimitKey } from '@/modules/manual-search/service';
import { deleteRateLimitKeys } from '@/server/rate-limit';

registerUserData({
  key: 'documents',
  export: (userId, db) => exportUserDocuments(userId, { db }),
  deleteFiles: async (userId, db) => {
    await deleteUserDocumentFiles(userId, { db });
    await deleteRateLimitKeys([getManualSearchRateLimitKey(userId)], db);
  },
});
