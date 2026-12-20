import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq, isNull } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  achievements,
  practicalReviews,
  practicalSubmissions,
  userProfiles,
  type UserRole,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import { logEvent } from '@/server/log';
import { getReviewSubmission } from './service-review-view';
import { getTaskMarkingCount } from './service-tasks';
import { syncAchievements } from './service-achievements';
import {
  resolveSkillsDb,
  type DbOrSkillsOptions,
} from './service-helpers';
import {
  MIN_FEEDBACK_LENGTH,
  reviewDecisionSchema,
  reviewWithdrawSchema,
  type PracticalMarking,
  type ReviewDecisionInput,
  type ReviewSubmissionView,
  type ReviewWithdrawInput,
} from './types';

function isReviewerRole(role: UserRole | null | undefined): boolean {
  return role === 'reviewer' || role === 'admin';
}

async function loadRole(db: Db, userId: string): Promise<UserRole> {
  const [profile] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return profile?.role ?? 'user';
}

async function assertReviewer(db: Db, userId: string): Promise<void> {
  const role = await loadRole(db, userId);
  if (!isReviewerRole(role)) {
    throw new AppError('forbidden', 403);
  }
}

function normalizeMarking(
  raw: ReviewDecisionInput['marking'],
  markingCount: number,
): PracticalMarking[] {
  const entries = raw ?? [];
  const seen = new Set<number>();
  const result: PracticalMarking[] = [];
  for (const entry of entries) {
    if (
      entry.index < 0 ||
      entry.index >= markingCount ||
      seen.has(entry.index)
    ) {
      throw new AppError('bad_request', 400, {
        reason: 'invalid_marking',
      });
    }
    seen.add(entry.index);
    result.push({ index: entry.index, result: entry.result });
  }
  result.sort((left, right) => left.index - right.index);
  return result;
}

