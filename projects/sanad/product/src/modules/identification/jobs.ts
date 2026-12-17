import 'server-only';
import { registerJob } from '@/server/jobs';
import { runIdentificationJob } from './service';
import {
  IDENTIFICATION_JOB_TYPE,
  identificationJobPayloadSchema,
} from './types';

export function registerIdentificationJobs(): void {
  registerJob(
    IDENTIFICATION_JOB_TYPE,
    identificationJobPayloadSchema,
    (payload, handle) => runIdentificationJob(payload, handle),
  );
}

registerIdentificationJobs();

export { runIdentification, runIdentificationJob } from './service';
