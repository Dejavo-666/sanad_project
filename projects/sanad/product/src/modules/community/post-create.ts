import 'server-only';
import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  categories,
  communityPostMedia,
  posts,
  type LocaleCode,
  type PostKind,
} from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import { deleteUpload } from '@/modules/uploads/service';
import { assertNotSuspended, assertRulesAccepted } from '@/modules/moderation/db';
import { getStorage, type Storage } from '@/server/storage';
import { logEvent } from '@/server/log';
import { rateLimit } from '@/server/rate-limit';
import { resolveCommunityDb } from './feed';
import { runPostSubmittedHooks } from './hooks';
import { requireCommunityProfile } from './profile';
import { buildProjectSnapshot, loadShareSource } from './share-data';
import {
  copyPhotoUpload,
  normalizeChoices,
  recordOf,
  resolveAudience,
  resolveLocale,
  resolveText,
  resolveTitle,
  validateVideoUploads,
  type PostWriteInput,
} from './post-helpers';
import type {
  CommunityPostDetailView,
  ShareChoices,
  ShareOutcome,
  ShareSnapshot,
} from './types';
import type { CreatePostBody } from './schemas';
import {
  MAX_VIDEO_DESCRIPTION_CHARS,
  MIN_VIDEO_DESCRIPTION_CHARS,
  POSTS_PER_DAY,
  POST_RATE_LIMIT_KEY_PREFIX,
  SHARE_OUTCOMES,
} from './types';

export { type PostWriteInput };
export type { CreatePostBody };

export type CommunityServiceOptions = {
  db?: Db;
  storage?: Storage;
  now?: Date;
  locale?: LocaleCode;
};

export async function previewShare(
  userId: string,
  input: { projectId: string; choices?: ShareChoices | null },
  opts: CommunityServiceOptions = {},
): Promise<ShareSnapshot> {
  const db = await resolveCommunityDb(opts.db);
  const loaded = await loadShareSource(userId, input.projectId, { db });
  return buildProjectSnapshot(loaded, input.choices ?? {});
}

export const previewPost = previewShare;

async function cleanupCopies(
  userId: string,
  uploadIds: readonly string[],
  db: Db,
  storage: Storage,
): Promise<void> {
  for (const uploadId of uploadIds) {
    await deleteUpload(userId, uploadId, { db, storage }).catch((cleanupError) => {
      logEvent('error', 'community.share_cleanup_failed', {
        uploadId,
        message:
          cleanupError instanceof Error ? cleanupError.message : String(cleanupError),
      });
    });
  }
}

