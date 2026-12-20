import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  categoryLessons,
} from '../../src/modules/academy/content-check-utils';
import type { LessonLocation } from '../../src/modules/academy/content-check-types';
import {
  briefHash,
  lessonPictureSlots,
  pictureSafety,
  picturesRoot,
  readPictureManifests,
  readPictureRedos,
  type LessonPictureSlot,
  type PictureSafety,
} from '../../src/modules/academy/pictures';
import {
  coursesFileSchema,
  lessonContentSchema,
  type CoursesFile,
  type LessonContent,
} from '../../src/modules/academy/types';
import { PRACTICAL_FIELDS } from '../../src/modules/academy/types-practicals';

export type PictureQueueEntry = {
  field: string;
  lesson: string;
  level: number;
  slot: string;
  file: string;
  brief: string;
  briefHash: string;
  alt: string;
  safety: PictureSafety;
  context: string;
  redo?: { reason: string; tries: 1 | 2 };
};

export type PictureQueueOutput = {
  made: number;
  slots: number;
  queue: PictureQueueEntry[];
};

export type PictureQueueOptions = {
  academyRoot: string;
  picturesRoot: string;
  limit: number;
};

export function readEffectiveCourses(academyRoot: string): CoursesFile {
  const base = coursesFileSchema.parse(
    JSON.parse(fs.readFileSync(path.join(academyRoot, 'courses.json'), 'utf8')),
  );
  const categories = new Map(base.categories.map((category) => [category.slug, category]));
  const syllabusDir = path.join(academyRoot, 'syllabus');
  if (fs.existsSync(syllabusDir)) {
    const files = fs
      .readdirSync(syllabusDir)
      .filter((name) => name.endsWith('.json'))
      .sort();
    for (const name of files) {
      const parsed = coursesFileSchema.parse(
        JSON.parse(fs.readFileSync(path.join(syllabusDir, name), 'utf8')),
      );
      for (const category of parsed.categories) categories.set(category.slug, category);
    }
  }
  return { version: base.version, categories: [...categories.values()] };
}

export function readAcademyLessonLocations(academyRoot: string): LessonLocation[] {
  return readEffectiveCourses(academyRoot).categories.flatMap((category) =>
    categoryLessons(category),
  );
}

export function readEnglishLessonContent(
  lessonsRoot: string,
  field: string,
  slug: string,
): LessonContent | null {
  const filePath = path.join(lessonsRoot, field, `${slug}.en.json`);
  if (!fs.existsSync(filePath)) return null;
  return lessonContentSchema.parse(JSON.parse(fs.readFileSync(filePath, 'utf8')));
}

function fieldRank(field: string): number {
  const index = (PRACTICAL_FIELDS as readonly string[]).indexOf(field);
  return index === -1 ? PRACTICAL_FIELDS.length : index;
}

function compareFields(left: string, right: string): number {
  const diff = fieldRank(left) - fieldRank(right);
  return diff !== 0 ? diff : left.localeCompare(right);
}

function slotContext(slot: LessonPictureSlot): string {
  const block = slot.block;
  let text = '';
  if (block.type === 'image') {
    const heading = block.heading.trim();
    const caption = block.caption.trim();
    text = caption ? `${heading} — ${caption}` : heading;
  } else if ((block.type === 'steps' || block.type === 'order') && slot.step !== null) {
    text = (block.items[slot.step] ?? block.heading).trim();
  }
  return Array.from(text).slice(0, 300).join('').trimEnd();
}

type QueueLesson = {
  location: LessonLocation;
  content: LessonContent;
  order: number;
};

function makeEntry(
  lesson: QueueLesson,
  slot: LessonPictureSlot,
  redo?: { reason: string; tries: 1 | 2 },
): PictureQueueEntry {
  const brief = slot.brief.trim();
  const entry: PictureQueueEntry = {
    field: lesson.location.field,
    lesson: lesson.location.outline.slug,
    level: lesson.location.level,
    slot: slot.slot,
    file: `${slot.slot.replace(/:/g, '-')}.webp`,
    brief,
    briefHash: briefHash(slot.brief),
    alt: slot.alt.trim(),
    safety: pictureSafety(
      {
        field: lesson.location.field,
        moduleTitle: lesson.location.moduleTitle,
        content: lesson.content,
      },
      slot.slot,
    ),
    context: slotContext(slot),
  };
  if (redo) entry.redo = redo;
  return entry;
}

