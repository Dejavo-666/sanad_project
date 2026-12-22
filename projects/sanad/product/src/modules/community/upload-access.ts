import 'server-only';
import { and, eq } from 'drizzle-orm';
import { communityPostMedia, posts } from '@/db/schema';
import type { UploadAccessRule } from '@/modules/uploads/service';
import { logEvent } from '@/server/log';
import { resolveCommunityDb, visiblePostsWhere } from './feed';

export const communityPostUploadAccessRule: UploadAccessRule = async (
  user,
  upload,
) => {
  if (!user.id) return false;
  try {
    const db = await resolveCommunityDb();
    if (user.role === 'reviewer' || user.role === 'admin') {
      const [row] = await db
        .select({ id: communityPostMedia.id })
        .from(communityPostMedia)
        .where(eq(communityPostMedia.uploadId, upload.id))
        .limit(1);
      return Boolean(row);
    }
    const [row] = await db
      .select({ id: communityPostMedia.id })
      .from(communityPostMedia)
      .innerJoin(posts, eq(communityPostMedia.postId, posts.id))
      .where(
        and(
          eq(communityPostMedia.uploadId, upload.id),
          visiblePostsWhere(user.id),
        ),
      )
      .limit(1);
    return Boolean(row);
  } catch (error) {
    logEvent('error', 'community.upload_access_check_failed', {
      uploadId: upload.id,
      message: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
};
