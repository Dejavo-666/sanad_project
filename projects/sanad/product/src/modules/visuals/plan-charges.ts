import 'server-only';
import type { Db } from '@/db/client';
import { consume } from '@/modules/plans/service';
import { enqueueJob } from '@/server/jobs';
import { VISUAL_ILLUSTRATE_JOB_TYPE } from './types';

type IllustrationRow = {
  id: string;
  projectId: string | null;
  guideId: string | null;
  stepKey: string | null;
};

export async function enqueueIllustrationRow(
  db: Db,
  userId: string,
  row: IllustrationRow,
  registerJobs: () => void,
  now?: Date,
): Promise<string> {
  registerJobs();
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const jobId = await enqueueJob(
      VISUAL_ILLUSTRATE_JOB_TYPE,
      userId,
      {
        projectId: row.projectId ?? undefined,
        guideId: row.guideId ?? undefined,
        stepKey: row.stepKey ?? undefined,
        visualId: row.id,
      },
      {
        dedupeKey: `visuals.illustrate:${row.id}`,
        ...(row.projectId ? { projectId: row.projectId } : {}),
        db: txDb,
      },
    );
    await consume(userId, 'illustrations', 1, { db: txDb, jobId, now });
    return jobId;
  });
}