export async function createPost(
  userId: string,
  rawInput: PostWriteInput,
  opts: CommunityServiceOptions = {},
): Promise<CommunityPostDetailView> {
  const db = await resolveCommunityDb(opts.db);
  const storage = opts.storage ?? getStorage();
  const now = opts.now ?? new Date();
  const input = rawInput;

  const profile = await requireCommunityProfile(userId, { db });
  await assertNotSuspended(db, userId, now);
  assertRulesAccepted(profile);

  const kind = input.kind as PostKind;
  if (!['project', 'video', 'tip', 'progress'].includes(kind)) {
    throw new AppError('bad_request', 400, { detail: 'kind_invalid' });
  }
  const title = resolveTitle(input.title);
  const audience = resolveAudience(input.audience);
  const locale = await resolveLocale(db, userId, opts.locale);
  let categorySlug: string | null = input.categorySlug?.trim() || null;
  if (categorySlug) {
    const [category] = await db
      .select({ slug: categories.slug })
      .from(categories)
      .where(eq(categories.slug, categorySlug))
      .limit(1);
    if (!category) {
      throw new AppError('bad_request', 400, { detail: 'category_invalid' });
    }
  }

  const rate = await rateLimit(
    `${POST_RATE_LIMIT_KEY_PREFIX}${userId}`,
    POSTS_PER_DAY,
    86400,
    { db, now },
  );
  if (!rate.allowed) {
    throw new AppError('rate_limited', 429, {
      detail: 'post_daily_limit',
      retryAfterSeconds: rate.retryAfterSeconds,
    });
  }

  let body = '';
  let snapshot: ShareSnapshot;
  let projectId: string | null = null;
  let parentPostId: string | null = null;
  let videoDescription: string | null = null;
  const pendingMedia: Array<{
    uploadId: string;
    role: 'before' | 'after' | 'video' | 'poster';
    position: number;
  }> = [];
  const copiedUploadIds: string[] = [];

  if (kind === 'project') {
    const selectedProjectId =
      typeof input.projectId === 'string' ? input.projectId.trim() : '';
    if (!selectedProjectId) {
      throw new AppError('bad_request', 400, { detail: 'project_required' });
    }
    const choices = normalizeChoices(input);
    const photoChecked = Boolean(
      input.photoReminderChecked ??
        input.photoCheck ??
        input.photoChecked ??
        (input as Record<string, unknown>).photoReminder,
    );
    if ((choices.beforePhotos || choices.afterPhotos) && !photoChecked) {
      throw new AppError('bad_request', 400, {
        detail: 'photo_reminder_needed',
      });
    }
    const loaded = await loadShareSource(userId, selectedProjectId, { db });
    snapshot = { ...buildProjectSnapshot(loaded, choices), title };
    projectId = loaded.projectId;
    categorySlug = categorySlug ?? loaded.categorySlug ?? null;
    body = typeof snapshot.description === 'string' ? snapshot.description : '';

    const photos: Array<{
      role: 'before' | 'after';
      source: { storageKey: string };
      position: number;
    }> = [];
    if (choices.beforePhotos) {
      loaded.beforePhotos.forEach((photo, position) =>
        photos.push({ role: 'before', source: photo, position }),
      );
    }
    if (choices.afterPhotos) {
      loaded.afterPhotos.forEach((photo, position) =>
        photos.push({ role: 'after', source: photo, position }),
      );
    }
    try {
      for (const photo of photos) {
        const uploadId = await copyPhotoUpload(
          userId,
          photo.source,
          photo.role,
          photo.position,
          { db, storage },
        );
        copiedUploadIds.push(uploadId);
        pendingMedia.push({
          uploadId,
          role: photo.role,
          position: photo.position,
        });
      }
    } catch (error) {
      await cleanupCopies(userId, copiedUploadIds, db, storage);
      throw error;
    }
  } else if (kind === 'progress') {
    const ancestorId =
      typeof input.parentPostId === 'string' ? input.parentPostId.trim() : '';
    if (!ancestorId) {
      throw new AppError('bad_request', 400, { detail: 'parent_required' });
    }
    const [parent] = await db
      .select()
      .from(posts)
      .where(and(eq(posts.id, ancestorId), eq(posts.userId, userId)))
      .limit(1);
    if (!parent) {
      throw new AppError('not_found', 404);
    }
    if (parent.kind !== 'project' || parent.parentPostId !== null) {
      throw new AppError('bad_request', 400, { detail: 'parent_invalid' });
    }
    const updateText = resolveText(
      input.update ??
        input.body ??
        input.text ??
        (typeof input.description === 'string' ? input.description : ''),
    );
    if (!updateText) {
      throw new AppError('bad_request', 400, { detail: 'update_required' });
    }
    const parentShare = recordOf(parent.share);
    const parentOutcome =
      typeof parentShare.outcome === 'string' &&
      (SHARE_OUTCOMES as readonly string[]).includes(parentShare.outcome)
        ? (parentShare.outcome as ShareOutcome)
        : 'running';
    snapshot = { title, outcome: parentOutcome, description: updateText };
    parentPostId = parent.id;
    projectId = parent.projectId;
    categorySlug = categorySlug ?? parent.categorySlug ?? null;
    body = updateText;
  } else if (kind === 'tip') {
    const tipText = resolveText(
      input.tip ??
        input.body ??
        input.text ??
        (typeof input.description === 'string' ? input.description : ''),
    );
    if (!tipText) {
      throw new AppError('bad_request', 400, { detail: 'tip_required' });
    }
    snapshot = { title, outcome: 'running', description: tipText };
    body = tipText;
  } else {
    const description = resolveText(input.videoDescription);
    const descriptionLength = Array.from(description).length;
    if (
      descriptionLength < MIN_VIDEO_DESCRIPTION_CHARS ||
      descriptionLength > MAX_VIDEO_DESCRIPTION_CHARS
    ) {
      throw new AppError('bad_request', 400, {
        detail: 'video_description_needed',
      });
    }
    const videoUploadId = resolveText(
      input.videoUploadId ?? (input as Record<string, unknown>).videoId,
    );
    const posterUploadId = resolveText(
      input.posterUploadId ?? (input as Record<string, unknown>).posterId,
    );
    if (!videoUploadId) {
      throw new AppError('bad_request', 400, { detail: 'video_required' });
    }
    if (!posterUploadId) {
      throw new AppError('bad_request', 400, { detail: 'poster_needed' });
    }
    await validateVideoUploads(db, userId, videoUploadId, posterUploadId, storage);
    snapshot = { title, outcome: 'running' };
    videoDescription = description;
    body = '';
    pendingMedia.push(
      { uploadId: videoUploadId, role: 'video', position: 0 },
      { uploadId: posterUploadId, role: 'poster', position: 0 },
    );
  }

  const id = crypto.randomUUID();
  try {
    await db.transaction(async (tx) => {
      const txDb = tx as unknown as Db;
      const [inserted] = await txDb
        .insert(posts)
        .values({
          id,
          userId,
          projectId,
          parentPostId,
          kind,
          title,
          body,
          categorySlug,
          locale,
          audience,
          media: [],
          share: snapshot as unknown as Record<string, unknown>,
          videoDescription,
          status: 'pending',
          trust: 'community',
          publishedAt: null,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      if (!inserted) throw new AppError('internal', 500);
      if (pendingMedia.length > 0) {
        await txDb
          .insert(communityPostMedia)
          .values(
            pendingMedia.map((media) => ({
              id: crypto.randomUUID(),
              postId: id,
              uploadId: media.uploadId,
              role: media.role,
              position: media.position,
              createdAt: now,
            })),
          )
          .onConflictDoNothing();
      }
    });
  } catch (error) {
    await cleanupCopies(userId, copiedUploadIds, db, storage);
    if (isAppError(error)) throw error;
    throw error;
  }

  const [row] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (row) {
    await runPostSubmittedHooks(row, db);
  }
  const { getPostDetail } = await import('./post-read');
  return getPostDetail(userId, id, { db, role: 'user' });
}
