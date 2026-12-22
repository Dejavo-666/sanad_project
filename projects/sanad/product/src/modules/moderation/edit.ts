import 'server-only';
import { and, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { comments, posts } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { rateLimit } from '@/server/rate-limit';
import { closeOpenCases } from './case-cleanup';
import {
  assertNotSuspended,
  recordOf,
  resolveModerationDb,
} from './db';
import { queueModeration } from './job-support';
import {
  MODERATION_EDIT_DAILY_LIMIT,
  MODERATION_EDIT_RATE_LIMIT_KEY_PREFIX,
  MODERATION_EDIT_WINDOW_SECONDS,
  type EditCommentInput,
  type EditPostInput,
} from './types';
import {
  MAX_COMMENT_CHARS,
  MAX_POST_BODY_CHARS,
  MAX_POST_TITLE_CHARS,
  MAX_VIDEO_DESCRIPTION_CHARS,
  MIN_VIDEO_DESCRIPTION_CHARS,
} from '@/modules/community/types';

export type EditServiceOptions = { db?: Db; now?: Date };

function cleanText(
  value: unknown,
  max: number,
  detail: string,
): string {
  const text = typeof value === 'string' ? value.trim() : '';
  if (text.length === 0 || Array.from(text).length > max) {
    throw new AppError('bad_request', 400, { detail });
  }
  return text;
}

function cleanNullableText(
  value: unknown,
  max: number,
  detail: string,
): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') {
    throw new AppError('bad_request', 400, { detail });
  }
  const text = value.trim();
  if (Array.from(text).length > max) {
    throw new AppError('bad_request', 400, { detail });
  }
  return text.length > 0 ? text : null;
}

async function enforceEditRateLimit(
  db: Db,
  userId: string,
  now: Date,
): Promise<void> {
  const result = await rateLimit(
    `${MODERATION_EDIT_RATE_LIMIT_KEY_PREFIX}${userId}`,
    MODERATION_EDIT_DAILY_LIMIT,
    MODERATION_EDIT_WINDOW_SECONDS,
    { db, now },
  );
  if (!result.allowed) {
    throw new AppError('rate_limited', 429, {
      detail: 'edit_daily_limit',
      retryAfterSeconds: result.retryAfterSeconds,
    });
  }
}

