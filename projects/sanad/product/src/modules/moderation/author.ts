import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq, isNull } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  comments,
  communityProfiles,
  moderationCases,
  moderationNotices,
  posts,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { resolveModerationDb } from './db';
import { getCommunityPolicyVersion } from './policy-content';
import type {
  ModerationNoticeView,
  ModerationReason,
} from './types';

export type AuthorServiceOptions = { db?: Db; now?: Date };

export async function acceptCommunityRules(
  userId: string,
  opts: AuthorServiceOptions = {},
): Promise<{ accepted: true; version: number; acceptedAt: string }> {
  const db = await resolveModerationDb(opts.db);
  const now = opts.now ?? new Date();
  const [profile] = await db
    .select({ userId: communityProfiles.userId })
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, userId))
    .limit(1);
  if (!profile) {
    throw new AppError('conflict', 409, { detail: 'profile_required' });
  }
  const version = getCommunityPolicyVersion();
  await db
    .update(communityProfiles)
    .set({
      rulesAcceptedAt: now,
      rulesVersion: version,
      updatedAt: now,
    })
    .where(eq(communityProfiles.userId, userId));
  return { accepted: true, version, acceptedAt: now.toISOString() };
}

export async function getRulesAcceptance(
  userId: string,
  opts: { db?: Db } = {},
): Promise<{
  accepted: boolean;
  acceptedAt: string | null;
  version: number | null;
}> {
  const db = await resolveModerationDb(opts.db);
  const [row] = await db
    .select({
      rulesAcceptedAt: communityProfiles.rulesAcceptedAt,
      rulesVersion: communityProfiles.rulesVersion,
    })
    .from(communityProfiles)
    .where(eq(communityProfiles.userId, userId))
    .limit(1);
  const current = getCommunityPolicyVersion();
  return {
    accepted: Boolean(row?.rulesAcceptedAt && row.rulesVersion === current),
    acceptedAt: row?.rulesAcceptedAt ? row.rulesAcceptedAt.toISOString() : null,
    version: row?.rulesVersion ?? null,
  };
}

