import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp, { type OverlayOptions } from 'sharp';
import type { LessonLocation } from '../../src/modules/academy/content-check-types';
import {
  lessonPictureSlots,
  pictureManifestSchema,
  pictureSafety,
  picturesRoot,
  readPictureManifests,
  type PictureManifest,
  type PictureSafety,
} from '../../src/modules/academy/pictures';
import {
  readAcademyLessonLocations,
  readEnglishLessonContent,
} from './picture-queue';

const SHEET_WIDTH = 1568;
const MARGIN = 16;
const TILE_WIDTH = 384;
const TILE_HEIGHT = 288;
const CAPTION_HEIGHT = 104;
const ROW_HEIGHT = TILE_HEIGHT + CAPTION_HEIGHT;
const ROWS = 3;
const PER_SHEET = 12;
const SHEET_HEIGHT = MARGIN * 2 + ROWS * ROW_HEIGHT;

type ManifestSource = {
  field: string;
  lessonSlug: string;
  directory: string;
  manifest: PictureManifest;
};

type SheetPicture = {
  field: string;
  lesson: string;
  slot: string;
  file: string;
  filePath: string;
  brief: string;
  safety: PictureSafety;
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text: string, maxChars: number, maxLines: number): string[] {
  const normalized = text.trim().replace(/\s+/g, ' ');
  const words = normalized.split(' ').filter(Boolean);
  const lines: string[] = [];
  let current = '';
  let consumed = 0;
  for (let index = 0; index < words.length; index += 1) {
    const word = words[index]!;
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      consumed += 1;
      continue;
    }
    if (current) {
      lines.push(current);
      current = '';
      if (lines.length >= maxLines) break;
    }
    if (word.length > maxChars) {
      let rest = word;
      while (rest.length > maxChars && lines.length < maxLines) {
        lines.push(rest.slice(0, maxChars));
        rest = rest.slice(maxChars);
      }
      current = rest;
      if (lines.length >= maxLines) break;
    } else {
      current = word;
    }
    consumed += 1;
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length > maxLines) lines.length = maxLines;
  const truncated = consumed < words.length || lines.join(' ').length < normalized.length;
  if (truncated && lines.length > 0) {
    const lastIndex = lines.length - 1;
    const last = lines[lastIndex] ?? '';
    lines[lastIndex] = `${last.slice(0, Math.max(0, maxChars - 1))}…`;
  }
  return lines;
}

function captionSvg(pictures: SheetPicture[]): string {
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SHEET_WIDTH}" height="${SHEET_HEIGHT}" viewBox="0 0 ${SHEET_WIDTH} ${SHEET_HEIGHT}">`,
  ];
  pictures.forEach((picture, index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const x = MARGIN + col * TILE_WIDTH;
    const imageY = MARGIN + row * ROW_HEIGHT;
    const captionY = imageY + TILE_HEIGHT;
    parts.push(
      `<rect x="${x}" y="${captionY}" width="${TILE_WIDTH}" height="${CAPTION_HEIGHT}" fill="#FFFFFF" stroke="#D5DEE2" stroke-width="1"/>`,
    );
    const lines = wrapText(picture.brief, 52, 3);
    parts.push(
      `<text x="${x + 12}" y="${captionY + 18}" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="600" fill="#0B5563">${escapeXml(picture.lesson)}</text>`,
      `<text x="${x + 12}" y="${captionY + 34}" font-family="IBM Plex Mono, monospace" font-size="10" fill="#52616B">${escapeXml(picture.slot)} · ${escapeXml(picture.file)}</text>`,
    );
    lines.forEach((line, lineIndex) => {
      parts.push(
        `<text x="${x + 12}" y="${captionY + 53 + lineIndex * 15}" font-family="Arial, Helvetica, sans-serif" font-size="11" fill="#14212B">${escapeXml(line)}</text>`,
      );
    });
  });
  parts.push('</svg>');
  return parts.join('');
}

