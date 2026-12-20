import 'server-only';
import { registerJob } from '@/server/jobs';
import { runSkillsPrecheckJob } from './service-precheck';
import {
  SKILLS_PRECHECK_JOB,
  skillsPrecheckJobPayloadSchema,
} from './types';

export function registerSkillsJobs(): void {
  registerJob(
    SKILLS_PRECHECK_JOB,
    skillsPrecheckJobPayloadSchema,
    (payload, handle) => runSkillsPrecheckJob(payload, handle),
  );
}

registerSkillsJobs();

export { runSkillsPrecheckJob } from './service-precheck';
