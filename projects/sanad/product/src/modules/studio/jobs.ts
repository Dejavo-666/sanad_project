import 'server-only';
import { getDb } from '@/db/client';
import { onJobFailed, registerJob } from '@/server/jobs';
import {
  runStudioGenerateJob,
  studioJobPayloadSchema,
} from './generation';
import { getGlobalDeps, releasePieceOfFailedJob } from './generation-core';
import { STUDIO_JOB_TYPE } from './types';

type GlobalWithStudioListener = typeof globalThis & {
  __sanadStudioJobListenerRegistered__?: boolean;
};

export function registerStudioJobs(): void {
  const store = globalThis as GlobalWithStudioListener;
  if (!store.__sanadStudioJobListenerRegistered__) {
    store.__sanadStudioJobListenerRegistered__ = true;
    onJobFailed(async (jobId) => {
      await releasePieceOfFailedJob(jobId, getGlobalDeps().db ?? (await getDb()));
    });
  }
  registerJob(STUDIO_JOB_TYPE, studioJobPayloadSchema, async (payload, handle) =>
    runStudioGenerateJob(payload, handle),
  );
}

registerStudioJobs();

export {
  generateStudioPiece,
  runStudioGenerateJob,
  runStudioJob,
  setStudioJobDepsForTests,
  studioJobPayloadSchema,
} from './generation';
