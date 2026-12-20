import { getDb } from '@/db/client';
import {
  enqueuePictureImportJob,
  getLatestPictureImportJob,
} from '@/modules/academy/jobs';
import { countReadyPictures } from '@/modules/academy/picture-import';
import { apiRoute } from '@/server/http';

export const GET = apiRoute({ auth: 'admin' }, async () => {
  const db = await getDb();
  const [ready, job] = await Promise.all([
    countReadyPictures(db),
    getLatestPictureImportJob(db),
  ]);
  return { ready, job };
});

export const POST = apiRoute({ auth: 'admin' }, async ({ user }) => {
  const db = await getDb();
  const jobId = await enqueuePictureImportJob(db, user.id);
  return { jobId };
});