export async function requestReview(
  userId: string,
  targetType: 'post' | 'comment',
  targetId: string,
  opts: AuthorServiceOptions = {},
): Promise<{ requested: true; caseId: string; reviewRequestedAt: string }> {
  const db = await resolveModerationDb(opts.db);
  const now = opts.now ?? new Date();

  if (targetType === 'post') {
    const [row] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, targetId))
      .limit(1);
    if (!row || row.userId !== userId) {
      throw new AppError('not_found', 404);
    }
    if (row.status !== 'rejected' && row.status !== 'limited') {
      throw new AppError('bad_request', 400, {
        detail: 'review_not_allowed',
      });
    }
    const [updated] = await db
      .update(posts)
      .set({ reviewRequestedAt: now, updatedAt: now })
      .where(
        and(
          eq(posts.id, targetId),
          eq(posts.userId, userId),
          isNull(posts.reviewRequestedAt),
        ),
      )
      .returning({ id: posts.id });
    if (!updated) {
      throw new AppError('conflict', 409, {
        detail: 'review_already_requested',
      });
    }
    const caseId = crypto.randomUUID();
    const [inserted] = await db
      .insert(moderationCases)
      .values({
        id: caseId,
        targetType: 'post',
        targetId,
        version: row.version,
        authorId: userId,
        status: 'waiting',
        trigger: 'review_request',
        quick: {},
        ai: null,
        aiError: null,
        outcome: 'waiting',
        reason: { code: 'reviewer' },
        decidedBy: null,
        decidedAt: null,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing()
      .returning({ id: moderationCases.id });
    let resolvedCaseId = inserted?.id ?? null;
    if (!resolvedCaseId) {
      const [existing] = await db
        .select({ id: moderationCases.id })
        .from(moderationCases)
        .where(
          and(
            eq(moderationCases.targetType, 'post'),
            eq(moderationCases.targetId, targetId),
            eq(moderationCases.version, row.version),
            eq(moderationCases.trigger, 'review_request'),
          ),
        )
        .limit(1);
      resolvedCaseId = existing?.id ?? null;
    }
    if (!resolvedCaseId) {
      throw new AppError('internal', 500);
    }
    return {
      requested: true,
      caseId: resolvedCaseId,
      reviewRequestedAt: now.toISOString(),
    };
  }

  const [row] = await db
    .select()
    .from(comments)
    .where(eq(comments.id, targetId))
    .limit(1);
  if (!row || row.userId !== userId) {
    throw new AppError('not_found', 404);
  }
  const reason = row.moderationReason as ModerationReason | null;
  const rejectedComment =
    row.status === 'hidden' && Boolean(reason) && reason?.code !== 'reports';
  const limitedComment = row.status === 'published' && Boolean(reason);
  if (!rejectedComment && !limitedComment) {
    throw new AppError('bad_request', 400, {
      detail: 'review_not_allowed',
    });
  }
  const [updated] = await db
    .update(comments)
    .set({ reviewRequestedAt: now, updatedAt: now })
    .where(
      and(
        eq(comments.id, targetId),
        eq(comments.userId, userId),
        isNull(comments.reviewRequestedAt),
      ),
    )
    .returning({ id: comments.id });
  if (!updated) {
    throw new AppError('conflict', 409, {
      detail: 'review_already_requested',
    });
  }
  const caseId = crypto.randomUUID();
  const [inserted] = await db
    .insert(moderationCases)
    .values({
      id: caseId,
      targetType: 'comment',
      targetId,
      version: row.version,
      authorId: userId,
      status: 'waiting',
      trigger: 'review_request',
      quick: {},
      ai: null,
      aiError: null,
      outcome: 'waiting',
      reason: { code: 'reviewer' },
      decidedBy: null,
      decidedAt: null,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing()
    .returning({ id: moderationCases.id });
  let resolvedCaseId = inserted?.id ?? null;
  if (!resolvedCaseId) {
    const [existing] = await db
      .select({ id: moderationCases.id })
      .from(moderationCases)
      .where(
        and(
          eq(moderationCases.targetType, 'comment'),
          eq(moderationCases.targetId, targetId),
          eq(moderationCases.version, row.version),
          eq(moderationCases.trigger, 'review_request'),
        ),
      )
      .limit(1);
    resolvedCaseId = existing?.id ?? null;
  }
  if (!resolvedCaseId) {
    throw new AppError('internal', 500);
  }
  return {
    requested: true,
    caseId: resolvedCaseId,
    reviewRequestedAt: now.toISOString(),
  };
}

export async function listUserNotices(
  userId: string,
  opts: { db?: Db } = {},
): Promise<ModerationNoticeView[]> {
  const db = await resolveModerationDb(opts.db);
  const rows = await db
    .select()
    .from(moderationNotices)
    .where(
      and(
        eq(moderationNotices.userId, userId),
        isNull(moderationNotices.seenAt),
      ),
    )
    .orderBy(desc(moderationNotices.createdAt), desc(moderationNotices.id))
    .limit(50);
  return rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    reason: row.reason,
    until: row.until ? row.until.toISOString() : null,
    target: row.target,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function markNoticeSeen(
  userId: string,
  noticeId: string,
  opts: AuthorServiceOptions = {},
): Promise<{ seen: true; id: string }> {
  const db = await resolveModerationDb(opts.db);
  const now = opts.now ?? new Date();
  const [row] = await db
    .select({ id: moderationNotices.id })
    .from(moderationNotices)
    .where(
      and(
        eq(moderationNotices.id, noticeId),
        eq(moderationNotices.userId, userId),
      ),
    )
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  await db
    .update(moderationNotices)
    .set({ seenAt: now })
    .where(
      and(
        eq(moderationNotices.id, noticeId),
        eq(moderationNotices.userId, userId),
        isNull(moderationNotices.seenAt),
      ),
    );
  return { seen: true, id: noticeId };
}

export async function getReviewRequestedAt(
  db: Db,
  targetType: 'post' | 'comment',
  targetId: string,
): Promise<Date | null> {
  if (targetType === 'post') {
    const [row] = await db
      .select({ at: posts.reviewRequestedAt })
      .from(posts)
      .where(eq(posts.id, targetId))
      .limit(1);
    return row?.at ?? null;
  }
  const [row] = await db
    .select({ at: comments.reviewRequestedAt })
    .from(comments)
    .where(eq(comments.id, targetId))
    .limit(1);
  return row?.at ?? null;
}
