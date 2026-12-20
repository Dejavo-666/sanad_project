import 'server-only';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { desc, eq } from 'drizzle-orm';
import { type Db } from '@/db/client';
import { courses, lessonContents, lessonPictureFiles, lessons, userProfiles } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { deleteUpload, saveGeneratedImage } from '@/modules/uploads/service';
import { logEvent } from '@/server/log';
import { parsePictureSlot } from '../lesson-editor/types';
import { loadAcademyContent } from './loader';
import {
  briefHash,
  checkPictureFile,
  lessonPictureSlots,
  picturesRoot,
  readPictureManifests,
  type PictureManifestEntry,
} from './pictures';
import { lessonContentSchema } from './types';

export const IMPORT_PICTURES_JOB_TYPE = 'academy.import-pictures';

export type PictureImportFailure = { lesson?: string; file: string; reason: string };

export type ImportLessonPicturesResult = {
  imported: number;
  alreadyImported: number;
  ownerEdited: number;
  stale: number;
  failed: PictureImportFailure[];
};

export type ImportLessonPicturesOptions = {
  actorUserId: string;
  limit?: number;
  onProgress?: (importedSoFar: number, totalReady: number) => void | Promise<void>;
  /** Internal batching support: entries already handled earlier in the same job are skipped. */
  handledKeys?: Set<string>;
};

const FIELD_ORDER = ['automotive', 'plumbing', 'appliances', 'electrical', 'agriculture'];

function fieldRank(field: string): number {
  const index = FIELD_ORDER.indexOf(field);
  return index === -1 ? FIELD_ORDER.length : index;
}

function compareFields(left: string, right: string): number {
  const diff = fieldRank(left) - fieldRank(right);
  return diff !== 0 ? diff : left.localeCompare(right);
}

function compareSlots(left: string, right: string): number {
  const a = parsePictureSlot(left);
  const b = parsePictureSlot(right);
  if (!a || !b) return left.localeCompare(right);
  if (a.blockIndex !== b.blockIndex) return a.blockIndex - b.blockIndex;
  const stepA = a.kind === 'image' ? -1 : (a.step ?? 0);
  const stepB = b.kind === 'image' ? -1 : (b.step ?? 0);
  return stepA - stepB;
}

type ManifestItem = {
  field: string;
  lessonSlug: string;
  filePath: string;
  entry: PictureManifestEntry;
  sha256: string | null;
  shaError: string | null;
};

type LessonDbState = {
  sourceByLocale: Partial<Record<'en' | 'ar', string>>;
  enBriefs: Map<string, string> | null;
};

type ImportContext = {
  items: ManifestItem[];
  manifestFailures: PictureImportFailure[];
  states: Map<string, LessonDbState>;
  importedBySha: Map<string, string>;
};

async function loadLessonOrder(db: Db): Promise<Map<string, number>> {
  const rows = await db
    .select({ slug: lessons.slug })
    .from(lessons)
    .innerJoin(courses, eq(lessons.courseId, courses.id))
    .orderBy(courses.level, courses.sort, courses.slug, lessons.sort, lessons.slug);
  return new Map(rows.map((row, index) => [row.slug, index]));
}

async function loadLessonStates(db: Db): Promise<Map<string, LessonDbState>> {
  const states = new Map<string, LessonDbState>();
  const rows = await db
    .select({
      slug: lessons.slug,
      locale: lessonContents.locale,
      version: lessonContents.version,
      source: lessonContents.source,
      content: lessonContents.content,
    })
    .from(lessons)
    .innerJoin(lessonContents, eq(lessonContents.lessonId, lessons.id))
    .where(eq(lessonContents.status, 'published'))
    .orderBy(desc(lessonContents.version));
  for (const row of rows) {
    const state = states.get(row.slug) ?? { sourceByLocale: {}, enBriefs: null };
    if (!(row.locale in state.sourceByLocale)) {
      state.sourceByLocale[row.locale] = row.source;
      if (row.locale === 'en') {
        const parsed = lessonContentSchema.safeParse(row.content);
        state.enBriefs = parsed.success
          ? new Map(lessonPictureSlots(parsed.data).map((slot) => [slot.slot, slot.brief]))
          : null;
      }
    }
    states.set(row.slug, state);
  }
  return states;
}