function loadManifestSources(
  files: string[] | null,
  all: boolean,
): ManifestSource[] {
  if (all) {
    const sources: ManifestSource[] = [];
    for (const file of readPictureManifests(picturesRoot())) {
      if (!file.manifest) {
        throw new Error(
          `Could not read ${file.manifestPath}: ${file.error ?? 'Invalid manifest.'}`,
        );
      }
      sources.push({
        field: file.field,
        lessonSlug: file.lessonSlug,
        directory: file.directory,
        manifest: file.manifest,
      });
    }
    return sources;
  }
  const sources: ManifestSource[] = [];
  for (const rawPath of files ?? []) {
    const filePath = path.resolve(rawPath);
    const parsed = pictureManifestSchema.parse(
      JSON.parse(fs.readFileSync(filePath, 'utf8')),
    );
    const directory = path.dirname(filePath);
    const folderLesson = path.basename(directory);
    const field = path.basename(path.dirname(directory));
    sources.push({
      field,
      lessonSlug: parsed.lesson || folderLesson,
      directory,
      manifest: parsed,
    });
  }
  return sources;
}

function buildSheetPictures(
  sources: ManifestSource[],
  locations: Map<string, LessonLocation>,
  lessonsRoot: string,
): SheetPicture[] {
  const pictures: SheetPicture[] = [];
  for (const source of sources) {
    const location = locations.get(source.lessonSlug);
    const field = location?.field ?? source.field;
    let content = null;
    try {
      content = readEnglishLessonContent(lessonsRoot, field, source.lessonSlug);
    } catch (error) {
      process.stderr.write(
        `Could not read lesson ${source.lessonSlug}: ${error instanceof Error ? error.message : String(error)}\n`,
      );
    }
    const slotInfo = new Map(
      (content ? lessonPictureSlots(content) : []).map((slot) => [slot.slot, slot]),
    );
    for (const entry of source.manifest.pictures) {
      const info = slotInfo.get(entry.slot);
      pictures.push({
        field,
        lesson: source.lessonSlug,
        slot: entry.slot,
        file: entry.file,
        filePath: path.join(source.directory, entry.file),
        brief: info?.brief.trim() ?? '(English brief not found)',
        safety: pictureSafety(
          {
            field,
            moduleTitle: location?.moduleTitle ?? null,
            content,
          },
          entry.slot,
        ),
      });
    }
  }
  return pictures;
}

async function writeSheets(
  outDir: string,
  pictures: SheetPicture[],
): Promise<{ indexLines: string[]; safetyLines: string[]; sheetCount: number }> {
  fs.mkdirSync(outDir, { recursive: true });
  const indexLines = ['# Lesson picture contact sheets', ''];
  const safetyLines = ['# Pictures to review at full size', ''];
  const chunks: SheetPicture[][] = [];
  for (let start = 0; start < pictures.length; start += PER_SHEET) {
    chunks.push(pictures.slice(start, start + PER_SHEET));
  }
  for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex += 1) {
    const chunk = chunks[chunkIndex]!;
    const sheetName = `sheet-${String(chunkIndex + 1).padStart(2, '0')}.webp`;
    const composites: OverlayOptions[] = [];
    for (let tile = 0; tile < chunk.length; tile += 1) {
      const picture = chunk[tile]!;
      const col = tile % 4;
      const row = Math.floor(tile / 4);
      const resized = await sharp(picture.filePath)
        .resize(TILE_WIDTH, TILE_HEIGHT, { fit: 'cover' })
        .png()
        .toBuffer();
      composites.push({
        input: resized,
        left: MARGIN + col * TILE_WIDTH,
        top: MARGIN + row * ROW_HEIGHT,
      });
    }
    composites.push({
      input: Buffer.from(captionSvg(chunk), 'utf8'),
      left: 0,
      top: 0,
    });
    await sharp({
      create: {
        width: SHEET_WIDTH,
        height: SHEET_HEIGHT,
        channels: 3,
        background: { r: 244, g: 247, b: 248 },
      },
    })
      .composite(composites)
      .webp({ quality: 82 })
      .toFile(path.join(outDir, sheetName));
    indexLines.push(`## ${sheetName}`, '');
    for (const picture of chunk) {
      indexLines.push(
        `- ${picture.field} / ${picture.lesson} — ${picture.slot} (${picture.file})`,
        `  Brief: ${picture.brief}`,
      );
      if (picture.safety !== 'normal') {
        safetyLines.push(
          `- [${picture.safety}] ${picture.field} / ${picture.lesson} — ${picture.slot} (${picture.file}, in ${sheetName})`,
          `  Brief: ${picture.brief}`,
        );
      }
    }
    indexLines.push('');
  }
  if (chunks.length === 0) indexLines.push('No pictures were found.', '');
  if (safetyLines.length === 2) safetyLines.push('No pictures need a full-size safety review.', '');
  fs.writeFileSync(path.join(outDir, 'index.md'), `${indexLines.join('\n')}\n`, 'utf8');
  fs.writeFileSync(path.join(outDir, 'safety.md'), `${safetyLines.join('\n')}\n`, 'utf8');
  return { indexLines, safetyLines, sheetCount: chunks.length };
}

