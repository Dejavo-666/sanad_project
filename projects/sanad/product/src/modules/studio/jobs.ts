import 'server-only';
import { registerJob } from '@/server/jobs';
import {
  runStudioGenerateJob,
  studioJobPayloadSchema,
} from './generation';
import { STUDIO_JOB_TYPE } from './types';

export function registerStudioJobs(): void {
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
