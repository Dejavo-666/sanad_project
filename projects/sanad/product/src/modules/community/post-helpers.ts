import 'server-only';
import { and, eq, inArray } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  uploads,
  userProfiles,
  type LocaleCode,
  type PostAudience,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { createUpload } from '@/modules/uploads/service';
import type { CreateUploadInput } from '@/modules/uploads/service';
import type { Storage } from '@/server/storage';
import type { ShareChoices } from './types';
import type { CreatePostBody } from './schemas';
import { validateVideoDuration } from './video-duration';

export type PostWriteInput = CreatePostBody & Record<string, unknown>;

export function recordOf(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function normalizeChoices(input: PostWriteInput): ShareChoices {
  const nested = recordOf(input.choices);
  const raw = Object.keys(nested).length > 0 ? nested : input;
  return {
    description: Boolean(nested.description ?? raw.description === true),
    beforePhotos: Boolean(nested.beforePhotos ?? raw.beforePhotos === true),
    afterPhotos: Boolean(nested.afterPhotos ?? raw.afterPhotos === true),
    steps: Boolean(nested.steps ?? raw.steps === true),
    tools: Boolean(nested.tools ?? raw.tools === true),
    problems: Boolean(nested.problems ?? raw.problems === true),
    notes: Boolean(nested.notes ?? raw.notes === true),
    product: Boolean(nested.product ?? raw.product === true),
    facts: Boolean(nested.facts ?? raw.facts === true),
  };
}

export function resolveAudience(value: unknown): PostAudience {
  if (value === 'everyone' || value === 'followers') return value;
  throw new AppError('bad_request', 400, { detail: 'audience_required' });
}

export function resolveTitle(value: unknown): string {
  const title = typeof value === 'string' ? value.trim() : '';
  if (!title || title.length > 200) {
    throw new AppError('bad_request', 400, { detail: 'title_invalid' });
  }
  return title;
}

export function resolveText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export async function resolveLocale(
  db: Db,
  userId: string,
  explicit?: LocaleCode,
): Promise<LocaleCode> {
  if (explicit === 'ar' || explicit === 'en') return explicit;
  const [row] = await db
    .select({ locale: userProfiles.locale })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return row?.locale === 'ar' ? 'ar' : 'en';
}

export async function copyPhotoUpload(
  userId: string,
  photo: { storageKey: string },
  role: 'before' | 'after',
  position: number,
  opts: { db: Db; storage: Storage },
): Promise<string> {
  const data = await opts.storage.get(photo.storageKey);
  const input: CreateUploadInput = {
    userId,
    data,
    originalName: `community-${role}-${position + 1}`,
  };
  const upload = await createUpload(input, opts);
  return upload.id;
}

export async function validateVideoUploads(
  db: Db,
  userId: string,
  videoUploadId: string,
  posterUploadId: string,
  storage: Storage,
): Promise<void> {
  const rows = await db
    .select()
    .from(uploads)
    .where(
      and(
        eq(uploads.userId, userId),
        inArray(uploads.id, [videoUploadId, posterUploadId]),
      ),
    );
  const video = rows.find((row) => row.id === videoUploadId);
  const poster = rows.find((row) => row.id === posterUploadId);
  if (!video || video.kind !== 'video') {
    throw new AppError('bad_request', 400, { detail: 'video_required' });
  }
  if (video.mime !== 'video/mp4' && video.mime !== 'video/webm') {
    throw new AppError('bad_request', 400, { detail: 'wrong_type' });
  }
  if (!poster || poster.kind !== 'image') {
    throw new AppError('bad_request', 400, { detail: 'poster_needed' });
  }
  const data = await storage.get(video.storageKey);
  const duration = validateVideoDuration(data, video.mime);
  if (!duration.ok) {
    throw new AppError('bad_request', 400, { detail: duration.reason });
  }
}