export async function editPost(
  userId: string,
  postId: string,
  input: EditPostInput,
  opts: EditServiceOptions = {},
): Promise<typeof posts.$inferSelect> {
  const db = await resolveModerationDb(opts.db);
  const now = opts.now ?? new Date();

  const [row] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);
  if (!row || row.userId !== userId) {
    throw new AppError('not_found', 404);
  }
  await assertNotSuspended(db, userId, now);
  if (row.status === 'removed') {
    throw new AppError('conflict', 409, { detail: 'edit_not_allowed' });
  }
  if (
    input.title === undefined &&
    input.body === undefined &&
    input.videoDescription === undefined &&
    input.share === undefined
  ) {
    throw new AppError('bad_request', 400, { detail: 'edit_empty' });
  }
  await enforceEditRateLimit(db, userId, now);

  let nextTitle = row.title;
  if (input.title !== undefined) {
    nextTitle = cleanText(input.title, MAX_POST_TITLE_CHARS, 'title_invalid');
  }
  let nextBody = row.body;
  if (input.body !== undefined) {
    const bodyText = typeof input.body === 'string' ? input.body.trim() : '';
    if (Array.from(bodyText).length > MAX_POST_BODY_CHARS) {
      throw new AppError('bad_request', 400, { detail: 'post_too_long' });
    }
    nextBody = bodyText;
  }
  let nextVideoDescription = row.videoDescription;
  if (input.videoDescription !== undefined) {
    const text = cleanNullableText(
      input.videoDescription,
      MAX_VIDEO_DESCRIPTION_CHARS,
      'video_description_invalid',
    );
    if (
      row.kind === 'video' &&
      (text === null ||
        Array.from(text).length < MIN_VIDEO_DESCRIPTION_CHARS)
    ) {
      throw new AppError('bad_request', 400, {
        detail: 'video_description_needed',
      });
    }
    nextVideoDescription = text;
  }

  const snapshot: Record<string, unknown> = { ...recordOf(row.share) };
  if (input.title !== undefined && 'title' in snapshot) {
    snapshot.title = nextTitle;
  }
  if (input.share) {
    const share = input.share;
    if (share.description !== undefined) {
      const description = cleanNullableText(
        share.description,
        MAX_POST_BODY_CHARS,
        'description_invalid',
      );
      if ('description' in snapshot) {
        snapshot.description = description;
        if (row.kind !== 'video') {
          nextBody = description ?? '';
        }
      } else if (description !== null) {
        throw new AppError('bad_request', 400, {
          detail: 'description_invalid',
        });
      }
    }
    if (share.notes !== undefined) {
      const notes = cleanNullableText(
        share.notes,
        MAX_POST_BODY_CHARS,
        'notes_invalid',
      );
      if ('notes' in snapshot) {
        snapshot.notes = notes;
      } else if (notes !== null) {
        throw new AppError('bad_request', 400, { detail: 'notes_invalid' });
      }
    }
    if (share.steps !== undefined) {
      const existing = Array.isArray(snapshot.steps)
        ? snapshot.steps.map((item) => ({ ...recordOf(item) }))
        : [];
      for (const update of share.steps) {
        if (
          !Number.isInteger(update.index) ||
          update.index < 0 ||
          update.index >= existing.length
        ) {
          throw new AppError('bad_request', 400, { detail: 'index_invalid' });
        }
        if (update.note !== undefined) {
          existing[update.index]!.note = cleanNullableText(
            update.note,
            2000,
            'note_invalid',
          );
        }
      }
      if ('steps' in snapshot) {
        snapshot.steps = existing;
      }
    }
    if (share.problems !== undefined) {
      const existing = Array.isArray(snapshot.problems)
        ? snapshot.problems.map((item) => ({ ...recordOf(item) }))
        : [];
      for (const update of share.problems) {
        if (
          !Number.isInteger(update.index) ||
          update.index < 0 ||
          update.index >= existing.length
        ) {
          throw new AppError('bad_request', 400, { detail: 'index_invalid' });
        }
        const target = existing[update.index]!;
        if (update.cause !== undefined) {
          target.cause = cleanNullableText(
            update.cause,
            2000,
            'cause_invalid',
          );
        }
        if (update.solution !== undefined) {
          target.solution = cleanNullableText(
            update.solution,
            2000,
            'solution_invalid',
          );
        }
      }
      if ('problems' in snapshot) {
        snapshot.problems = existing;
      }
    }
  }
  if (
    input.body !== undefined &&
    input.share?.description === undefined &&
    row.kind !== 'video' &&
    'description' in snapshot
  ) {
    snapshot.description = nextBody;
  }
  if (
    (row.kind === 'tip' || row.kind === 'progress') &&
    (input.body !== undefined || input.share?.description !== undefined) &&
    nextBody.trim().length === 0
  ) {
    throw new AppError('bad_request', 400, {
      detail: row.kind === 'tip' ? 'tip_required' : 'update_required',
    });
  }

  const nextVersion = row.version + 1;
  const [updated] = await db
    .update(posts)
    .set({
      title: nextTitle,
      body: nextBody,
      videoDescription: nextVideoDescription,
      share: snapshot,
      version: nextVersion,
      status: 'pending',
      moderationReason: null,
      heldAt: null,
      verifiedAt: null,
      verifiedBy: null,
      verifiedHash: null,
      trust: 'community',
      updatedAt: now,
    })
    .where(
      and(
        eq(posts.id, postId),
        eq(posts.userId, userId),
        eq(posts.version, row.version),
      ),
    )
    .returning();
  if (!updated) {
    throw new AppError('conflict', 409, { detail: 'edit_conflict' });
  }
  await closeOpenCases(db, {
    targetType: 'post',
    targetIds: [postId],
    beforeVersion: nextVersion,
    now,
  });
  await queueModeration(db, {
    targetType: 'post',
    targetId: postId,
    version: nextVersion,
    authorId: userId,
    trigger: 'edited',
    now,
  });
  return updated;
}

export async function editComment(
  userId: string,
  commentId: string,
  input: EditCommentInput,
  opts: EditServiceOptions = {},
): Promise<typeof comments.$inferSelect> {
  const db = await resolveModerationDb(opts.db);
  const now = opts.now ?? new Date();

  const [row] = await db
    .select()
    .from(comments)
    .where(eq(comments.id, commentId))
    .limit(1);
  if (!row || row.userId !== userId) {
    throw new AppError('not_found', 404);
  }
  await assertNotSuspended(db, userId, now);
  if (row.status === 'removed') {
    throw new AppError('conflict', 409, { detail: 'edit_not_allowed' });
  }
  const body = cleanText(input.body, MAX_COMMENT_CHARS, 'comment_invalid');
  await enforceEditRateLimit(db, userId, now);

  const nextVersion = row.version + 1;
  const [updated] = await db
    .update(comments)
    .set({
      body,
      version: nextVersion,
      status: 'pending',
      moderationReason: null,
      updatedAt: now,
    })
    .where(
      and(
        eq(comments.id, commentId),
        eq(comments.userId, userId),
        eq(comments.version, row.version),
      ),
    )
    .returning();
  if (!updated) {
    throw new AppError('conflict', 409, { detail: 'edit_conflict' });
  }
  await closeOpenCases(db, {
    targetType: 'comment',
    targetIds: [commentId],
    beforeVersion: nextVersion,
    now,
  });
  await queueModeration(db, {
    targetType: 'comment',
    targetId: commentId,
    version: nextVersion,
    authorId: userId,
    trigger: 'edited',
    now,
  });
  return updated;
}
