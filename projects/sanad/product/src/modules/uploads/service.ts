import 'server-only';
import crypto from 'node:crypto';
import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm';
import sharp from 'sharp';
import { getDocumentProxy } from 'unpdf';
import arUploads from '../../../messages/ar/uploads.json' with { type: 'json' };
import enUploads from '../../../messages/en/uploads.json' with { type: 'json' };
import { getDb, type Db } from '@/db/client';
import { isLessonMediaUpload } from '@/modules/academy/media';
import { communityPostUploadAccessRule } from '@/modules/community/upload-access';
import { practicalEvidenceUploadAccessRule } from '@/modules/skills/upload-access';
import {
  communityPostMedia,
  documents,
  lessonContents,
  messages,
  practicalSubmissions,
  projectUploads,
  uploads,
  visuals,
  type LocaleCode,
} from '@/db/schema';
import { getEnv } from '@/lib/env';
import { AppError, isAppError, type ErrorCode } from '@/lib/errors';
import { assertWithinTotal, checkStorageRoom } from '@/modules/plans/service';
import type { AiPart } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { logEvent } from '@/server/log';
import { deleteRateLimitKeys } from '@/server/rate-limit';
import {
  buildUploadStorageKey,
  getStorage,
  type Storage,
} from '@/server/storage';
import { sniffFileTypeOrThrow } from './sniff';
import {
  getUploadThumbUrl,
  getUploadUrl,
  MAX_AI_PART_FILES,
  MAX_AI_PART_TOTAL_BYTES,
  MAX_IMAGE_DIMENSION,
  MAX_INPUT_PIXELS,
  MAX_POSTER_BYTES,
  THUMB_MAX_DIMENSION,
  UPLOAD_LIMITS_BYTES,
  type Upload,
  type UploadIntent,
  type UploadRecord,
} from './types';

export type UploadAccessUser = Pick<SessionUser, 'id' | 'role'>;

export type UploadAccessRule = (
  user: UploadAccessUser,
  upload: Upload,
) => boolean | Promise<boolean>;

export const ownerUploadAccessRule: UploadAccessRule = (user, upload) =>
  upload.userId === user.id;

export const lessonMediaUploadAccessRule: UploadAccessRule = async (user, upload) => {
  if (!user.id) {
    return false;
  }
  try {
    const db = await getDb();
    return await isLessonMediaUpload(db, upload.id);
  } catch {
    return false;
  }
};

// Shared tool illustrations have project_id = null and may be shown to any
// signed-in user. Project pictures always keep project_id set and remain
// private to their owner.
export const sharedToolPictureUploadAccessRule: UploadAccessRule = async (
  user,
  upload,
) => {
  if (!user.id) {
    return false;
  }
  try {
    const db = await getDb();
    const [row] = await db
      .select({ id: visuals.id })
      .from(visuals)
      .where(and(eq(visuals.uploadId, upload.id), isNull(visuals.projectId)))
      .limit(1);
    return Boolean(row);
  } catch {
    return false;
  }
};

export const uploadAccessRules: UploadAccessRule[] = [
  ownerUploadAccessRule,
  lessonMediaUploadAccessRule,
  sharedToolPictureUploadAccessRule,
  practicalEvidenceUploadAccessRule,
  communityPostUploadAccessRule,
];

export async function canReadUpload(
  user: UploadAccessUser,
  upload: Upload,
): Promise<boolean> {
  for (const rule of uploadAccessRules) {
    if (await rule(user, upload)) {
      return true;
    }
  }
  return false;
}

export type UploadServiceOptions = {
  db?: Db;
  storage?: Storage;
  /** Pictures made by the app are counted in storage use but never refused. */
  skipStorageLimit?: boolean;
};

export type CreateUploadInput = {
  userId: string;
  data: Buffer;
  originalName: string;
  intent?: UploadIntent;
  poster?: Buffer | null;
  durationS?: number | null;
};

export type ParsedByteRange =
  | { ok: true; start: number; end: number }
  | { ok: false };

const UPLOAD_ERROR_CATALOGUES = {
  en: enUploads.errors,
  ar: arUploads.errors,
} as const;