export type SheetArgs = { out: string; files: string[] | null; all: boolean };

export function parseSheetArgs(argv: readonly string[]): SheetArgs {
  const usage =
    'Usage: npx tsx scripts/academy/picture-sheets.ts --out <folder> [--files <pictures.json ...> | --all]';
  let out: string | null = null;
  let all = false;
  const files: string[] = [];
  let sawFiles = false;
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index] ?? '';
    if (!argument.startsWith('--')) throw new Error(`Unexpected argument "${argument}". ${usage}`);
    const equal = argument.indexOf('=');
    const name = equal >= 0 ? argument.slice(0, equal) : argument;
    const inline = equal >= 0 ? argument.slice(equal + 1) : null;
    const takeValue = (): string => {
      if (inline !== null) return inline;
      const next = argv[index + 1];
      if (next === undefined) throw new Error(`Option ${name} needs a value. ${usage}`);
      index += 1;
      return next;
    };
    if (name === '--out') {
      out = takeValue().trim();
    } else if (name === '--all') {
      all = true;
    } else if (name === '--files') {
      sawFiles = true;
      if (inline !== null) {
        for (const part of inline.split(',')) if (part.trim()) files.push(part.trim());
        continue;
      }
      let found = 0;
      while (index + 1 < argv.length && !(argv[index + 1] ?? '').startsWith('--')) {
        const value = (argv[index + 1] ?? '').trim();
        index += 1;
        if (!value) continue;
        found += 1;
        for (const part of value.split(',')) if (part.trim()) files.push(part.trim());
      }
      if (found === 0) throw new Error(`Option --files needs at least one path. ${usage}`);
    } else if (name === '--help' || name === '-h') {
      throw new Error(usage);
    } else {
      throw new Error(`Unknown option "${name}". ${usage}`);
    }
  }
  if (!out) throw new Error(`--out is required. ${usage}`);
  if (all && sawFiles) throw new Error(`Use either --files or --all, not both. ${usage}`);
  if (!all && files.length === 0) throw new Error(`Use --files or --all. ${usage}`);
  return { out, files: sawFiles ? files : null, all };
}

export async function runPictureSheets(options: {
  out: string;
  files: string[] | null;
  all: boolean;
  academyRoot?: string;
}): Promise<{ sheetCount: number }> {
  const academyRoot = options.academyRoot ?? path.join(process.cwd(), 'content', 'academy');
  const lessonsRoot = path.join(academyRoot, 'lessons');
  const locations = new Map(
    readAcademyLessonLocations(academyRoot).map((location) => [
      location.outline.slug,
      location,
    ]),
  );
  const sources = loadManifestSources(options.files, options.all);
  const pictures = buildSheetPictures(sources, locations, lessonsRoot);
  const written = await writeSheets(path.resolve(options.out), pictures);
  return { sheetCount: written.sheetCount };
}

function isDirectExecution(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  const entryPath = path.resolve(entry);
  const selfPath = path.resolve(fileURLToPath(import.meta.url));
  return process.platform === 'win32'
    ? entryPath.toLowerCase() === selfPath.toLowerCase()
    : entryPath === selfPath;
}

if (isDirectExecution()) {
  runPictureSheets(parseSheetArgs(process.argv.slice(2)))
    .then((result) => {
      process.stdout.write(`Wrote ${result.sheetCount} picture sheet(s).\n`);
    })
    .catch((error: unknown) => {
      process.stderr.write(
        `Picture sheets failed: ${error instanceof Error ? error.message : String(error)}\n`,
      );
      process.exitCode = 1;
    });
}
