// Shared by the loader, API routes, CLI scripts and browser tests; intentionally omits 'server-only'.
// The picture manifest format and its checks. Merging imported pictures into lesson content is in
// picture-merge.ts; the safety level of a slot lives in picture-safety.ts and is re-exported here.
import crypto from 'node:crypto';
import fs, { type Dirent } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { z } from 'zod';
import { resolveProductPath } from '../../db/migrate';
import { pictureSlotForImage, pictureSlotForStep } from '../lesson-editor/types';
import { lessonContentSchema, type Block, type LessonContent, type Picture } from './types';

export { pictureSafety, type PictureSafety, type PictureSafetyLesson } from './picture-safety';

export const PICTURE_WIDTH = 1024;
export const PICTURE_HEIGHT = 768;
export const PICTURE_MAX_BYTES = 220 * 1024;

export type PictureManifestEntry = {
  slot: string;
  file: string;
  brief: string;
  credit: 'ai_illustration';
  made: string;
  maker: string;
};

export type PictureManifest = {
  lesson: string;
  pictures: PictureManifestEntry[];
};

export type PictureManifestFile = {
  field: string;
  lessonSlug: string;
  directory: string;
  manifestPath: string;
  manifest: PictureManifest | null;
  error: string | null;
};

export type PictureRedoEntry = {
  lesson: string;
  slot: string;
  brief: string;
  reason: string;
  rejected: string;
  tries: 1 | 2;
};

export type PictureApplyEntry = PictureManifestEntry & {
  sha256?: string | null;
  fileSha256?: string | null;
};

export type LessonPictureSlot = {
  slot: string;
  brief: string;
  alt: string;
  picture: Picture;
  blockIndex: number;
  blockType: 'image' | 'steps' | 'order';
  step: number | null;
  caption?: string;
  block: Block;
};

const dateStringSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date in YYYY-MM-DD form.')
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, 'Use a real date in YYYY-MM-DD form.');

const pictureManifestEntrySchema = z
  .object({
    slot: z.string().trim().min(1).max(120),
    file: z.string().trim().min(1).max(160),
    brief: z
      .string()
      .trim()
      .regex(/^[0-9a-f]{16}$/, 'Brief must be a 16-character hex hash.'),
    credit: z.literal('ai_illustration'),
    made: dateStringSchema,
    maker: z.string().trim().min(1).max(40),
  })
  .strict();

export const pictureManifestSchema = z
  .object({
    lesson: z.string().trim().min(1).max(120),
    pictures: z.array(pictureManifestEntrySchema),
  })
  .strict();

export const pictureRedoEntrySchema = z
  .object({
    lesson: z.string().trim().min(1).max(120),
    slot: z.string().trim().min(1).max(120),
    brief: z.string().trim().min(1).max(1000),
    reason: z.string().trim().min(1).max(1000),
    rejected: dateStringSchema,
    tries: z.union([z.literal(1), z.literal(2)]),
  })
  .strict();

export const pictureRedoListSchema = z.array(pictureRedoEntrySchema);

export function briefHash(text: string): string {
  const normalized = text.trim().replace(/\s+/g, ' ');
  return crypto.createHash('sha256').update(normalized, 'utf8').digest('hex').slice(0, 16);
}

export function picturesRoot(): string {
  const override = process.env.ACADEMY_PICTURES_DIR?.trim();
  if (override) return path.resolve(override);
  return path.resolve(resolveProductPath('content', 'academy', 'pictures'));
}

export function lessonPictureSlots(content: LessonContent): LessonPictureSlot[] {
  const slots: LessonPictureSlot[] = [];
  content.blocks.forEach((block, blockIndex) => {
    if (block.type === 'image') {
      slots.push({
        slot: pictureSlotForImage(blockIndex),
        brief: block.picture.brief,
        alt: block.picture.alt,
        picture: block.picture,
        blockIndex,
        blockType: 'image',
        step: null,
        caption: block.caption,
        block,
      });
      return;
    }
    if (block.type !== 'steps' && block.type !== 'order') return;
    const stepPictures = [...(block.pictures ?? [])].sort((left, right) => left.step - right.step);
    for (const entry of stepPictures) {
      slots.push({
        slot: pictureSlotForStep(blockIndex, entry.step),
        brief: entry.picture.brief,
        alt: entry.picture.alt,
        picture: entry.picture,
        blockIndex,
        blockType: block.type,
        step: entry.step,
        block,
      });
    }
  });
  return slots;
}

