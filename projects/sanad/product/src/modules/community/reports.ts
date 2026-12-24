import 'server-only';
import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { comments, posts, reports } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { canView, isBlockedBetween, resolveCommunityDb } from './feed';
import { getProfileRelation, resolveProfileHandle } from './profile';
import { enforceReportRateLimit } from '@/server/rate-limit';
import type { SocialServiceOptions } from './social-common';
import { REPORT_REASONS, type ReportReason } from './types';

export type ReportContentInput = {
  targetType: 'post' | 'comment' | 'profile';
  targetId: string;
  reason?: string | null;
  details?: string | null;
  note?: string | null;
};

export type ReportContentView = {
  id: string;
  targetType: 'post' | 'comment' | 'profile';
  targetId: string;
  reason: ReportReason;
  details: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export async function reportContent(
  reporterId: string,
  input: ReportContentInput,
  opts: SocialServiceOptions = {},
): Promise<ReportContentView> {
  const db = await resolveCommunityDb(opts.db);
  const now = opts.now ?? new Date();
  await enforceReportRateLimit(reporterId, { db, now });
  if (
    input.reason !== undefined &&
    input.reason !== null &&
    input.reason !== '' &&
    !(REPORT_REASONS as readonly string[]).includes(input.reason)
  ) {
    throw new AppError('bad_request', 400, { detail: 'reason_invalid' });
  }
  const reason = (REPORT_REASONS as readonly string[]).includes(input.reason ?? '')
    ? (input.reason as ReportReason)
    : 'other';
  const details = (input.details ?? input.note ?? '').trim() || null;
  if (details && details.length > 2000) {
    throw new AppError('bad_request', 400, { detail: 'details_too_long' });
  }

  const rejectDuplicate = async (): Promise<void> => {
    // The unique index still decides concurrent inserts; this check runs after
    // ownership/block checks but before visibility so a repeated report on a
    // just-held item answers already_reported instead of not_found.
    const [existingReport] = await db
      .select({ id: reports.id })
      .from(reports)
      .where(
        and(
          eq(reports.reporterId, reporterId),
          eq(reports.targetType, input.targetType),
          eq(reports.targetId, input.targetId),
        ),
      )
      .limit(1);
    if (existingReport) {
      throw new AppError('conflict', 409, { detail: 'already_reported' });
    }
  };

  if (input.targetType === 'post') {
    const [postRow] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, input.targetId))
      .limit(1);
    if (!postRow) throw new AppError('not_found', 404);
    if (postRow.userId === reporterId) {
      throw new AppError('bad_request', 400, { detail: 'own_content' });
    }
    if (await isBlockedBetween(db, reporterId, postRow.userId)) {
      throw new AppError('forbidden', 403, { detail: 'blocked' });
    }
    await rejectDuplicate();
    const visible = await canView(reporterId, postRow, { db });
    if (!visible) throw new AppError('not_found', 404);
  } else if (input.targetType === 'comment') {
    const [commentRow] = await db
      .select()
      .from(comments)
      .where(eq(comments.id, input.targetId))
      .limit(1);
    if (!commentRow) throw new AppError('not_found', 404);
    if (commentRow.userId === reporterId) {
      throw new AppError('bad_request', 400, { detail: 'own_content' });
    }
    if (await isBlockedBetween(db, reporterId, commentRow.userId)) {
      throw new AppError('forbidden', 403, { detail: 'blocked' });
    }
    const [postRow] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, commentRow.postId))
      .limit(1);
    if (!postRow) throw new AppError('not_found', 404);
    if (postRow.userId !== reporterId) {
      if (await isBlockedBetween(db, reporterId, postRow.userId)) {
        throw new AppError('forbidden', 403, { detail: 'blocked' });
      }
    }
    await rejectDuplicate();
    if (commentRow.status !== 'published') {
      throw new AppError('not_found', 404);
    }
    if (postRow.userId !== reporterId) {
      const visible = await canView(reporterId, postRow, { db });
      if (!visible) throw new AppError('not_found', 404);
    }
  } else {
    const resolved = await resolveProfileHandle(db, input.targetId);
    if (!resolved) throw new AppError('not_found', 404);
    if (resolved.userId === reporterId) {
      throw new AppError('bad_request', 400, { detail: 'own_content' });
    }
    if (await isBlockedBetween(db, reporterId, resolved.userId)) {
      throw new AppError('forbidden', 403, { detail: 'blocked' });
    }
    await rejectDuplicate();
    const relation = await getProfileRelation(reporterId, resolved.userId, { db });
    if (!relation.visible) throw new AppError('not_found', 404);
  }

  const id = crypto.randomUUID();
  const [inserted] = await db
    .insert(reports)
    .values({
      id,
      reporterId,
      targetType: input.targetType,
      targetId: input.targetId,
      reason,
      details,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing({
      target: [reports.reporterId, reports.targetType, reports.targetId],
    })
    .returning();
  if (!inserted) {
    throw new AppError('conflict', 409, { detail: 'already_reported' });
  }
  return {
    id: inserted.id,
    targetType: inserted.targetType as 'post' | 'comment' | 'profile',
    targetId: inserted.targetId,
    reason,
    details: inserted.details,
    status: inserted.status,
    createdAt: inserted.createdAt.toISOString(),
    updatedAt: inserted.updatedAt.toISOString(),
  };
}
