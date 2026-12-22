import 'server-only';
import { and, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  comments,
  fixLibrary,
  lessons,
  moderationCases,
  posts,
  type CommentStatus,
  type ModerationReasonData,
  type PostStatus,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import type {
  ModerationDecisionAction,
  ModerationOutcome,
} from './types';
import { CLEARED_VERIFICATION } from './verify-hash';

export type DecisionTargetInfo = {
  authorId: string | null;
  version: number;
  title: string;
  postRow?: typeof posts.$inferSelect;
  commentRow?: typeof comments.$inferSelect;
  lessonRow?: typeof lessons.$inferSelect;
  fixRow?: typeof fixLibrary.$inferSelect;
};

export async function loadDecisionTarget(
  db: Db,
  caseRow: typeof moderationCases.$inferSelect,
): Promise<DecisionTargetInfo | null> {
  if (caseRow.targetType === 'post') {
    const [row] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, caseRow.targetId))
      .limit(1);
    if (!row) return null;
    return {
      authorId: row.userId,
      version: row.version,
      title: row.title,
      postRow: row,
    };
  }
  if (caseRow.targetType === 'comment') {
    const [row] = await db
      .select()
      .from(comments)
      .where(eq(comments.id, caseRow.targetId))
      .limit(1);
    if (!row) return null;
    const [postRow] = await db
      .select({ title: posts.title })
      .from(posts)
      .where(eq(posts.id, row.postId))
      .limit(1);
    return {
      authorId: row.userId,
      version: row.version,
      title: postRow?.title || row.body.slice(0, 120),
      commentRow: row,
    };
  }
  if (caseRow.targetType === 'lesson') {
    const [row] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.id, caseRow.targetId))
      .limit(1);
    if (!row) return null;
    const titleObj = row.title as unknown as Record<string, unknown>;
    const title =
      (typeof titleObj?.en === 'string' && titleObj.en.trim()) || row.slug;
    return {
      authorId: null,
      version: caseRow.version,
      title,
      lessonRow: row,
    };
  }
  const [row] = await db
    .select()
    .from(fixLibrary)
    .where(eq(fixLibrary.id, caseRow.targetId))
    .limit(1);
  if (!row) return null;
  return {
    authorId: row.sourceUserId,
    version: row.version,
    title: `${row.productType}: ${row.faultKey}`,
    fixRow: row,
  };
}

/**
 * True while the content is hidden and only a decision can settle it: a post or
 * comment that waits, or a held shared fix. A warning or a pause of the author
 * does not settle it, so its case stays in the queue.
 */
export function targetAwaitsDecision(target: DecisionTargetInfo): boolean {
  return (
    target.postRow?.status === 'pending' ||
    target.commentRow?.status === 'pending' ||
    target.fixRow?.status === 'review'
  );
}

/**
 * True for a post or comment that waits or was turned down: only "publish" can
 * show it, never "show again". Reports also hide comments; those can come back.
 */
export function isUnpublished(status: string | undefined, trigger: string): boolean {
  return (
    status === 'pending' ||
    status === 'rejected' ||
    (status === 'hidden' && trigger !== 'reports')
  );
}

export function postOutcomeForStatus(status: PostStatus): ModerationOutcome {
  if (status === 'published') return 'published';
  if (status === 'limited') return 'limited';
  if (status === 'rejected') return 'rejected';
  if (status === 'removed') return 'removed';
  return 'waiting';
}