function sortedEntries(dir: string): Dirent[] {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

function zodMessage(error: z.ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join('.') || 'file'}: ${issue.message}`)
    .join('; ');
}

function errorText(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause);
}

export function readPictureManifests(root: string): PictureManifestFile[] {
  const results: PictureManifestFile[] = [];
  if (!fs.existsSync(root)) return results;
  for (const fieldEntry of sortedEntries(root)) {
    if (!fieldEntry.isDirectory()) continue;
    const fieldDir = path.join(root, fieldEntry.name);
    for (const lessonEntry of sortedEntries(fieldDir)) {
      if (!lessonEntry.isDirectory()) continue;
      const directory = path.join(fieldDir, lessonEntry.name);
      const manifestPath = path.join(directory, 'pictures.json');
      if (!fs.existsSync(manifestPath)) continue;
      let manifest: PictureManifest | null = null;
      let error: string | null = null;
      try {
        const raw: unknown = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        const parsed = pictureManifestSchema.safeParse(raw);
        if (parsed.success) manifest = parsed.data;
        else error = zodMessage(parsed.error);
      } catch (cause) {
        error = errorText(cause);
      }
      results.push({
        field: fieldEntry.name,
        lessonSlug: lessonEntry.name,
        directory,
        manifestPath,
        manifest,
        error,
      });
    }
  }
  return results;
}

export function readPictureRedos(root: string): {
  entries: PictureRedoEntry[];
  error: string | null;
} {
  const filePath = path.join(root, 'REDO.json');
  if (!fs.existsSync(filePath)) return { entries: [], error: null };
  try {
    const raw: unknown = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const parsed = pictureRedoListSchema.safeParse(raw);
    if (!parsed.success) {
      return { entries: [], error: `REDO.json: ${zodMessage(parsed.error)}` };
    }
    return { entries: parsed.data, error: null };
  } catch (cause) {
    return { entries: [], error: `REDO.json: invalid JSON (${errorText(cause)})` };
  }
}

export async function checkPictureFile(data: Buffer): Promise<string[]> {
  const problems: string[] = [];
  if (data.byteLength > PICTURE_MAX_BYTES) {
    problems.push(`must be at most 220 KB (found ${Math.ceil(data.byteLength / 1024)} KB)`);
  }
  const hasWebpHeader =
    data.length >= 12 &&
    data.toString('ascii', 0, 4) === 'RIFF' &&
    data.toString('ascii', 8, 12) === 'WEBP';
  if (!hasWebpHeader) problems.push('must be a WebP file');
  try {
    const meta = await sharp(data, { failOn: 'error' }).metadata();
    if (meta.format !== 'webp' && hasWebpHeader) {
      problems.push(`must be a WebP file (found ${meta.format ?? 'unknown'})`);
    }
    if (meta.width !== PICTURE_WIDTH || meta.height !== PICTURE_HEIGHT) {
      problems.push(
        `must be exactly ${PICTURE_WIDTH} x ${PICTURE_HEIGHT} pixels (found ${meta.width ?? 0} x ${meta.height ?? 0})`,
      );
    }
    if (meta.hasAlpha === true) problems.push('must not have an alpha channel');
    if (meta.exif || meta.xmp || meta.icc) {
      problems.push('must not contain EXIF, XMP or ICC metadata');
    }
  } catch (cause) {
    if (hasWebpHeader) problems.push(`could not be read as an image (${errorText(cause)})`);
  }
  return problems;
}

function isDirectory(dirPath: string): boolean {
  return fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();
}

function checkRootEntries(root: string, errors: string[]): void {
  if (!fs.existsSync(root)) return;
  for (const entry of sortedEntries(root)) {
    if (!entry.isDirectory() && entry.name !== 'README.md' && entry.name !== 'REDO.json') {
      errors.push(`${path.join(root, entry.name)} is not allowed in the pictures folder.`);
    }
  }
}

function readSlotBriefs(
  lessonPath: string,
  label: string,
  errors: string[],
): Map<string, string> | null {
  try {
    const content = lessonContentSchema.parse(JSON.parse(fs.readFileSync(lessonPath, 'utf8')));
    return new Map(lessonPictureSlots(content).map((slot) => [slot.slot, slot.brief]));
  } catch (cause) {
    errors.push(`${label}: could not read the English lesson file (${errorText(cause)}).`);
    return null;
  }
}

async function checkManifestFile(
  file: PictureManifestFile,
  lessonsDir: string,
  errors: string[],
): Promise<void> {
  const label = `${file.field}/${file.lessonSlug}/pictures.json`;
  if (!file.manifest) {
    errors.push(`${label}: ${file.error ?? 'Invalid manifest.'}`);
    return;
  }
  const manifest = file.manifest;
  const fieldDir = path.join(lessonsDir, file.field);
  const fieldExists = isDirectory(fieldDir);
  const lessonPath = path.join(fieldDir, `${file.lessonSlug}.en.json`);
  const lessonExists = fieldExists && fs.existsSync(lessonPath);
  if (!fieldExists) {
    errors.push(`${label}: field "${file.field}" does not exist in the lessons folder.`);
  } else if (!lessonExists) {
    errors.push(`${label}: lesson "${file.lessonSlug}" does not exist in field "${file.field}".`);
  }
  if (manifest.lesson !== file.lessonSlug) {
    errors.push(
      `${label}: lesson "${manifest.lesson}" does not match its folder "${file.lessonSlug}".`,
    );
  }
  const slotBriefs = lessonExists ? readSlotBriefs(lessonPath, label, errors) : null;
  const seenSlots = new Set<string>();
  const listedFiles = new Set<string>();
  for (const entry of manifest.pictures) {
    listedFiles.add(entry.file);
    if (seenSlots.has(entry.slot)) errors.push(`${label}: duplicate slot "${entry.slot}".`);
    seenSlots.add(entry.slot);
    const expectedFile = `${entry.slot.replace(/:/g, '-')}.webp`;
    if (entry.file !== expectedFile) {
      errors.push(
        `${label}: picture file "${entry.file}" must be named "${expectedFile}" for slot "${entry.slot}".`,
      );
    }
    if (slotBriefs) {
      const brief = slotBriefs.get(entry.slot);
      if (brief === undefined) {
        errors.push(`${label}: slot "${entry.slot}" does not exist in the lesson's English file.`);
      } else if (briefHash(brief) !== entry.brief) {
        errors.push(
          `Picture ${entry.file} no longer matches its slot: the slot's brief changed or the slot moved. Delete the picture and its entry; the slot gets a new picture later.`,
        );
      }
    }
    const picturePath = path.join(file.directory, entry.file);
    if (!fs.existsSync(picturePath) || !fs.statSync(picturePath).isFile()) {
      errors.push(`Picture ${entry.file} listed in ${label} is missing.`);
    } else {
      const problems = await checkPictureFile(fs.readFileSync(picturePath));
      for (const problem of problems) {
        errors.push(`Picture ${file.field}/${file.lessonSlug}/${entry.file} ${problem}.`);
      }
    }
  }
  for (const child of sortedEntries(file.directory)) {
    const allowed =
      child.name === 'pictures.json' ||
      child.name === 'README.md' ||
      child.name === 'REDO.json' ||
      (child.isFile() && listedFiles.has(child.name));
    if (!allowed) {
      errors.push(`${file.field}/${file.lessonSlug}/${child.name} is not listed in pictures.json.`);
    }
  }
}