export function buildPictureQueue(options: PictureQueueOptions): PictureQueueOutput {
  const { academyRoot, picturesRoot: root, limit } = options;
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error('--limit must be a positive whole number.');
  }
  const academyRootDir = path.resolve(academyRoot);
  const picturesDir = path.resolve(root);
  const lessonsRoot = path.join(academyRootDir, 'lessons');
  const locations = readAcademyLessonLocations(academyRootDir);
  const lessonBySlug = new Map<string, QueueLesson>();
  for (let index = 0; index < locations.length; index += 1) {
    const location = locations[index]!;
    const content = readEnglishLessonContent(lessonsRoot, location.field, location.outline.slug);
    if (!content) continue;
    lessonBySlug.set(location.outline.slug, { location, content, order: index });
  }
  const slotByLesson = new Map<string, Map<string, LessonPictureSlot>>();
  let slotCount = 0;
  for (const [slug, lesson] of lessonBySlug) {
    const slots = lessonPictureSlots(lesson.content);
    slotCount += slots.length;
    slotByLesson.set(slug, new Map(slots.map((slot) => [slot.slot, slot])));
  }
  const manifests = readPictureManifests(picturesDir);
  const manifestSlotsByLesson = new Map<string, Set<string>>();
  let made = 0;
  for (const manifest of manifests) {
    if (!manifest.manifest) continue;
    made += manifest.manifest.pictures.length;
    const slots = manifestSlotsByLesson.get(manifest.lessonSlug) ?? new Set<string>();
    for (const entry of manifest.manifest.pictures) slots.add(entry.slot);
    manifestSlotsByLesson.set(manifest.lessonSlug, slots);
  }
  const redoRead = readPictureRedos(picturesDir);
  if (redoRead.error) throw new Error(redoRead.error);
  const queue: PictureQueueEntry[] = [];
  const queuedKeys = new Set<string>();
  const suppressedKeys = new Set<string>();
  for (const redo of redoRead.entries) {
    const key = `${redo.lesson}:${redo.slot}`;
    if (redo.tries === 2) {
      suppressedKeys.add(key);
      continue;
    }
    const lesson = lessonBySlug.get(redo.lesson);
    const slot = slotByLesson.get(redo.lesson)?.get(redo.slot);
    if (!lesson || !slot) continue;
    const currentHash = briefHash(slot.brief);
    const matches =
      redo.brief.trim() === currentHash || briefHash(redo.brief) === currentHash;
    if (!matches) continue;
    if (queuedKeys.has(key)) continue;
    if (queue.length >= limit) continue;
    queuedKeys.add(key);
    queue.push(makeEntry(lesson, slot, { reason: redo.reason, tries: 1 }));
  }
  const fieldGroups = new Map<string, QueueLesson[]>();
  for (const lesson of lessonBySlug.values()) {
    const list = fieldGroups.get(lesson.location.field) ?? [];
    list.push(lesson);
    fieldGroups.set(lesson.location.field, list);
  }
  const orderedFields = [...fieldGroups.keys()].sort(compareFields);
  let stopped = false;
  for (const field of orderedFields) {
    const fieldLessons = [...(fieldGroups.get(field) ?? [])].sort(
      (left, right) => left.location.level - right.location.level || left.order - right.order,
    );
    for (const lesson of fieldLessons) {
      const slug = lesson.location.outline.slug;
      const manifestSlots = manifestSlotsByLesson.get(slug) ?? new Set<string>();
      const batch: PictureQueueEntry[] = [];
      for (const slot of lessonPictureSlots(lesson.content)) {
        const key = `${slug}:${slot.slot}`;
        if (suppressedKeys.has(key) || queuedKeys.has(key) || manifestSlots.has(slot.slot)) {
          continue;
        }
        batch.push(makeEntry(lesson, slot));
      }
      if (batch.length === 0) continue;
      if (queue.length === 0) {
        queue.push(...batch);
        if (batch.length >= limit) {
          stopped = true;
          break;
        }
      } else if (queue.length + batch.length > limit) {
        stopped = true;
        break;
      } else {
        queue.push(...batch);
        if (queue.length >= limit) {
          stopped = true;
          break;
        }
      }
    }
    if (stopped) break;
  }
  return { made, slots: slotCount, queue };
}

export type QueueArgs = { limit: number; out: string | null };

export function parseQueueArgs(argv: readonly string[]): QueueArgs {
  let limit: number | null = null;
  let out: string | null = null;
  const usage = 'Usage: npx tsx scripts/academy/picture-queue.ts --limit <n> [--out <file>]';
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
    if (name === '--limit') {
      const raw = takeValue().trim();
      const value = Number(raw);
      if (!Number.isInteger(value) || value < 1) {
        throw new Error(`Invalid --limit value "${raw}". Use a positive whole number.`);
      }
      limit = value;
    } else if (name === '--out') {
      const value = takeValue().trim();
      if (!value) throw new Error('Option --out needs a file path.');
      out = value;
    } else if (name === '--help' || name === '-h') {
      throw new Error(usage);
    } else {
      throw new Error(`Unknown option "${name}". ${usage}`);
    }
  }
  if (limit === null) throw new Error(`--limit is required. ${usage}`);
  return { limit, out };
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

export function main(argv: readonly string[] = process.argv.slice(2)): PictureQueueOutput {
  const args = parseQueueArgs(argv);
  const output = buildPictureQueue({
    academyRoot: path.join(process.cwd(), 'content', 'academy'),
    picturesRoot: picturesRoot(),
    limit: args.limit,
  });
  const text = `${JSON.stringify(output, null, 2)}\n`;
  if (args.out) {
    const outPath = path.resolve(args.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, text, 'utf8');
  } else {
    process.stdout.write(text);
  }
  return output;
}

if (isDirectExecution()) {
  try {
    main();
  } catch (error) {
    process.stderr.write(
      `Picture queue failed: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 1;
  }
}
