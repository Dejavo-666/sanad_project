import 'server-only';
import { and, asc, desc, eq, inArray, ne } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  practicalReviews,
  practicalSubmissions,
  projects,
  uploads,
  user,
  type PracticalSubmissionStatus,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { getUploadThumbUrl, getUploadUrl } from '@/modules/uploads/types';
import { parseStoredPrecheck } from './service-precheck';
import { getPracticalTaskView, ensurePracticalTasks } from './service-tasks';
import {
  parseLocalizedText,
  resolveSkillsDb,
  type DbOrSkillsOptions,
} from './service-helpers';
import {
  MARKING_RESULTS,
  type MarkingResult,
  type PracticalMarking,
  type ReviewDecisionView,
  type ReviewSubmissionView,
  type ReviewUploadView,
} from './types';

type SubmissionRow = typeof practicalSubmissions.$inferSelect;

function parseMarking(value: unknown): PracticalMarking[] {
  if (!Array.isArray(value)) return [];
  const entries: PracticalMarking[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue;
    const record = item as { index?: unknown; result?: unknown };
    if (
      typeof record.index === 'number' &&
      Number.isInteger(record.index) &&
      record.index >= 0 &&
      typeof record.result === 'string' &&
      (MARKING_RESULTS as readonly string[]).includes(record.result)
    ) {
      entries.push({
        index: record.index,
        result: record.result as MarkingResult,
      });
    }
  }
  return entries.sort((left, right) => left.index - right.index);
}

async function buildReviewView(
  db: Db,
  submission: SubmissionRow,
): Promise<ReviewSubmissionView> {
  const [userRow] = await db
    .select({ name: user.name })
    .from(user)
    .where(eq(user.id, submission.userId))
    .limit(1);
  const task = await getPracticalTaskView(submission.taskId, { db });
  const uploadIds = Array.isArray(submission.uploadIds)
    ? submission.uploadIds
    : [];

  const uploadRows =
    uploadIds.length > 0
      ? await db
          .select({
            id: uploads.id,
            kind: uploads.kind,
            mime: uploads.mime,
            originalName: uploads.originalName,
            thumbKey: uploads.thumbKey,
            width: uploads.width,
            height: uploads.height,
            durationS: uploads.durationS,
          })
          .from(uploads)
          .where(inArray(uploads.id, uploadIds))
      : [];
  const uploadById = new Map(uploadRows.map((row) => [row.id, row]));
  const uploadViews: ReviewUploadView[] = [];
  for (const id of uploadIds) {
    const row = uploadById.get(id);
    if (!row) continue;
    uploadViews.push({
      id: row.id,
      kind: row.kind,
      mime: row.mime,
      originalName: row.originalName,
      url: getUploadUrl(row.id),
      thumbUrl:
        row.thumbKey !== null && row.thumbKey.length > 0
          ? getUploadThumbUrl(row.id)
          : null,
      width: row.width,
      height: row.height,
      durationS: row.durationS,
    });
  }

  let projectTitle: string | null = null;
  if (submission.projectId) {
    const [projectRow] = await db
      .select({ title: projects.title })
      .from(projects)
      .where(eq(projects.id, submission.projectId))
      .limit(1);
    projectTitle = projectRow?.title ?? null;
  }

  const reviewRows = await db
    .select()
    .from(practicalReviews)
    .where(eq(practicalReviews.submissionId, submission.id))
    .orderBy(asc(practicalReviews.createdAt), asc(practicalReviews.id));
  const decisions: ReviewDecisionView[] = reviewRows.map((row) => ({
    id: row.id,
    decision: row.decision,
    marking: parseMarking(row.marking),
    feedback: row.feedback,
    createdAt: row.createdAt.toISOString(),
  }));

  return {
    id: submission.id,
    taskId: submission.taskId,
    taskTitle: task?.title ?? parseLocalizedText({ en: submission.taskId, ar: submission.taskId }),
    taskDescription: task?.description ?? null,
    markingList: task?.markingList ?? { en: [], ar: [] },
    status: submission.status,
    locale: submission.locale,
    learnerName: userRow?.name ?? '',
    notes: submission.notes,
    uploadIds,
    uploads: uploadViews,
    projectId: submission.projectId,
    projectTitle,
    feedback: submission.feedback,
    precheck: parseStoredPrecheck(submission.precheck),
    ownWorkConfirmedAt: submission.ownWorkConfirmedAt.toISOString(),
    decidedAt: submission.decidedAt ? submission.decidedAt.toISOString() : null,
    createdAt: submission.createdAt.toISOString(),
    updatedAt: submission.updatedAt.toISOString(),
    decisions,
  };
}

