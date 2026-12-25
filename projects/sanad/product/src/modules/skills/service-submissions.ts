import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq, inArray } from 'drizzle-orm';
import {
  practicalSubmissions,
  practicalTasks,
  projects,
  uploads,
  userProfiles,
} from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import { logEvent } from '@/server/log';
import { enqueueJob } from '@/server/jobs';
import { enforceRateLimit } from '@/server/rate-limit';
import './jobs';
import { ensurePracticalTasks } from './service-tasks';
import {
  isUniqueViolation,
  resolveSkillsDb,
  type DbOrSkillsOptions,
} from './service-helpers';
import {
  MAX_EVIDENCE_PHOTOS,
  MIN_EVIDENCE_PHOTOS,
  SKILLS_PRECHECK_JOB,
  SKILLS_SUBMIT_RATE_LIMIT,
  SKILLS_SUBMIT_WINDOW_SECONDS,
  practicalSubmitSchema,
  type PracticalSubmissionView,
  type PracticalSubmitInput,
} from './types';

type SubmissionRow = typeof practicalSubmissions.$inferSelect;

export function getSkillsSubmitRateLimitKey(userId: string): string {
  return `skills-submit:${userId}`;
}

export function toLearnerSubmissionView(
  row: SubmissionRow,
): PracticalSubmissionView {
  return {
    id: row.id,
    taskId: row.taskId,
    status: row.status,
    uploadIds: Array.isArray(row.uploadIds) ? row.uploadIds : [],
    notes: row.notes,
    projectId: row.projectId,
    feedback: row.feedback,
    locale: row.locale,
    ownWorkConfirmedAt: row.ownWorkConfirmedAt.toISOString(),
    decidedAt: row.decidedAt ? row.decidedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getLearnerSubmission(
  userId: string,
  submissionId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<PracticalSubmissionView> {
  const db = await resolveSkillsDb(dbOrOptions);
  const [row] = await db
    .select()
    .from(practicalSubmissions)
    .where(
      and(
        eq(practicalSubmissions.id, submissionId),
        eq(practicalSubmissions.userId, userId),
      ),
    )
    .limit(1);
  if (!row) throw new AppError('not_found', 404);
  return toLearnerSubmissionView(row);
}

export async function listLearnerSubmissions(
  userId: string,
  taskId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<PracticalSubmissionView[]> {
  const db = await resolveSkillsDb(dbOrOptions);
  await ensurePracticalTasks({ db });
  const [task] = await db
    .select({ id: practicalTasks.id })
    .from(practicalTasks)
    .where(eq(practicalTasks.id, taskId))
    .limit(1);
  if (!task) throw new AppError('not_found', 404);
  const rows = await db
    .select()
    .from(practicalSubmissions)
    .where(
      and(
        eq(practicalSubmissions.userId, userId),
        eq(practicalSubmissions.taskId, taskId),
      ),
    )
    .orderBy(desc(practicalSubmissions.createdAt), desc(practicalSubmissions.id));
  return rows.map(toLearnerSubmissionView);
}

async function validateEvidence(
  db: Awaited<ReturnType<typeof resolveSkillsDb>>,
  userId: string,
  rawUploadIds: readonly string[],
): Promise<string[]> {
  const uploadIds = rawUploadIds.map((id) => id.trim()).filter(Boolean);
  if (new Set(uploadIds).size !== uploadIds.length) {
    throw new AppError('bad_request', 400, {
      detail: 'duplicate_upload',
    });
  }
  if (uploadIds.length < 1 || uploadIds.length > MAX_EVIDENCE_PHOTOS) {
    throw new AppError('bad_request', 400, {
      detail: 'invalid_evidence_count',
    });
  }
  const rows = await db
    .select({
      id: uploads.id,
      kind: uploads.kind,
      userId: uploads.userId,
    })
    .from(uploads)
    .where(inArray(uploads.id, uploadIds));
  if (rows.length !== uploadIds.length) {
    throw new AppError('not_found', 404);
  }
  const byId = new Map(rows.map((row) => [row.id, row]));
  const ordered = uploadIds.map((id) => {
    const row = byId.get(id);
    if (!row) throw new AppError('not_found', 404);
    if (row.userId !== userId) {
      throw new AppError('not_found', 404);
    }
    return row;
  });

  const kinds = ordered.map((row) => row.kind);
  const allImages = kinds.every((kind) => kind === 'image');
  if (allImages) {
    if (
      ordered.length < MIN_EVIDENCE_PHOTOS ||
      ordered.length > MAX_EVIDENCE_PHOTOS
    ) {
      throw new AppError('bad_request', 400, {
        detail: 'invalid_evidence_count',
      });
    }
    return uploadIds;
  }
  if (ordered.length === 1 && kinds[0] === 'video') {
    return uploadIds;
  }
  throw new AppError('bad_request', 400, {
    detail: 'invalid_evidence_type',
  });
}

async function resolveLearnerLocale(
  db: Awaited<ReturnType<typeof resolveSkillsDb>>,
  userId: string,
  inputLocale: 'en' | 'ar' | undefined,
): Promise<'en' | 'ar'> {
  if (inputLocale === 'en' || inputLocale === 'ar') return inputLocale;
  const [profile] = await db
    .select({ locale: userProfiles.locale })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return profile?.locale === 'ar' ? 'ar' : 'en';
}

export async function submitPractical(
  userId: string,
  taskId: string,
  input: PracticalSubmitInput,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<PracticalSubmissionView> {
  const parsedResult = practicalSubmitSchema.safeParse(input);
  if (!parsedResult.success) {
    throw new AppError('bad_request', 400, {
      reason: 'invalid_input',
      issues: parsedResult.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }
  const parsedInput = parsedResult.data;
  const db = await resolveSkillsDb(dbOrOptions);
  const key = typeof taskId === 'string' ? taskId.trim() : '';
  if (!key) throw new AppError('not_found', 404);

  await ensurePracticalTasks({ db });
  const [task] = await db
    .select({ id: practicalTasks.id })
    .from(practicalTasks)
    .where(eq(practicalTasks.id, key))
    .limit(1);
  if (!task) throw new AppError('not_found', 404);

  const uploadIds = await validateEvidence(
    db,
    userId,
    parsedInput.uploadIds,
  );

  const notes = (parsedInput.notes ?? parsedInput.description ?? '').trim();
  if (notes.length === 0) {
    throw new AppError('bad_request', 400, { detail: 'notes_required' });
  }
  if (notes.length > 5000) {
    throw new AppError('bad_request', 400, { detail: 'notes_too_long' });
  }
  const ownWork =
    parsedInput.ownWorkConfirmed === true || parsedInput.ownWork === true;
  if (!ownWork) {
    throw new AppError('bad_request', 400, {
      detail: 'own_work_required',
    });
  }

  let projectId: string | null = null;
  if (parsedInput.projectId) {
    const trimmedProjectId = parsedInput.projectId.trim();
    if (trimmedProjectId.length > 0) {
      const [project] = await db
        .select({ id: projects.id })
        .from(projects)
        .where(
          and(
            eq(projects.id, trimmedProjectId),
            eq(projects.userId, userId),
          ),
        )
        .limit(1);
      if (!project) throw new AppError('not_found', 404);
      projectId = project.id;
    }
  }

  const previous = await db
    .select({
      id: practicalSubmissions.id,
      status: practicalSubmissions.status,
    })
    .from(practicalSubmissions)
    .where(
      and(
        eq(practicalSubmissions.userId, userId),
        eq(practicalSubmissions.taskId, key),
      ),
    )
    .orderBy(desc(practicalSubmissions.createdAt), desc(practicalSubmissions.id));
  if (previous.some((entry) => entry.status === 'submitted')) {
    throw new AppError('conflict', 409, { reason: 'already_submitted' });
  }
  if (previous[0]?.status === 'approved') {
    throw new AppError('conflict', 409, { reason: 'already_approved' });
  }

  await enforceRateLimit(
    getSkillsSubmitRateLimitKey(userId),
    SKILLS_SUBMIT_RATE_LIMIT,
    SKILLS_SUBMIT_WINDOW_SECONDS,
    { db },
  );

  const locale = await resolveLearnerLocale(db, userId, parsedInput.locale);
  const id = crypto.randomUUID();
  const now = new Date();

  let inserted: SubmissionRow | undefined;
  try {
    const rows = await db
      .insert(practicalSubmissions)
      .values({
        id,
        taskId: key,
        userId,
        uploadIds,
        notes,
        status: 'submitted',
        reviewerId: null,
        feedback: null,
        projectId,
        ownWorkConfirmedAt: now,
        precheck: null,
        locale,
        decidedAt: null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    inserted = rows[0];
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new AppError('conflict', 409, { reason: 'already_submitted' });
    }
    throw error;
  }
  if (!inserted) throw new AppError('internal', 500);

  try {
    await enqueueJob(
      SKILLS_PRECHECK_JOB,
      userId,
      { submissionId: inserted.id },
      { dedupeKey: `skills.precheck:${inserted.id}`, db },
    );
  } catch (error) {
    logEvent('error', 'skills.precheck_enqueue_failed', {
      submissionId: inserted.id,
      reason: isAppError(error) ? error.code : error instanceof Error ? error.name : 'unknown',
    });
  }

  logEvent('info', 'skills.practical_submitted', {
    submissionId: inserted.id,
    taskId: key,
    fileCount: uploadIds.length,
  });

  return toLearnerSubmissionView(inserted);
}
