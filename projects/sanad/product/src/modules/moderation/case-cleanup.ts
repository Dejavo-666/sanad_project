import 'server-only';
import { and, eq, inArray, lt, ne } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { moderationCases, type ModerationCaseTargetType } from '@/db/schema';

/**
 * Closes the open cases of content that no longer exists in that form: an
 * older version after an edit, or a deleted post or comment. Without this the
 * reviewers' queue keeps an item nobody can decide on.
 */
export async function closeOpenCases(
  db: Db,
  args: {
    targetType: ModerationCaseTargetType;
    targetIds: readonly string[];
    beforeVersion?: number;
    now?: Date;
  },
): Promise<void> {
  if (args.targetIds.length === 0) return;
  const now = args.now ?? new Date();
  await db
    .update(moderationCases)
    .set({ status: 'done', decidedAt: now, updatedAt: now })
    .where(
      and(
        eq(moderationCases.targetType, args.targetType),
        inArray(moderationCases.targetId, [...args.targetIds]),
        ne(moderationCases.status, 'done'),
        args.beforeVersion === undefined
          ? undefined
          : lt(moderationCases.version, args.beforeVersion),
      ),
    );
}
