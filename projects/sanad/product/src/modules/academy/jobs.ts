import 'server-only';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { getDb, type Db } from '@/db/client';
import { jobs, type JobStatus } from '@/db/schema';
import { isAppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
import {
  IMPORT_PICTURES_JOB_TYPE,
  countReadyPictures,
  importLessonPictures,
  type ImportLessonPicturesResult,
} from './picture-import';

export type PictureImportJobState = {
  id: string;
  type: string;
  status: JobStatus;
  progress: number;
  stageKey: string | null;
  result: ImportLessonPicturesResult | null;
  errorCode: string | null;
  done: number;
  total: number | null;
};

const importPicturesJobPayloadSchema = z
  .object({
    limit: z.number().int().min(1).max(1000).optional(),
    total: z.number().int().min(0).optional(),
  })
  .strict();

export type ImportPicturesJobPayload = z.infer<typeof importPicturesJobPayloadSchema>;

export function registerAcademyJobs(): void {
  registerJob(
    IMPORT_PICTURES_JOB_TYPE,
    importPicturesJobPayloadSchema,
    (payload, handle) => runImportPicturesJob(payload, handle),
  );
}

registerAcademyJobs();

export async function runImportPicturesJob(
  payload: ImportPicturesJobPayload,
  handle: JobHandle,
  dbOverride?: Db,
): Promise<ImportLessonPicturesResult> {
  const db = dbOverride ?? (await getDb());
  const totalReady = await countReadyPictures(db);
  const limit = payload.limit ?? 200;
  const combined: ImportLessonPicturesResult = {
    imported: 0,
    alreadyImported: 0,
    ownerEdited: 0,
    stale: 0,
    failed: [],
  };
  const failedKeys = new Set<string>();
  const handledKeys = new Set<string>();
  const appendFailure = (failure: { file: string; reason: string }) => {
    const key = `${failure.file}\u0000${failure.reason}`;
    if (failedKeys.has(key)) return;
    failedKeys.add(key);
    combined.failed.push(failure);
  };
  let processed = 0;
  for (let round = 0; round < 1000; round += 1) {
    const result = await importLessonPictures(db, {
      actorUserId: handle.userId,
      limit,
      handledKeys,
      onProgress: async (importedSoFar) => {
        const done = processed + importedSoFar;
        const percent =
          totalReady > 0
            ? Math.min(99, Math.round((done / totalReady) * 100))
            : 0;
        await handle.setProgress(percent, 'pictures');
      },
    });
    combined.imported += result.imported;
    combined.alreadyImported += result.alreadyImported;
    combined.ownerEdited += result.ownerEdited;
    combined.stale += result.stale;
    for (const failure of result.failed) appendFailure(failure);
    processed += result.imported;
    if (result.imported === 0) break;
    if ((await countReadyPictures(db)) === 0) break;
  }
  await handle.setProgress(100, 'pictures');
  await audit(
    {
      actorId: handle.userId,
      action: 'lesson.pictures_import',
      target: 'lesson-pictures',
      data: {
        imported: combined.imported,
        alreadyImported: combined.alreadyImported,
        ownerEdited: combined.ownerEdited,
        stale: combined.stale,
        failed: combined.failed.length,
      },
    },
    db,
  );
  return combined;
}

async function findActivePictureImportJob(db: Db): Promise<string | null> {
  const [active] = await db
    .select({ id: jobs.id })
    .from(jobs)
    .where(
      and(
        eq(jobs.type, IMPORT_PICTURES_JOB_TYPE),
        eq(jobs.dedupeKey, IMPORT_PICTURES_JOB_TYPE),
        inArray(jobs.status, ['queued', 'running']),
      ),
    )
    .orderBy(desc(jobs.createdAt))
    .limit(1);
  return active?.id ?? null;
}

export async function enqueuePictureImportJob(
  db: Db,
  userId: string,
): Promise<string> {
  registerAcademyJobs();
  const active = await findActivePictureImportJob(db);
  if (active) return active;
  const total = await countReadyPictures(db);
  try {
    return await enqueueJob(
      IMPORT_PICTURES_JOB_TYPE,
      userId,
      { total },
      { dedupeKey: IMPORT_PICTURES_JOB_TYPE, db },
    );
  } catch (error) {
    if (!isAppError(error) || error.code !== 'conflict') throw error;
    const winner = await findActivePictureImportJob(db);
    if (winner) return winner;
    return enqueueJob(
      IMPORT_PICTURES_JOB_TYPE,
      userId,
      { total },
      { dedupeKey: IMPORT_PICTURES_JOB_TYPE, db },
    );
  }
}

export async function getLatestPictureImportJob(
  db: Db,
): Promise<PictureImportJobState | null> {
  const [row] = await db
    .select({
      id: jobs.id,
      type: jobs.type,
      status: jobs.status,
      progress: jobs.progress,
      stageKey: jobs.stageKey,
      result: jobs.result,
      errorCode: jobs.errorCode,
      payload: jobs.payload,
    })
    .from(jobs)
    .where(eq(jobs.type, IMPORT_PICTURES_JOB_TYPE))
    .orderBy(desc(jobs.createdAt), desc(jobs.id))
    .limit(1);
  if (!row) return null;
  const result =
    row.result && typeof row.result === 'object'
      ? (row.result as ImportLessonPicturesResult)
      : null;
  const payload = row.payload as { total?: unknown } | null;
  const total =
    typeof payload?.total === 'number' && Number.isFinite(payload.total)
      ? payload.total
      : null;
  let done = 0;
  if (row.status === 'done' && result) {
    done = result.imported;
  } else if (typeof total === 'number') {
    done = Math.min(total, Math.round((row.progress / 100) * total));
  }
  return {
    id: row.id,
    type: row.type,
    status: row.status,
    progress: row.progress,
    stageKey: row.stageKey,
    result,
    errorCode: row.errorCode,
    done,
    total,
  };
}
