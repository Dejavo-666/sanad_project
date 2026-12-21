import 'server-only';
import type { Db } from '@/db/client';
import type { comments, posts } from '@/db/schema';
import { logEvent } from '@/server/log';

export type PostSubmittedHook = (
  post: typeof posts.$inferSelect,
  context: { db: Db },
) => Promise<void> | void;

export type CommentSubmittedHook = (
  comment: typeof comments.$inferSelect,
  context: { db: Db },
) => Promise<void> | void;

export const onPostSubmitted: PostSubmittedHook[] = [];
export const onCommentSubmitted: CommentSubmittedHook[] = [];

async function loadModerationRegistration(): Promise<void> {
  try {
    await import('@/modules/moderation/register');
  } catch (error) {
    logEvent('error', 'community.moderation_register_failed', {
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

export async function runPostSubmittedHooks(
  post: typeof posts.$inferSelect,
  db: Db,
): Promise<void> {
  await loadModerationRegistration();
  for (const hook of onPostSubmitted) {
    try {
      await hook(post, { db });
    } catch (error) {
      logEvent('error', 'community.post_submitted_hook_failed', {
        postId: post.id,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

export async function runCommentSubmittedHooks(
  comment: typeof comments.$inferSelect,
  db: Db,
): Promise<void> {
  await loadModerationRegistration();
  for (const hook of onCommentSubmitted) {
    try {
      await hook(comment, { db });
    } catch (error) {
      logEvent('error', 'community.comment_submitted_hook_failed', {
        commentId: comment.id,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
}