export async function applyDecisionToTarget(
  txDb: Db,
  caseRow: typeof moderationCases.$inferSelect,
  target: DecisionTargetInfo,
  action: ModerationDecisionAction,
  reasonRecord: ModerationReasonData,
  now: Date,
): Promise<ModerationOutcome> {
  let outcome: ModerationOutcome =
    action === 'publish'
      ? 'published'
      : action === 'limit'
        ? 'limited'
        : action === 'reject'
          ? 'rejected'
          : action === 'remove'
            ? 'removed'
            : action === 'dismiss' || action === 'release'
              ? 'published'
              : caseRow.targetType === 'post'
                ? postOutcomeForStatus(target.postRow!.status)
                : caseRow.targetType === 'comment'
                  ? target.commentRow!.status === 'published'
                    ? 'published'
                    : target.commentRow!.status === 'pending'
                      ? 'waiting'
                      : 'rejected'
                  : 'waiting';

  if (caseRow.targetType === 'post') {
    const row = target.postRow!;
    let nextStatus: PostStatus | null = null;
    let nextReason: typeof row.moderationReason = row.moderationReason;
    let clearHeld = false;
    let nextPublishedAt = row.publishedAt;
    if (action === 'publish') {
      nextStatus = 'published';
      nextReason = null;
      clearHeld = true;
      nextPublishedAt = row.publishedAt ?? now;
      outcome = 'published';
    } else if (action === 'limit') {
      nextStatus = 'limited';
      nextReason = reasonRecord;
      clearHeld = true;
      nextPublishedAt = row.publishedAt ?? now;
      outcome = 'limited';
    } else if (action === 'reject') {
      nextStatus = 'rejected';
      nextReason = reasonRecord;
      clearHeld = true;
      outcome = 'rejected';
    } else if (action === 'remove') {
      nextStatus = 'removed';
      nextReason = reasonRecord;
      clearHeld = true;
      outcome = 'removed';
    } else if (action === 'dismiss' || action === 'release') {
      clearHeld = true;
      nextReason = null;
      outcome = postOutcomeForStatus(row.status);
    } else if ((action === 'warn' || action === 'suspend') && row.heldAt !== null) {
      clearHeld = true;
      outcome = postOutcomeForStatus(row.status);
    }
    const shouldUpdate =
      nextStatus !== null || clearHeld || nextReason !== row.moderationReason;
    if (shouldUpdate) {
      const [updated] = await txDb
        .update(posts)
        .set({
          ...(nextStatus ? { status: nextStatus } : {}),
          ...(action === 'reject' ||
          action === 'remove' ||
          action === 'publish' ||
          action === 'limit' ||
          action === 'dismiss' ||
          action === 'release'
            ? { moderationReason: nextReason }
            : {}),
          ...(clearHeld ? { heldAt: null } : {}),
          ...(nextStatus !== null && nextStatus !== 'published'
            ? CLEARED_VERIFICATION
            : {}),
          ...(nextPublishedAt !== row.publishedAt
            ? { publishedAt: nextPublishedAt }
            : {}),
          updatedAt: now,
        })
        .where(and(eq(posts.id, row.id), eq(posts.version, caseRow.version)))
        .returning({ id: posts.id });
      if (!updated) {
        throw new AppError('conflict', 409, { detail: 'already_decided' });
      }
    }
    return outcome;
  }

  if (caseRow.targetType === 'comment') {
    const row = target.commentRow!;
    let nextStatus: CommentStatus | null = null;
    let nextReason = row.moderationReason;
    if (action === 'publish') {
      nextStatus = 'published';
      nextReason = null;
      outcome = 'published';
    } else if (action === 'reject') {
      nextStatus = 'hidden';
      nextReason = reasonRecord;
      outcome = 'rejected';
    } else if (action === 'remove') {
      nextStatus = 'removed';
      nextReason = reasonRecord;
      outcome = 'removed';
    } else if (action === 'limit') {
      // The reason stays on the row: readers then see the limited warning.
      nextStatus = 'published';
      nextReason = reasonRecord;
      outcome = 'limited';
    } else if (action === 'dismiss' || action === 'release') {
      if (row.status === 'hidden') {
        nextStatus = 'published';
        nextReason = caseRow.trigger === 'reports' ? row.moderationReason : null;
        outcome = nextReason ? 'limited' : 'published';
      }
    } else if (
      (action === 'warn' || action === 'suspend') &&
      row.status === 'hidden' &&
      caseRow.trigger === 'reports'
    ) {
      nextStatus = 'published';
      outcome = row.moderationReason ? 'limited' : 'published';
    }
    if (nextStatus !== null || nextReason !== row.moderationReason) {
      const [updated] = await txDb
        .update(comments)
        .set({
          ...(nextStatus ? { status: nextStatus } : {}),
          moderationReason: nextReason,
          updatedAt: now,
        })
        .where(
          and(eq(comments.id, row.id), eq(comments.version, caseRow.version)),
        )
        .returning({ id: comments.id });
      if (!updated) {
        throw new AppError('conflict', 409, { detail: 'already_decided' });
      }
    }
    return outcome;
  }

  if (caseRow.targetType === 'fix') {
    const row = target.fixRow!;
    let nextStatus: 'active' | 'hidden' | null = null;
    if (action === 'publish' || action === 'dismiss' || action === 'release') {
      nextStatus = 'active';
      outcome = 'published';
    } else if (action === 'limit' || action === 'reject' || action === 'remove') {
      nextStatus = 'hidden';
      outcome =
        action === 'limit'
          ? 'limited'
          : action === 'reject'
            ? 'rejected'
            : 'removed';
    }
    if (nextStatus) {
      const [updated] = await txDb
        .update(fixLibrary)
        .set({ status: nextStatus, updatedAt: now })
        .where(
          and(eq(fixLibrary.id, row.id), eq(fixLibrary.version, caseRow.version)),
        )
        .returning({ id: fixLibrary.id });
      if (!updated) {
        throw new AppError('conflict', 409, { detail: 'already_decided' });
      }
    }
    return outcome;
  }

  if (action === 'publish') outcome = 'published';
  else if (action === 'limit') outcome = 'limited';
  else if (action === 'reject') outcome = 'rejected';
  else if (action === 'remove') outcome = 'removed';
  else if (action === 'dismiss' || action === 'release') outcome = 'published';
  return outcome;
}