async function loadImportContext(db: Db): Promise<ImportContext> {
  const [lessonOrder, states, importedRows] = await Promise.all([
    loadLessonOrder(db),
    loadLessonStates(db),
    db
      .select({ fileSha256: lessonPictureFiles.fileSha256, uploadId: lessonPictureFiles.uploadId })
      .from(lessonPictureFiles),
  ]);
  const importedBySha = new Map(importedRows.map((row) => [row.fileSha256, row.uploadId]));
  const manifestFiles = readPictureManifests(picturesRoot());
  manifestFiles.sort((left, right) => {
    const fieldDiff = compareFields(left.field, right.field);
    if (fieldDiff !== 0) return fieldDiff;
    const leftOrder = lessonOrder.get(left.lessonSlug) ?? Number.MAX_SAFE_INTEGER;
    const rightOrder = lessonOrder.get(right.lessonSlug) ?? Number.MAX_SAFE_INTEGER;
    if (leftOrder !== rightOrder) return leftOrder - rightOrder;
    return left.lessonSlug.localeCompare(right.lessonSlug);
  });
  const items: ManifestItem[] = [];
  const manifestFailures: PictureImportFailure[] = [];
  for (const manifestFile of manifestFiles) {
    if (!manifestFile.manifest) {
      manifestFailures.push({
        file: `${manifestFile.field}/${manifestFile.lessonSlug}/pictures.json`,
        reason: manifestFile.error ?? 'The manifest could not be read.',
      });
      continue;
    }
    const entries = [...manifestFile.manifest.pictures].sort((left, right) =>
      compareSlots(left.slot, right.slot),
    );
    for (const entry of entries) {
      const filePath = path.join(manifestFile.directory, entry.file);
      let sha256: string | null = null;
      let shaError: string | null = null;
      try {
        if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
          shaError = 'The picture file is missing.';
        } else {
          sha256 = crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
        }
      } catch (cause) {
        shaError = `The picture file could not be read (${cause instanceof Error ? cause.message : String(cause)}).`;
      }
      items.push({
        field: manifestFile.field,
        lessonSlug: manifestFile.lessonSlug,
        filePath,
        entry,
        sha256,
        shaError,
      });
    }
  }
  return { items, manifestFailures, states, importedBySha };
}

function isOwnerEdited(state: LessonDbState | undefined): boolean {
  if (!state) return false;
  return (['en', 'ar'] as const).some((locale) => {
    const source = state.sourceByLocale[locale];
    return source !== undefined && source !== 'file';
  });
}

function briefMatches(state: LessonDbState | undefined, slot: string, hash: string): boolean {
  const brief = state?.enBriefs?.get(slot);
  return brief !== undefined && briefHash(brief) === hash;
}

function isReady(item: ManifestItem, context: ImportContext): boolean {
  if (!item.sha256) return false;
  if (context.importedBySha.has(item.sha256)) return false;
  const state = context.states.get(item.lessonSlug);
  if (isOwnerEdited(state)) return false;
  return briefMatches(state, item.entry.slot, item.entry.brief);
}

export async function countReadyPictures(db: Db): Promise<number> {
  const context = await loadImportContext(db);
  return context.items.filter((item) => isReady(item, context)).length;
}

let importLock: Promise<void> = Promise.resolve();

async function runSerialized<T>(task: () => Promise<T>): Promise<T> {
  const previous = importLock;
  let release!: () => void;
  importLock = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await task();
  } finally {
    release();
  }
}

export function importLessonPictures(
  db: Db,
  options: ImportLessonPicturesOptions,
): Promise<ImportLessonPicturesResult> {
  return runSerialized(() => importLessonPicturesInternal(db, options));
}