export async function getReviewSubmission(
  submissionId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<ReviewSubmissionView> {
  const db = await resolveSkillsDb(dbOrOptions);
  const [row] = await db
    .select()
    .from(practicalSubmissions)
    .where(eq(practicalSubmissions.id, submissionId))
    .limit(1);
  if (!row) throw new AppError('not_found', 404);
  return buildReviewView(db, row);
}

/**
 * Reviewer-facing detail. A reviewer or admin never sees their own submission
 * here (brief section 7: the learner never sees the AI pre-check), so it reads
 * as not found.
 */
export async function getReviewSubmissionForReviewer(
  viewerId: string,
  submissionId: string,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<ReviewSubmissionView> {
  const db = await resolveSkillsDb(dbOrOptions);
  const [row] = await db
    .select()
    .from(practicalSubmissions)
    .where(eq(practicalSubmissions.id, submissionId))
    .limit(1);
  if (!row || row.userId === viewerId) throw new AppError('not_found', 404);
  return buildReviewView(db, row);
}

async function listByStatuses(
  db: Db,
  statuses: readonly PracticalSubmissionStatus[],
  order: 'oldest' | 'newest',
  viewerId: string | null,
  limit?: number,
): Promise<ReviewSubmissionView[]> {
  await ensurePracticalTasks({ db });
  const statusFilter = inArray(practicalSubmissions.status, [...statuses]);
  const base = db
    .select()
    .from(practicalSubmissions)
    .where(
      viewerId
        ? and(statusFilter, ne(practicalSubmissions.userId, viewerId))
        : statusFilter,
    );
  const rows =
    order === 'oldest'
      ? await base.orderBy(
          asc(practicalSubmissions.createdAt),
          asc(practicalSubmissions.id),
        )
      : await base
          .orderBy(
            desc(practicalSubmissions.decidedAt),
            desc(practicalSubmissions.createdAt),
            desc(practicalSubmissions.id),
          )
          .limit(limit ?? 20);
  const views: ReviewSubmissionView[] = [];
  for (const row of rows) {
    views.push(await buildReviewView(db, row));
  }
  return views;
}

/**
 * Splits the optional viewer id from the db options, so both
 * `listReviewQueue({ db })` and `listReviewQueue(viewerId, { db })` work.
 */
function splitViewerArgs(
  viewerOrOptions?: string | null | DbOrSkillsOptions,
  dbOrOptions?: DbOrSkillsOptions,
): { viewerId: string | null; options: DbOrSkillsOptions | undefined } {
  if (typeof viewerOrOptions === 'string') {
    return { viewerId: viewerOrOptions, options: dbOrOptions };
  }
  if (viewerOrOptions === null) {
    return { viewerId: null, options: dbOrOptions };
  }
  return { viewerId: null, options: viewerOrOptions ?? dbOrOptions };
}

/**
 * Submissions waiting for a decision, oldest first. Pass the viewer's id so a
 * reviewer who is also a learner never sees their own submission.
 */
export async function listReviewQueue(
  viewerOrOptions?: string | null | DbOrSkillsOptions,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<ReviewSubmissionView[]> {
  const { viewerId, options } = splitViewerArgs(viewerOrOptions, dbOrOptions);
  const db = await resolveSkillsDb(options);
  return listByStatuses(db, ['submitted'], 'oldest', viewerId);
}

export async function listReviewHistory(
  viewerOrOptions?: string | null | DbOrSkillsOptions,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<ReviewSubmissionView[]> {
  const { viewerId, options } = splitViewerArgs(viewerOrOptions, dbOrOptions);
  const db = await resolveSkillsDb(options);
  return listByStatuses(
    db,
    ['approved', 'returned', 'withdrawn'],
    'newest',
    viewerId,
  );
}