function checkUnlistedFolders(root: string, checkedDirs: Set<string>, errors: string[]): void {
  if (!fs.existsSync(root)) return;
  for (const fieldEntry of sortedEntries(root)) {
    if (!fieldEntry.isDirectory()) continue;
    const fieldPath = path.join(root, fieldEntry.name);
    for (const child of sortedEntries(fieldPath)) {
      if (!child.isDirectory()) {
        errors.push(`${fieldEntry.name}/${child.name} is not allowed in the pictures folder.`);
        continue;
      }
      const lessonDir = path.join(fieldPath, child.name);
      if (checkedDirs.has(lessonDir)) continue;
      for (const extra of sortedEntries(lessonDir)) {
        if (extra.name !== 'README.md' && extra.name !== 'REDO.json') {
          errors.push(
            `${fieldEntry.name}/${child.name}/${extra.name} is not listed in pictures.json.`,
          );
        }
      }
    }
  }
}

export async function checkPictureManifests(root: string, lessonsRoot?: string): Promise<string[]> {
  const errors: string[] = [];
  const lessonsDir = lessonsRoot ?? path.join(path.dirname(root), 'lessons');
  const { error: redoError } = readPictureRedos(root);
  if (redoError) errors.push(redoError);
  checkRootEntries(root, errors);
  const checkedDirs = new Set<string>();
  for (const file of readPictureManifests(root)) {
    checkedDirs.add(file.directory);
    await checkManifestFile(file, lessonsDir, errors);
  }
  checkUnlistedFolders(root, checkedDirs, errors);
  return errors;
}