export async function decideSubmission(
  reviewerId: string,
  submissionId: string,
  input: ReviewDecisionInput,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<ReviewSubmissionView> {
  const parsedResult = reviewDecisionSchema.safeParse(input);
  if (!parsedResult.success) {
    throw new AppError('bad_request', 400, {
      reason: 'invalid_input',
      issues: parsedResult.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }
  const parsed = parsedResult.data;
  const db = await resolveSkillsDb(dbOrOptions);

  const [submission] = await db
    .select()
    .from(practicalSubmissions)
    .where(eq(practicalSubmissions.id, submissionId))
    .limit(1);
  if (!submission) throw new AppError('not_found', 404);
  if (submission.userId === reviewerId) {
    throw new AppError('forbidden', 403, { reason: 'self_review' });
  }
  await assertReviewer(db, reviewerId);

  if (submission.status !== 'submitted') {
    throw new AppError('conflict', 409, { reason: 'already_decided' });
  }

  const markingCount = await getTaskMarkingCount(db, submission.taskId);
  const marking = normalizeMarking(parsed.marking, markingCount);
  if (parsed.decision === 'approved' && marking.length !== markingCount) {
    throw new AppError('bad_request', 400, {
      reason: 'marking_incomplete',
      expected: markingCount,
      answered: marking.length,
    });
  }

  const feedbackText = (parsed.feedback ?? '').trim();
  if (
    parsed.decision === 'returned' &&
    feedbackText.length < MIN_FEEDBACK_LENGTH
  ) {
    throw new AppError('bad_request', 400, {
      reason: 'feedback_required',
      minLength: MIN_FEEDBACK_LENGTH,
    });
  }
  const storedFeedback = feedbackText.length > 0 ? feedbackText : null;
  const now = new Date();

  await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(practicalSubmissions)
      .set({
        status: parsed.decision,
        reviewerId,
        feedback: storedFeedback,
        decidedAt: now,
        updatedAt: now,
      })
      .where(
        and(
          eq(practicalSubmissions.id, submissionId),
          eq(practicalSubmissions.status, 'submitted'),
        ),
      )
      .returning({ id: practicalSubmissions.id });
    if (!updated) {
      throw new AppError('conflict', 409, { reason: 'already_decided' });
    }

    await tx.insert(practicalReviews).values({
      id: crypto.randomUUID(),
      submissionId,
      reviewerId,
      decision: parsed.decision,
      marking: marking.map((entry) => ({
        index: entry.index,
        result: entry.result,
      })),
      feedback: storedFeedback,
      createdAt: now,
    });

    await audit(
      {
        actorId: reviewerId,
        action: 'practical_reviewed',
        target: `practical:${submissionId}`,
        data: {
          decision: parsed.decision,
          taskId: submission.taskId,
          markingCount: marking.length,
        },
      },
      tx as unknown as Db,
    );
    await syncAchievements(submission.userId, { db: tx as unknown as Db });
  });

  logEvent('info', 'skills.practical_decided', {
    submissionId,
    decision: parsed.decision,
    markingCount: marking.length,
  });

  return getReviewSubmission(submissionId, { db });
}

export const reviewPracticalSubmission = decideSubmission;
export const approvePracticalSubmission = decideSubmission;

export async function withdrawSubmission(
  reviewerId: string,
  submissionId: string,
  input: ReviewWithdrawInput,
  dbOrOptions?: DbOrSkillsOptions,
): Promise<ReviewSubmissionView> {
  const parsedResult = reviewWithdrawSchema.safeParse(input);
  if (!parsedResult.success) {
    throw new AppError('bad_request', 400, {
      reason: 'invalid_input',
      issues: parsedResult.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }
  const parsed = parsedResult.data;
  const db = await resolveSkillsDb(dbOrOptions);

  const [submission] = await db
    .select()
    .from(practicalSubmissions)
    .where(eq(practicalSubmissions.id, submissionId))
    .limit(1);
  if (!submission) throw new AppError('not_found', 404);
  if (submission.userId === reviewerId) {
    throw new AppError('forbidden', 403, { reason: 'self_review' });
  }
  await assertReviewer(db, reviewerId);

  if (submission.status !== 'approved') {
    throw new AppError('conflict', 409, {
      reason:
        submission.status === 'withdrawn' ? 'already_decided' : 'not_approved',
    });
  }

  const reason = (parsed.reason ?? parsed.feedback ?? '').trim();
  if (reason.length === 0) {
    throw new AppError('bad_request', 400, {
      reason: 'withdrawal_reason_required',
    });
  }

  const [approvedDecision] = await db
    .select({ marking: practicalReviews.marking })
    .from(practicalReviews)
    .where(
      and(
        eq(practicalReviews.submissionId, submissionId),
        eq(practicalReviews.decision, 'approved'),
      ),
    )
    .orderBy(desc(practicalReviews.createdAt), desc(practicalReviews.id))
    .limit(1);
  const previousMarking = Array.isArray(approvedDecision?.marking)
    ? approvedDecision.marking
    : [];

  const now = new Date();
  await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(practicalSubmissions)
      .set({
        status: 'withdrawn',
        reviewerId,
        feedback: reason,
        decidedAt: now,
        updatedAt: now,
      })
      .where(
        and(
          eq(practicalSubmissions.id, submissionId),
          eq(practicalSubmissions.status, 'approved'),
        ),
      )
      .returning({ id: practicalSubmissions.id });
    if (!updated) {
      throw new AppError('conflict', 409, { reason: 'already_decided' });
    }

    await tx.insert(practicalReviews).values({
      id: crypto.randomUUID(),
      submissionId,
      reviewerId,
      decision: 'withdrawn',
      marking: previousMarking,
      feedback: reason,
      createdAt: now,
    });

    await audit(
      {
        actorId: reviewerId,
        action: 'practical_reviewed',
        target: `practical:${submissionId}`,
        data: {
          decision: 'withdrawn',
          taskId: submission.taskId,
        },
      },
      tx as unknown as Db,
    );

    await tx
      .update(achievements)
      .set({ revokedAt: now })
      .where(
        and(
          eq(achievements.userId, submission.userId),
          eq(achievements.kind, 'practical'),
          eq(achievements.refId, submissionId),
          isNull(achievements.revokedAt),
        ),
      );

    await syncAchievements(submission.userId, { db: tx as unknown as Db });
  });

  logEvent('info', 'skills.practical_withdrawn', {
    submissionId,
    taskId: submission.taskId,
  });

  return getReviewSubmission(submissionId, { db });
}

export const withdrawApproval = withdrawSubmission;