export function getUploadRateLimitKey(userId: string): string {
  const secret = getEnv().BETTER_AUTH_SECRET ?? 'sanad-uploads-rate-limit';
  const digest = crypto
    .createHmac('sha256', secret)
    .update(`uploads:create:${userId}`, 'utf8')
    .digest('hex');
  return `uploads:create:${digest}`;
}

export function sanitizeOriginalName(
  rawName: string | undefined,
  fallbackExt: string,
): string {
  const base = (rawName ?? '')
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/^.*[\\/]/, '')
    .trim();

  if (base.length === 0 || base === '.' || base === '..') {
    return `upload.${fallbackExt}`;
  }

  return base.slice(0, 200);
}

function encodeRfc5987(value: string): string {
  return encodeURIComponent(value).replace(
    /['()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

export function buildContentDisposition(
  disposition: 'inline' | 'attachment',
  originalName: string,
): string {
  const cleaned = originalName
    .replace(/[\x00-\x1f\x7f]/g, '')
    .replace(/[\\/]/g, '_')
    .trim();
  const safeUtf8 = cleaned.length > 0 ? cleaned.slice(0, 200) : 'file';
  const asciiFallback = safeUtf8
    .replace(/[^\x20-\x7e]/g, '_')
    .replace(/["\\;]/g, '_')
    .trim();
  const finalAscii = asciiFallback.length > 0 ? asciiFallback : 'file';
  return `${disposition}; filename="${finalAscii}"; filename*=UTF-8''${encodeRfc5987(safeUtf8)}`;
}

export function parseByteRange(
  rangeHeader: string,
  totalSize: number,
): ParsedByteRange {
  if (totalSize <= 0) {
    return { ok: false };
  }

  const trimmed = rangeHeader.trim();
  if (!trimmed.toLowerCase().startsWith('bytes=')) {
    return { ok: false };
  }

  const spec = trimmed.slice('bytes='.length).trim();
  if (spec.length === 0 || spec.includes(',')) {
    return { ok: false };
  }

  const dashIndex = spec.indexOf('-');
  if (dashIndex === -1 || spec.indexOf('-', dashIndex + 1) !== -1) {
    return { ok: false };
  }

  const startStr = spec.slice(0, dashIndex).trim();
  const endStr = spec.slice(dashIndex + 1).trim();

  if (startStr.length === 0 && endStr.length === 0) {
    return { ok: false };
  }

  if (startStr.length === 0) {
    if (!/^\d+$/.test(endStr)) {
      return { ok: false };
    }
    const suffixLength = Number.parseInt(endStr, 10);
    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
      return { ok: false };
    }
    const start = Math.max(0, totalSize - suffixLength);
    return { ok: true, start, end: totalSize - 1 };
  }

  if (!/^\d+$/.test(startStr)) {
    return { ok: false };
  }
  const start = Number.parseInt(startStr, 10);
  if (!Number.isSafeInteger(start) || start < 0 || start >= totalSize) {
    return { ok: false };
  }

  if (endStr.length === 0) {
    return { ok: true, start, end: totalSize - 1 };
  }

  if (!/^\d+$/.test(endStr)) {
    return { ok: false };
  }
  const parsedEnd = Number.parseInt(endStr, 10);
  if (!Number.isSafeInteger(parsedEnd) || parsedEnd < start) {
    return { ok: false };
  }

  return { ok: true, start, end: Math.min(parsedEnd, totalSize - 1) };
}

export function toUploadDto(row: typeof uploads.$inferSelect): Upload {
  const hasThumb = row.thumbKey !== null && row.thumbKey.length > 0;
  return {
    id: row.id,
    userId: row.userId,
    kind: row.kind,
    mime: row.mime,
    size: row.size,
    originalName: row.originalName,
    width: row.width,
    height: row.height,
    durationS: row.durationS,
    pages: row.pages,
    sha256: row.sha256,
    hasThumb,
    url: getUploadUrl(row.id),
    thumbUrl: hasThumb ? getUploadThumbUrl(row.id) : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toUploadRecord(row: typeof uploads.$inferSelect): UploadRecord {
  return {
    ...toUploadDto(row),
    storageKey: row.storageKey,
    thumbKey: row.thumbKey,
  };
}

function isPixelLimitError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  return /pixel limit/i.test(error.message);
}

function isPasswordPdfError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const name =
    'name' in error && typeof (error as { name?: unknown }).name === 'string'
      ? (error as { name: string }).name
      : '';
  const message =
    'message' in error &&
    typeof (error as { message?: unknown }).message === 'string'
      ? (error as { message: string }).message
      : '';
  return name === 'PasswordException' || /password/i.test(message);
}

type ProcessedImageResult = {
  data: Buffer;
  thumb: Buffer;
  mime: 'image/jpeg' | 'image/png';
  ext: 'jpg' | 'png';
  width: number;
  height: number;
};

async function processImageBuffer(
  buffer: Buffer,
  isPngSource: boolean,
): Promise<ProcessedImageResult> {
  try {
    const meta = await sharp(buffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: 'error',
    }).metadata();

    if (
      typeof meta.width === 'number' &&
      typeof meta.height === 'number' &&
      meta.width * meta.height > MAX_INPUT_PIXELS
    ) {
      throw new AppError('too_large', 413, {
        detail: 'image_dimensions_too_large',
        maxPixels: MAX_INPUT_PIXELS,
      });
    }

    const keepAsPng = isPngSource && Boolean(meta.hasAlpha);

    let pipeline = sharp(buffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: 'error',
    })
      .rotate()
      .resize({
        width: MAX_IMAGE_DIMENSION,
        height: MAX_IMAGE_DIMENSION,
        fit: 'inside',
        withoutEnlargement: true,
      });

    if (keepAsPng) {
      pipeline = pipeline.png({ compressionLevel: 9 });
    } else {
      pipeline = pipeline.jpeg({ quality: 85 });
    }

    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });

    const thumb = await sharp(data, {
      limitInputPixels: MAX_INPUT_PIXELS,
    })
      .resize({
        width: THUMB_MAX_DIMENSION,
        height: THUMB_MAX_DIMENSION,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toBuffer();

    return {
      data,
      thumb,
      mime: keepAsPng ? 'image/png' : 'image/jpeg',
      ext: keepAsPng ? 'png' : 'jpg',
      width: info.width,
      height: info.height,
    };
  } catch (error) {
    if (isAppError(error)) {
      throw error;
    }
    if (isPixelLimitError(error)) {
      throw new AppError('too_large', 413, {
        detail: 'image_dimensions_too_large',
        maxPixels: MAX_INPUT_PIXELS,
      });
    }
    throw new AppError('bad_request', 400, { detail: 'image_corrupt' });
  }
}

async function processPosterBuffer(
  buffer: Buffer,
): Promise<{ thumb: Buffer; width: number; height: number }> {
  if (buffer.byteLength > MAX_POSTER_BYTES) {
    throw new AppError('too_large', 413, {
      detail: 'file_too_large',
      kind: 'image',
      maxBytes: MAX_POSTER_BYTES,
    });
  }

  const sniffed = sniffFileTypeOrThrow(buffer);
  if (sniffed.kind !== 'image' || sniffed.format === 'heic') {
    throw new AppError('bad_request', 400, { detail: 'poster_invalid' });
  }

  try {
    const meta = await sharp(buffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: 'error',
    }).metadata();

    if (
      typeof meta.width === 'number' &&
      typeof meta.height === 'number' &&
      meta.width * meta.height > MAX_INPUT_PIXELS
    ) {
      throw new AppError('too_large', 413, {
        detail: 'image_dimensions_too_large',
        maxPixels: MAX_INPUT_PIXELS,
      });
    }

    const { data: thumb, info } = await sharp(buffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: 'error',
    })
      .rotate()
      .resize({
        width: THUMB_MAX_DIMENSION,
        height: THUMB_MAX_DIMENSION,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true });

    return {
      thumb,
      width: info.width,
      height: info.height,
    };
  } catch (error) {
    if (isAppError(error)) {
      throw error;
    }
    if (isPixelLimitError(error)) {
      throw new AppError('too_large', 413, {
        detail: 'image_dimensions_too_large',
        maxPixels: MAX_INPUT_PIXELS,
      });
    }
    throw new AppError('bad_request', 400, { detail: 'poster_invalid' });
  }
}

