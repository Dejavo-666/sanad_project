import 'server-only';
import { z } from 'zod';
import { registerJob } from '@/server/jobs';
import { getSearchJobDeps, setSearchJobDepsForTests } from './job-deps';
import { runLessonIndexJob } from './lesson-index';
import { runSearchPhotoCleanupJob } from './photo-cleanup';
import { runSearchPhotoJob } from './photo-job';
import {
  photoCleanupJobPayloadSchema,
  SEARCH_INDEX_LESSONS_JOB_TYPE,
  SEARCH_PHOTO_CLEANUP_JOB_TYPE,
  SEARCH_PHOTO_JOB_TYPE,
  searchPhotoJobPayloadSchema,
} from './types';

const lessonIndexPayloadSchema = z.object({}).strict();

export function ensureSearchJobsRegistered(): void {
  registerJob(
    SEARCH_INDEX_LESSONS_JOB_TYPE,
    lessonIndexPayloadSchema,
    async (payload, handle) => {
      const deps = getSearchJobDeps();
      void payload;
      return runLessonIndexJob({}, handle, deps);
    },
  );
  registerJob(
    SEARCH_PHOTO_JOB_TYPE,
    searchPhotoJobPayloadSchema,
    async (payload, handle) => {
      const deps = getSearchJobDeps();
      return runSearchPhotoJob(payload, handle, deps);
    },
  );
  registerJob(
    SEARCH_PHOTO_CLEANUP_JOB_TYPE,
    photoCleanupJobPayloadSchema,
    async () => {
      const deps = getSearchJobDeps();
      return runSearchPhotoCleanupJob(deps);
    },
  );
}

export function registerSearchJobs(): void {
  ensureSearchJobsRegistered();
}

ensureSearchJobsRegistered();

export {
  runLessonIndexJob,
  runSearchPhotoCleanupJob,
  runSearchPhotoJob,
  setSearchJobDepsForTests,
};
