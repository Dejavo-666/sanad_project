import 'server-only';
import type { Db } from '@/db/client';
import type { posts } from '@/db/schema';
import { logEvent } from '@/server/log';

export type PostSubmittedHook = (
  post: typeof posts.$inferSelect,
  context: { db: Db },
) => Promise<void> | void;

export const onPostSubmitted: PostSubmittedHook[] = [];

export async function runPostSubmittedHooks(
  post: typeof posts.$inferSelect,
  db: Db,
): Promise<void> {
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