async function importLessonPicturesInternal(
  db: Db,
  options: ImportLessonPicturesOptions,
): Promise<ImportLessonPicturesResult> {
  const [profile] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, options.actorUserId))
    .limit(1);
  if (profile?.role !== 'admin') throw new AppError('forbidden', 403);
  const context = await loadImportContext(db);
  const limit =
    typeof options.limit === 'number' && Number.isFinite(options.limit)
      ? Math.max(0, Math.trunc(options.limit))
      : Number.POSITIVE_INFINITY;
  const result: ImportLessonPicturesResult = {
    imported: 0,
    alreadyImported: 0,
    ownerEdited: 0,
    stale: 0,
    failed: [...context.manifestFailures],
  };
  const totalReady = context.items.filter((item) => isReady(item, context)).length;
  const handled = options.handledKeys;
  for (const item of context.items) {
    if (result.imported >= limit) break;
    const itemKey = `${item.lessonSlug}:${item.entry.slot}`;
    if (handled?.has(itemKey)) continue;
    const markHandled = () => handled?.add(itemKey);
    if (item.sha256 && context.importedBySha.has(item.sha256)) {
      result.alreadyImported += 1;
      markHandled();
      continue;
    }
    const state = context.states.get(item.lessonSlug);
    if (isOwnerEdited(state)) {
      result.ownerEdited += 1;
      markHandled();
      continue;
    }
    if (!briefMatches(state, item.entry.slot, item.entry.brief)) {
      result.stale += 1;
      markHandled();
      continue;
    }
    let data: Buffer;
    try {
      if (!fs.existsSync(item.filePath) || !fs.statSync(item.filePath).isFile()) {
        result.failed.push({
          lesson: item.lessonSlug,
          file: item.entry.file,
          reason: 'The picture file is missing.',
        });
        markHandled();
        continue;
      }
      data = fs.readFileSync(item.filePath);
    } catch (cause) {
      const reason = `The picture file could not be read (${cause instanceof Error ? cause.message : String(cause)}).`;
      result.failed.push({ lesson: item.lessonSlug, file: item.entry.file, reason });
      logEvent('warn', 'academy.picture_import_failed', {
        lesson: item.lessonSlug,
        file: item.entry.file,
        reason,
      });
      markHandled();
      continue;
    }
    const actualSha256 = crypto.createHash('sha256').update(data).digest('hex');
    if (context.importedBySha.has(actualSha256)) {
      result.alreadyImported += 1;
      markHandled();
      continue;
    }
    try {
      const problems = await checkPictureFile(data);
      if (problems.length > 0) {
        result.failed.push({
          lesson: item.lessonSlug,
          file: item.entry.file,
          reason: problems.join('; '),
        });
        markHandled();
        continue;
      }
      const saved = await saveGeneratedImage(
        options.actorUserId,
        data,
        'image/webp',
        `${item.lessonSlug}-${item.entry.file}`,
        { db },
      );
      const inserted = await db
        .insert(lessonPictureFiles)
        .values({
          fileSha256: actualSha256,
          uploadId: saved.id,
          lessonSlug: item.lessonSlug,
          slot: item.entry.slot,
          briefHash: item.entry.brief,
          importedBy: options.actorUserId,
        })
        .onConflictDoNothing({ target: lessonPictureFiles.fileSha256 })
        .returning({ fileSha256: lessonPictureFiles.fileSha256 });
      if (inserted.length === 0) {
        result.alreadyImported += 1;
        context.importedBySha.set(actualSha256, saved.id);
        markHandled();
        try {
          await deleteUpload(options.actorUserId, saved.id, { db });
        } catch (error) {
          logEvent('warn', 'academy.picture_import_cleanup_failed', {
            file: item.entry.file,
            uploadId: saved.id,
            reason: error instanceof Error ? error.message : String(error),
          });
        }
        continue;
      }
      context.importedBySha.set(actualSha256, saved.id);
      result.imported += 1;
      markHandled();
      if (options.onProgress) await options.onProgress(result.imported, totalReady);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      result.failed.push({ lesson: item.lessonSlug, file: item.entry.file, reason });
      logEvent('warn', 'academy.picture_import_failed', {
        lesson: item.lessonSlug,
        file: item.entry.file,
        reason,
      });
      markHandled();
    }
  }
  await loadAcademyContent(db);
  return result;
}
