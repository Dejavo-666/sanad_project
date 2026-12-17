import 'server-only';
import { registerJob } from '@/server/jobs';
import { runExpertAnswerJob } from './service';
import {
  EXPERT_ANSWER_JOB_TYPE,
  expertAnswerJobPayloadSchema,
} from './types';

export function registerExpertJobs(): void {
  registerJob(
    EXPERT_ANSWER_JOB_TYPE,
    expertAnswerJobPayloadSchema,
    (payload, handle) => runExpertAnswerJob(payload, handle),
  );
}

registerExpertJobs();