async function inspectPdfBuffer(buffer: Buffer): Promise<{ pages: number }> {
  const bytesCopy = new Uint8Array(buffer);
  let proxy: Awaited<ReturnType<typeof getDocumentProxy>> | null = null;
  try {
    proxy = await getDocumentProxy(bytesCopy);
    const numPages = proxy.numPages;
    if (!Number.isInteger(numPages) || numPages <= 0) {
      throw new AppError('bad_request', 400, { detail: 'pdf_corrupt' });
    }
    return { pages: numPages };
  } catch (error) {
    if (isAppError(error)) {
      throw error;
    }
    if (isPasswordPdfError(error)) {
      throw new AppError('bad_request', 400, {
        detail: 'pdf_password_protected',
      });
    }
    throw new AppError('bad_request', 400, { detail: 'pdf_corrupt' });
  } finally {
    if (proxy) {
      await proxy.loadingTask.destroy().catch(() => {});
    }
  }
}

function normalizeDuration(value: number | null | undefined): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.min(86_400, Math.round(value));
}

export async function createUpload(
  input: CreateUploadInput,
  opts: UploadServiceOptions = {},
): Promise<Upload> {
  if (!Buffer.isBuffer(input.data) || input.data.byteLength === 0) {
    throw new AppError('bad_request', 400, { detail: 'missing_file' });
  }

  const storage = opts.storage ?? getStorage();
  const db = opts.db ?? (await getDb());
  if (!opts.skipStorageLimit) {
    await checkStorageRoom(db, input.userId, input.data.byteLength, { storage });
  }
  const sniffed = sniffFileTypeOrThrow(input.data, { intent: input.intent });

  if (sniffed.format === 'heic') {
    throw new AppError('unsupported_type', 415, { detail: 'heic' });
  }

  const maxBytes = UPLOAD_LIMITS_BYTES[sniffed.kind];
  if (input.data.byteLength > maxBytes) {
    throw new AppError('too_large', 413, {
      detail: 'file_too_large',
      kind: sniffed.kind,
      maxBytes,
    });
  }

  const uploadId = crypto.randomUUID();
  let finalData = input.data;
  let finalMime = sniffed.mime;
  let finalExt = sniffed.ext;
  let thumbData: Buffer | null = null;
  let width: number | null = null;
  let height: number | null = null;
  let pages: number | null = null;
  let durationS: number | null = null;

  if (sniffed.kind === 'image') {
    const processed = await processImageBuffer(
      input.data,
      sniffed.format === 'png',
    );
    finalData = processed.data;
    thumbData = processed.thumb;
    finalMime = processed.mime;
    finalExt = processed.ext;
    width = processed.width;
    height = processed.height;
  } else if (sniffed.kind === 'document') {
    const pdfInfo = await inspectPdfBuffer(input.data);
    pages = pdfInfo.pages;
  } else if (sniffed.kind === 'video') {
    durationS = normalizeDuration(input.durationS);
    if (input.poster && input.poster.byteLength > 0) {
      const poster = await processPosterBuffer(input.poster);
      thumbData = poster.thumb;
      width = poster.width;
      height = poster.height;
    }
  } else if (sniffed.kind === 'audio') {
    durationS = normalizeDuration(input.durationS);
  }

  const originalName = sanitizeOriginalName(input.originalName, finalExt);
  const storageKey = buildUploadStorageKey(
    input.userId,
    uploadId,
    `file.${finalExt}`,
  );
  const thumbKey = thumbData
    ? buildUploadStorageKey(input.userId, uploadId, 'thumb.webp')
    : null;
  const sha256 = crypto.createHash('sha256').update(finalData).digest('hex');

  const writtenKeys: string[] = [];
  try {
    await storage.put(storageKey, finalData, finalMime);
    writtenKeys.push(storageKey);

    if (thumbData && thumbKey) {
      await storage.put(thumbKey, thumbData, 'image/webp');
      writtenKeys.push(thumbKey);
    }

    const now = new Date();
    const inserted = await db.transaction(async (tx) => {
      const txDb = tx as unknown as Db;
      if (!opts.skipStorageLimit) {
        await assertWithinTotal(txDb, input.userId, 'storage', finalData.byteLength, {
          storage,
        });
      }
      const [row] = await txDb
        .insert(uploads)
        .values({
          id: uploadId,
          userId: input.userId,
          kind: sniffed.kind,
          mime: finalMime,
          size: finalData.byteLength,
          storageKey,
          thumbKey,
          originalName,
          width,
          height,
          durationS,
          pages,
          sha256,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      return row;
    });

    if (!inserted) {
      throw new AppError('internal', 500);
    }

    logEvent('info', 'upload.created', {
      uploadId: inserted.id,
      kind: inserted.kind,
      mime: inserted.mime,
      size: inserted.size,
      hasThumb: inserted.thumbKey !== null,
      pages: inserted.pages,
    });

    return toUploadDto(inserted);
  } catch (error) {
    for (const key of writtenKeys) {
      await storage.delete(key).catch((deleteError) => {
        logEvent('warn', 'upload.cleanup_failed', {
          reason: deleteError instanceof Error ? deleteError.name : 'unknown',
        });
      });
    }
    throw error;
  }
}

export async function saveGeneratedImage(
  userId: string,
  data: Buffer,
  mime: string,
  name: string,
  opts: UploadServiceOptions = {},
): Promise<Upload> {
  void mime;
  const sniffed = sniffFileTypeOrThrow(data);
  if (sniffed.kind !== 'image' || sniffed.format === 'heic') {
    throw new AppError('unsupported_type', 415);
  }
  return createUpload(
    {
      userId,
      data,
      originalName: name,
    },
    { ...opts, skipStorageLimit: true },
  );
}

export async function getUpload(
  userId: string,
  uploadId: string,
  opts: UploadServiceOptions = {},
): Promise<Upload> {
  const db = opts.db ?? (await getDb());
  const [row] = await db
    .select()
    .from(uploads)
    .where(and(eq(uploads.id, uploadId), eq(uploads.userId, userId)))
    .limit(1);

  if (!row) {
    throw new AppError('not_found', 404);
  }

  return toUploadDto(row);
}

export async function getUploadRecordForAccess(
  user: UploadAccessUser,
  uploadId: string,
  opts: UploadServiceOptions = {},
): Promise<UploadRecord> {
  const db = opts.db ?? (await getDb());
  const [row] = await db
    .select()
    .from(uploads)
    .where(eq(uploads.id, uploadId))
    .limit(1);

  if (!row) {
    throw new AppError('not_found', 404);
  }

  const record = toUploadRecord(row);
  const allowed = await canReadUpload(user, record);
  if (!allowed) {
    throw new AppError('not_found', 404);
  }

  return record;
}

export async function listUserUploads(
  userId: string,
  opts: UploadServiceOptions = {},
): Promise<Upload[]> {
  const db = opts.db ?? (await getDb());
  const rows = await db
    .select()
    .from(uploads)
    .where(eq(uploads.userId, userId))
    .orderBy(asc(uploads.createdAt));

  return rows.map(toUploadDto);
}

async function findUploadReferences(
  db: Db,
  uploadId: string,
): Promise<string[]> {
  const usedBy: string[] = [];
  const jsonArrayParam = JSON.stringify([uploadId]);

  const [projRef] = await db
    .select({ id: projectUploads.id })
    .from(projectUploads)
    .where(eq(projectUploads.uploadId, uploadId))
    .limit(1);
  if (projRef) {
    usedBy.push('project');
  }

  const [msgRef] = await db
    .select({ id: messages.id })
    .from(messages)
    .where(sql`${messages.uploadIds} @> ${jsonArrayParam}::jsonb`)
    .limit(1);
  if (msgRef) {
    usedBy.push('message');
  }

  const [visualRef] = await db
    .select({ id: visuals.id })
    .from(visuals)
    .where(eq(visuals.uploadId, uploadId))
    .limit(1);
  if (visualRef) {
    usedBy.push('guide');
  }

  const [docRef] = await db
    .select({ id: documents.id })
    .from(documents)
    .where(eq(documents.uploadId, uploadId))
    .limit(1);
  if (docRef) {
    usedBy.push('document');
  }

  const [submissionRef] = await db
    .select({ id: practicalSubmissions.id })
    .from(practicalSubmissions)
    .where(sql`${practicalSubmissions.uploadIds} @> ${jsonArrayParam}::jsonb`)
    .limit(1);
  if (submissionRef) {
    usedBy.push('submission');
  }

  const [communityRef] = await db
    .select({ id: communityPostMedia.id })
    .from(communityPostMedia)
    .where(eq(communityPostMedia.uploadId, uploadId))
    .limit(1);
  if (communityRef) {
    usedBy.push('community');
  }

  const lessonVideoContainment = JSON.stringify({
    blocks: [{ type: 'video', uploadId }],
  });
  const lessonImageContainment = JSON.stringify({
    blocks: [{ type: 'image', picture: { uploadId } }],
  });
  const lessonStepsContainment = JSON.stringify({
    blocks: [{ type: 'steps', pictures: [{ picture: { uploadId } }] }],
  });
  const lessonOrderContainment = JSON.stringify({
    blocks: [{ type: 'order', pictures: [{ picture: { uploadId } }] }],
  });
  const [lessonRef] = await db
    .select({ id: lessonContents.id })
    .from(lessonContents)
    .where(
      sql`${lessonContents.content} @> ${lessonVideoContainment}::jsonb
        OR ${lessonContents.content} @> ${lessonImageContainment}::jsonb
        OR ${lessonContents.content} @> ${lessonStepsContainment}::jsonb
        OR ${lessonContents.content} @> ${lessonOrderContainment}::jsonb`,
    )
    .limit(1);
  if (lessonRef) {
    usedBy.push('lesson');
  }

  return usedBy;
}

export async function deleteUpload(
  userId: string,
  uploadId: string,
  opts: UploadServiceOptions = {},
): Promise<{ deleted: true; id: string }> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();

  const [row] = await db
    .select()
    .from(uploads)
    .where(and(eq(uploads.id, uploadId), eq(uploads.userId, userId)))
    .limit(1);

  if (!row) {
    throw new AppError('not_found', 404);
  }

  const usedBy = await findUploadReferences(db, uploadId);
  if (usedBy.length > 0) {
    throw new AppError('conflict', 409, {
      detail: 'upload_in_use',
      usedBy,
    });
  }

  await db
    .delete(uploads)
    .where(and(eq(uploads.id, uploadId), eq(uploads.userId, userId)));

  await storage.delete(row.storageKey);
  if (row.thumbKey) {
    await storage.delete(row.thumbKey);
  }

  logEvent('info', 'upload.deleted', {
    uploadId: row.id,
    kind: row.kind,
  });

  return { deleted: true, id: row.id };
}

export async function toAiParts(
  userId: string,
  uploadIds: readonly string[],
  opts: UploadServiceOptions = {},
): Promise<AiPart[]> {
  if (uploadIds.length === 0) {
    return [];
  }

  if (uploadIds.length > MAX_AI_PART_FILES) {
    throw new AppError('too_large', 413, {
      detail: 'too_many_ai_files',
      maxFiles: MAX_AI_PART_FILES,
    });
  }

  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();
  const uniqueIds = Array.from(new Set(uploadIds));

  const rows = await db
    .select()
    .from(uploads)
    .where(and(eq(uploads.userId, userId), inArray(uploads.id, uniqueIds)));

  const rowById = new Map<string, typeof uploads.$inferSelect>(
    rows.map((row) => [row.id, row]),
  );

  let declaredTotalBytes = 0;
  const orderedRows: (typeof uploads.$inferSelect)[] = [];
  for (const id of uploadIds) {
    const row = rowById.get(id);
    if (!row) {
      throw new AppError('not_found', 404);
    }
    declaredTotalBytes += row.size;
    if (declaredTotalBytes > MAX_AI_PART_TOTAL_BYTES) {
      throw new AppError('too_large', 413, {
        detail: 'ai_parts_too_large',
        maxBytes: MAX_AI_PART_TOTAL_BYTES,
      });
    }
    orderedRows.push(row);
  }

  const bufferCache = new Map<string, Buffer>();
  let loadedTotalBytes = 0;
  const parts: AiPart[] = [];

  for (const row of orderedRows) {
    let data = bufferCache.get(row.id);
    if (!data) {
      data = await storage.get(row.storageKey);
      bufferCache.set(row.id, data);
    }
    loadedTotalBytes += data.byteLength;
    if (loadedTotalBytes > MAX_AI_PART_TOTAL_BYTES) {
      throw new AppError('too_large', 413, {
        detail: 'ai_parts_too_large',
        maxBytes: MAX_AI_PART_TOTAL_BYTES,
      });
    }
    parts.push({
      kind: row.kind,
      mime: row.mime,
      data,
    });
  }

  return parts;
}

export async function exportUserUploads(
  userId: string,
  opts: { db?: Db } = {},
): Promise<
  Array<{
    id: string;
    kind: string;
    mime: string;
    size: number;
    originalName: string;
    width: number | null;
    height: number | null;
    durationS: number | null;
    pages: number | null;
    sha256: string;
    createdAt: string;
    updatedAt: string;
  }>
> {
  const db = opts.db ?? (await getDb());
  const rows = await db
    .select()
    .from(uploads)
    .where(eq(uploads.userId, userId))
    .orderBy(asc(uploads.createdAt));

  return rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    mime: row.mime,
    size: row.size,
    originalName: row.originalName,
    width: row.width,
    height: row.height,
    durationS: row.durationS,
    pages: row.pages,
    sha256: row.sha256,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function deleteUserUploadFiles(
  userId: string,
  opts: UploadServiceOptions = {},
): Promise<void> {
  const db = opts.db ?? (await getDb());
  const storage = opts.storage ?? getStorage();

  const rows = await db
    .select({
      storageKey: uploads.storageKey,
      thumbKey: uploads.thumbKey,
    })
    .from(uploads)
    .where(eq(uploads.userId, userId));

  for (const row of rows) {
    await storage.delete(row.storageKey);
    if (row.thumbKey) {
      await storage.delete(row.thumbKey);
    }
  }

  await deleteRateLimitKeys([getUploadRateLimitKey(userId)], db);
}

export function getLocalizedUploadErrorMessage(
  locale: LocaleCode,
  code: ErrorCode,
  details?: unknown,
): string | null {
  void code;
  if (typeof details !== 'object' || details === null || !('detail' in details)) {
    return null;
  }

  const record = details as { detail?: unknown; maxBytes?: unknown };
  const detail = typeof record.detail === 'string' ? record.detail : null;
  if (!detail) {
    return null;
  }

  const messagesForLocale = UPLOAD_ERROR_CATALOGUES[locale];
  switch (detail) {
    case 'heic':
      return messagesForLocale.heic;
    case 'pdf_password_protected':
      return messagesForLocale.pdfPasswordProtected;
    case 'pdf_corrupt':
      return messagesForLocale.pdfCorrupt;
    case 'image_dimensions_too_large':
      return messagesForLocale.imageDimensionsTooLarge;
    case 'image_corrupt':
      return messagesForLocale.imageCorrupt;
    case 'file_too_large': {
      const maxBytes =
        typeof record.maxBytes === 'number' && Number.isFinite(record.maxBytes)
          ? record.maxBytes
          : UPLOAD_LIMITS_BYTES.image;
      const maxMb = String(Math.round(maxBytes / (1024 * 1024)));
      return messagesForLocale.fileTooLarge.replace('{maxMb}', maxMb);
    }
    case 'poster_invalid':
      return messagesForLocale.posterInvalid;
    case 'upload_in_use':
      return messagesForLocale.uploadInUse;
    case 'missing_file':
      return messagesForLocale.missingFile;
    case 'multiple_files_not_allowed':
      return messagesForLocale.multipleFilesNotAllowed;
    default:
      return null;
  }
}
