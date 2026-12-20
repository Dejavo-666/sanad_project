// Merging imported lesson pictures into lesson content, used by the loader on every content load.
// Shared by the loader and tests; intentionally omits 'server-only'.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pictureSlotForImage, pictureSlotForStep } from '../lesson-editor/types';
import { briefHash, readPictureManifests, type PictureApplyEntry } from './pictures';
import type { LessonContent, Picture } from './types';

function sha256Hex(data: Buffer): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function loadPictureEntriesByLesson(
  root: string,
): Map<string, Array<PictureApplyEntry & { sha256: string | null }>> {
  const map = new Map<string, Array<PictureApplyEntry & { sha256: string | null }>>();
  for (const file of readPictureManifests(root)) {
    if (!file.manifest) continue;
    const entries = file.manifest.pictures.map((entry) => {
      const picturePath = path.join(file.directory, entry.file);
      const exists = fs.existsSync(picturePath) && fs.statSync(picturePath).isFile();
      return { ...entry, sha256: exists ? sha256Hex(fs.readFileSync(picturePath)) : null };
    });
    map.set(file.lessonSlug, entries);
  }
  return map;
}

type ImportedPictures = ReadonlyMap<string, string> | Record<string, string | undefined>;

function lookupImported(imported: ImportedPictures, key: string): string | null {
  const map = imported as ReadonlyMap<string, string>;
  if (typeof map.get === 'function') return map.get(key) ?? null;
  const value = (imported as Record<string, string | undefined>)[key];
  return typeof value === 'string' && value.length > 0 ? value : null;
}

/** Imported pictures are keyed by the file's SHA-256 (`lesson_picture_files.file_sha256`). */
function entryUploadId(entry: PictureApplyEntry, imported: ImportedPictures): string | null {
  const sha = entry.sha256 ?? entry.fileSha256;
  if (typeof sha !== 'string' || sha.length === 0) return null;
  return lookupImported(imported, sha);
}

function hasUploadId(picture: Picture): boolean {
  return typeof picture.uploadId === 'string' && picture.uploadId.trim().length > 0;
}

export function applyLessonPictures(
  enContent: LessonContent,
  content: LessonContent,
  entries: readonly PictureApplyEntry[],
  imported: ImportedPictures,
): { content: LessonContent; applied: number } {
  const next = JSON.parse(JSON.stringify(content)) as LessonContent;
  let applied = 0;
  const fill = (picture: Picture, enBrief: string, slot: string): Picture => {
    if (hasUploadId(picture)) return picture;
    const hash = briefHash(enBrief);
    const entry =
      entries.find((item) => item.slot === slot && item.brief === hash) ??
      entries.find((item) => item.brief === hash);
    if (!entry) return picture;
    const uploadId = entryUploadId(entry, imported);
    if (!uploadId) return picture;
    applied += 1;
    return { ...picture, uploadId, credit: 'ai_illustration' };
  };
  next.blocks.forEach((block, blockIndex) => {
    const enBlock = enContent.blocks[blockIndex];
    if (block.type === 'image') {
      const brief =
        enBlock && enBlock.type === 'image' ? enBlock.picture.brief : block.picture.brief;
      block.picture = fill(block.picture, brief, pictureSlotForImage(blockIndex));
    } else if (block.type === 'steps' || block.type === 'order') {
      for (const stepPicture of block.pictures ?? []) {
        let brief = stepPicture.picture.brief;
        if (enBlock && (enBlock.type === 'steps' || enBlock.type === 'order')) {
          const enPicture = enBlock.pictures?.find((item) => item.step === stepPicture.step);
          if (enPicture) brief = enPicture.picture.brief;
        }
        stepPicture.picture = fill(
          stepPicture.picture,
          brief,
          pictureSlotForStep(blockIndex, stepPicture.step),
        );
      }
    }
  });
  return { content: next, applied };
}
