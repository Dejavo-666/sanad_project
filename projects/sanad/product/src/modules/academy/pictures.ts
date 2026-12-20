// Shared by the loader, API routes, CLI scripts and browser tests; intentionally omits 'server-only'.
import crypto from 'node:crypto';
import fs, { type Dirent } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { z } from 'zod';
import { resolveProductPath } from '../../db/migrate';
import type { LocalizedText } from '../../db/schema';
import { dangerSchema } from './content-check-syllabus';
import { parsePictureSlot, pictureSlotForImage, pictureSlotForStep } from '../lesson-editor/types';
import { lessonContentSchema, type Block, type LessonContent, type Picture } from './types';

export const PICTURE_WIDTH = 1024;
export const PICTURE_HEIGHT = 768;
export const PICTURE_MAX_BYTES = 220 * 1024;
export type PictureManifestEntry = { slot: string; file: string; brief: string; credit: 'ai_illustration'; made: string; maker: string };
export type PictureManifest = { lesson: string; pictures: PictureManifestEntry[] };
export type PictureManifestFile = { field: string; lessonSlug: string; directory: string; manifestPath: string; manifest: PictureManifest | null; error: string | null };
export type PictureRedoEntry = { lesson: string; slot: string; brief: string; reason: string; rejected: string; tries: 1 | 2 };
export type PictureApplyEntry = PictureManifestEntry & { sha256?: string | null; fileSha256?: string | null };
export type LessonPictureSlot = { slot: string; brief: string; alt: string; picture: Picture; blockIndex: number; blockType: 'image' | 'steps' | 'order'; step: number | null; caption?: string; block: Block };
export type PictureSafety = 'warning' | 'danger' | 'normal';
export type PictureSafetyLesson = {
  field?: string; categorySlug?: string; moduleTitle?: LocalizedText | string | null; topic?: string | null;
  content?: LessonContent | null; enContent?: LessonContent | null; lesson?: LessonContent | null;
  blocks?: LessonContent['blocks']; dangerous?: boolean; type?: string;
};
const dateStringSchema = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date in YYYY-MM-DD form.').refine((value) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, 'Use a real date in YYYY-MM-DD form.');
const pictureManifestEntrySchema = z.object({
  slot: z.string().trim().min(1).max(120), file: z.string().trim().min(1).max(160),
  brief: z.string().trim().regex(/^[0-9a-f]{16}$/, 'Brief must be a 16-character hex hash.'),
  credit: z.literal('ai_illustration'), made: dateStringSchema, maker: z.string().trim().min(1).max(40),
}).strict();
export const pictureManifestSchema = z.object({ lesson: z.string().trim().min(1).max(120), pictures: z.array(pictureManifestEntrySchema) }).strict();
export const pictureRedoEntrySchema = z.object({
  lesson: z.string().trim().min(1).max(120), slot: z.string().trim().min(1).max(120), brief: z.string().trim().min(1).max(1000),
  reason: z.string().trim().min(1).max(1000), rejected: dateStringSchema, tries: z.union([z.literal(1), z.literal(2)]),
}).strict();
export const pictureRedoListSchema = z.array(pictureRedoEntrySchema);

export function briefHash(text: string): string {
  const normalized = text.trim().replace(/\s+/g, ' ');
  return crypto.createHash('sha256').update(normalized, 'utf8').digest('hex').slice(0, 16);
}
export function picturesRoot(): string {
  const override = process.env.ACADEMY_PICTURES_DIR?.trim();
  return override ? path.resolve(override) : path.resolve(resolveProductPath('content', 'academy', 'pictures'));
}
export function lessonPictureSlots(content: LessonContent): LessonPictureSlot[] {
  const slots: LessonPictureSlot[] = [];
  content.blocks.forEach((block, blockIndex) => {
    if (block.type === 'image') {
      slots.push({ slot: pictureSlotForImage(blockIndex), brief: block.picture.brief, alt: block.picture.alt, picture: block.picture, blockIndex, blockType: 'image', step: null, caption: block.caption, block });
      return;
    }
    if (block.type !== 'steps' && block.type !== 'order') return;
    const stepPictures = [...(block.pictures ?? [])].sort((left, right) => left.step - right.step);
    for (const entry of stepPictures) {
      slots.push({ slot: pictureSlotForStep(blockIndex, entry.step), brief: entry.picture.brief, alt: entry.picture.alt, picture: entry.picture, blockIndex, blockType: block.type, step: entry.step, block });
    }
  });
  return slots;
}
function sortedEntries(dir: string): Dirent[] {
  return fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}
function zodMessage(error: z.ZodError): string {
  return error.issues.map((issue) => `${issue.path.join('.') || 'file'}: ${issue.message}`).join('; ');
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
        error = cause instanceof Error ? cause.message : String(cause);
      }
      results.push({ field: fieldEntry.name, lessonSlug: lessonEntry.name, directory, manifestPath, manifest, error });
    }
  }
  return results;
}
export function readPictureRedos(root: string): { entries: PictureRedoEntry[]; error: string | null } {
  const filePath = path.join(root, 'REDO.json');
  if (!fs.existsSync(filePath)) return { entries: [], error: null };
  try {
    const raw: unknown = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const parsed = pictureRedoListSchema.safeParse(raw);
    if (!parsed.success) return { entries: [], error: `REDO.json: ${zodMessage(parsed.error)}` };
    return { entries: parsed.data, error: null };
  } catch (cause) {
    return { entries: [], error: `REDO.json: invalid JSON (${cause instanceof Error ? cause.message : String(cause)})` };
  }
}
function sha256Hex(data: Buffer): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}
export function loadPictureEntriesByLesson(root: string): Map<string, Array<PictureApplyEntry & { sha256: string | null }>> {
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
export async function checkPictureFile(data: Buffer): Promise<string[]> {
  const problems: string[] = [];
  if (data.byteLength > PICTURE_MAX_BYTES) problems.push(`must be at most 220 KB (found ${Math.ceil(data.byteLength / 1024)} KB)`);
  const hasWebpHeader = data.length >= 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP';
  if (!hasWebpHeader) problems.push('must be a WebP file');
  try {
    const meta = await sharp(data, { failOn: 'error' }).metadata();
    if (meta.format !== 'webp' && hasWebpHeader) problems.push(`must be a WebP file (found ${meta.format ?? 'unknown'})`);
    if (meta.width !== PICTURE_WIDTH || meta.height !== PICTURE_HEIGHT) problems.push(`must be exactly ${PICTURE_WIDTH} x ${PICTURE_HEIGHT} pixels (found ${meta.width ?? 0} x ${meta.height ?? 0})`);
    if (meta.hasAlpha === true) problems.push('must not have an alpha channel');
    if (meta.exif || meta.xmp || meta.icc) problems.push('must not contain EXIF, XMP or ICC metadata');
  } catch (cause) {
    if (hasWebpHeader) problems.push(`could not be read as an image (${cause instanceof Error ? cause.message : String(cause)})`);
  }
  return problems;
}
function isDirectory(dirPath: string): boolean {
  return fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();
}
export async function checkPictureManifests(root: string, lessonsRoot?: string): Promise<string[]> {
  const errors: string[] = [];
  const lessonsDir = lessonsRoot ?? path.join(path.dirname(root), 'lessons');
  const { error: redoError } = readPictureRedos(root);
  if (redoError) errors.push(redoError);
  if (fs.existsSync(root)) {
    for (const entry of sortedEntries(root)) {
      if (!entry.isDirectory() && entry.name !== 'README.md' && entry.name !== 'REDO.json') errors.push(`${path.join(root, entry.name)} is not allowed in the pictures folder.`);
    }
  }
  const checkedDirs = new Set<string>();
  for (const file of readPictureManifests(root)) {
    checkedDirs.add(file.directory);
    const label = `${file.field}/${file.lessonSlug}/pictures.json`;
    if (!file.manifest) { errors.push(`${label}: ${file.error ?? 'Invalid manifest.'}`); continue; }
    const manifest = file.manifest;
    const fieldDir = path.join(lessonsDir, file.field);
    const fieldExists = isDirectory(fieldDir);
    const lessonPath = path.join(fieldDir, `${file.lessonSlug}.en.json`);
    const lessonExists = fieldExists && fs.existsSync(lessonPath);
    if (!fieldExists) errors.push(`${label}: field "${file.field}" does not exist in the lessons folder.`);
    else if (!lessonExists) errors.push(`${label}: lesson "${file.lessonSlug}" does not exist in field "${file.field}".`);
    if (manifest.lesson !== file.lessonSlug) errors.push(`${label}: lesson "${manifest.lesson}" does not match its folder "${file.lessonSlug}".`);
    let slotBriefs: Map<string, string> | null = null;
    if (lessonExists) {
      try {
        const content = lessonContentSchema.parse(JSON.parse(fs.readFileSync(lessonPath, 'utf8')));
        slotBriefs = new Map(lessonPictureSlots(content).map((slot) => [slot.slot, slot.brief]));
      } catch (cause) {
        errors.push(`${label}: could not read the English lesson file (${cause instanceof Error ? cause.message : String(cause)}).`);
      }
    }
    const seenSlots = new Set<string>();
    const listedFiles = new Set<string>();
    for (const entry of manifest.pictures) {
      listedFiles.add(entry.file);
      if (seenSlots.has(entry.slot)) errors.push(`${label}: duplicate slot "${entry.slot}".`);
      seenSlots.add(entry.slot);
      const expectedFile = `${entry.slot.replace(/:/g, '-')}.webp`;
      if (entry.file !== expectedFile) errors.push(`${label}: picture file "${entry.file}" must be named "${expectedFile}" for slot "${entry.slot}".`);
      if (slotBriefs) {
        const brief = slotBriefs.get(entry.slot);
        if (brief === undefined) errors.push(`${label}: slot "${entry.slot}" does not exist in the lesson's English file.`);
        else if (briefHash(brief) !== entry.brief) errors.push(`Picture ${entry.file} no longer matches its slot: the slot's brief changed or the slot moved. Delete the picture and its entry; the slot gets a new picture later.`);
      }
      const picturePath = path.join(file.directory, entry.file);
      if (!fs.existsSync(picturePath) || !fs.statSync(picturePath).isFile()) errors.push(`Picture ${entry.file} listed in ${label} is missing.`);
      else {
        const problems = await checkPictureFile(fs.readFileSync(picturePath));
        for (const problem of problems) errors.push(`Picture ${file.field}/${file.lessonSlug}/${entry.file} ${problem}.`);
      }
    }
    for (const child of sortedEntries(file.directory)) {
      const allowed = child.name === 'pictures.json' || child.name === 'README.md' || child.name === 'REDO.json' || (child.isFile() && listedFiles.has(child.name));
      if (!allowed) errors.push(`${file.field}/${file.lessonSlug}/${child.name} is not listed in pictures.json.`);
    }
  }
  if (fs.existsSync(root)) {
    for (const fieldEntry of sortedEntries(root)) {
      if (!fieldEntry.isDirectory()) continue;
      const fieldPath = path.join(root, fieldEntry.name);
      for (const child of sortedEntries(fieldPath)) {
        if (!child.isDirectory()) { errors.push(`${fieldEntry.name}/${child.name} is not allowed in the pictures folder.`); continue; }
        const lessonDir = path.join(fieldPath, child.name);
        if (checkedDirs.has(lessonDir)) continue;
        for (const extra of sortedEntries(lessonDir)) {
          if (extra.name !== 'README.md' && extra.name !== 'REDO.json') errors.push(`${fieldEntry.name}/${child.name}/${extra.name} is not listed in pictures.json.`);
        }
      }
    }
  }
  return errors;
}
type ImportedPictures = ReadonlyMap<string, string> | Record<string, string | undefined>;
function lookupImported(imported: ImportedPictures, key: string): string | null {
  const map = imported as ReadonlyMap<string, string>;
  if (typeof map.get === 'function') return map.get(key) ?? null;
  const value = (imported as Record<string, string | undefined>)[key];
  return typeof value === 'string' && value.length > 0 ? value : null;
}
function entryUploadId(entry: PictureApplyEntry, imported: ImportedPictures): string | null {
  const raw = entry as unknown as Record<string, unknown>;
  const sha = entry.sha256 ?? entry.fileSha256 ?? raw.file_sha256 ?? raw.sha ?? raw.hash ?? raw.fileHash;
  if (typeof sha === 'string' && sha.length > 0) { const found = lookupImported(imported, sha); if (found) return found; }
  return lookupImported(imported, entry.file);
}
function hasUploadId(picture: Picture): boolean {
  return typeof picture.uploadId === 'string' && picture.uploadId.trim().length > 0;
}
export function applyLessonPictures(enContent: LessonContent, content: LessonContent, entries: readonly PictureApplyEntry[], imported: ImportedPictures): { content: LessonContent; applied: number } {
  const next = JSON.parse(JSON.stringify(content)) as LessonContent;
  let applied = 0;
  const fill = (picture: Picture, enBrief: string, slot: string): Picture => {
    if (hasUploadId(picture)) return picture;
    const hash = briefHash(enBrief);
    const entry = entries.find((item) => item.slot === slot && item.brief === hash) ?? entries.find((item) => item.brief === hash);
    if (!entry) return picture;
    const uploadId = entryUploadId(entry, imported);
    if (!uploadId) return picture;
    applied += 1;
    return { ...picture, uploadId, credit: 'ai_illustration' };
  };
  next.blocks.forEach((block, blockIndex) => {
    const enBlock = enContent.blocks[blockIndex];
    if (block.type === 'image') {
      const brief = enBlock && enBlock.type === 'image' ? enBlock.picture.brief : block.picture.brief;
      block.picture = fill(block.picture, brief, pictureSlotForImage(blockIndex));
    } else if (block.type === 'steps' || block.type === 'order') {
      for (const stepPicture of block.pictures ?? []) {
        let brief = stepPicture.picture.brief;
        if (enBlock && (enBlock.type === 'steps' || enBlock.type === 'order')) {
          const enPicture = enBlock.pictures?.find((item) => item.step === stepPicture.step);
          if (enPicture) brief = enPicture.picture.brief;
        }
        stepPicture.picture = fill(stepPicture.picture, brief, pictureSlotForStep(blockIndex, stepPicture.step));
      }
    }
  });
  return { content: next, applied };
}
const invisibleChars = /[\p{Cf}\u00AD]+/gu;
const DANGER_CONFIG = dangerSchema.parse(
  JSON.parse(
    fs.readFileSync(resolveProductPath('content', 'academy', 'dangerous-topics.json'), 'utf8'),
  ),
);
function normalizeToken(word: string): string {
  return word.normalize('NFKC').replace(invisibleChars, '').toLocaleLowerCase().replace(/[\u0640\p{M}]+/gu, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
}
function textTokens(text: string): string[] {
  return text.normalize('NFKC').replace(invisibleChars, '').toLocaleLowerCase().replace(/[\u0640\p{M}]+/gu, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(normalizeToken);
}
const EN_DANGER_WORDS = new Set(`protective protection ppe goggles goggle glasses glove gloves gloved helmet helmets mask masked masks respirator respirators earplug earplugs earmuff earmuffs apron aprons coveralls shield shields boot boots vest vests overalls electric electrical electricity live voltage plug socket outlet wiring wire wires cable cables fuse fuses breaker breakers circuit shock electrocution mains volt volts battery batteries gas gases propane butane lpg fume fumes flue fire flame flames burning burn burns spark sparks sparking smoke smoking extinguisher extinguishers ignite ignition chemical chemicals acid acids alkali solvent solvents pesticide pesticides herbicide herbicides insecticide insecticides fungicide fungicides bleach ammonia antifreeze corrosive toxic poison poisonous vapour vapor paint thinner lift lifting lifted jack jacks jacking hoist hoists crane cranes sling slings pulley pulleys winch winches ladder ladders roof roofs roofing rooftop scaffold scaffolds scaffolding height heights climb climbing rung rungs eaves gutter gutters blade blades saw saws sawing knife knives cutter cutters cutting grinder grinders shears scissors propeller propellers chisel chisels`.split(/\s+/));
const AR_DANGER_WORDS = new Set(`واقي واقية وقاية حماية نظارات نظارة قفازات قفاز قناع أقنعة كمامة كمامات خوذة خوذات سماعات سدادات مريول سترة وزرة أفرول معطف درع دروع كهرباء كهربائي كهربائية كهربائيًا جهد فولت فولط بطارية بطاريات سلك أسلاك كابل كابلات قاطع قواطع فيوز فيوزات مقبس مقابس قابس قوابس مفتاح مفاتيح توصيل صدمة صعقة تيار غاز غازات بروبان بوتان أسطوانة أسطوانات مدخنة مداخن أبخرة بخار دخان نار لهب لهيب حريق حرائق اشتعال إشعال شرر شرارة مطفأة مطافئ إطفاء حرق حرقان احتراق كيمياء كيميائي كيميائية كيماوي كيماوية كيماويات كيمياوي كيمياوية كيمياويات كيميائيات حمض أحماض مذيب مذيبات مبيد مبيدات كلور مبيض أمونيا نشادر سموم سام سامة تآكل مواد وقود دهان مخفف رفع رافع رافعة رافعات مرفاع ونش ونشات سلسلة سلاسل حمل يحمل حمولة سلم سلالم سقالة سقالات سطح أسطح سقف أسقف علو ارتفاع مرتفع تسلق صعود ميزاب مزاريب شفرة شفرات نصل أنصال منشار مناشير سكين سكاكين مقص مقصات جلاخة جلخ مثقاب مثاقب حفارة ريشة ريش مروحة مراوح محراث`.split(/\s+/).filter(Boolean).map(normalizeToken));
const AR_PREFIXES = ['ال', 'و', 'ف', 'ب', 'ل', 'ك'];
const AR_SUFFIXES = new Set(['', 'ه', 'ها', 'هما', 'هم', 'هن', 'كما', 'كم', 'كن', 'ك', 'نا', 'ني', 'ي', 'ا', 'ان', 'ين', 'ات', 'ون', 'تان', 'تين']);
function arabicCoreMatches(candidate: string, expected: string): boolean {
  const variants = new Set<string>([expected]);
  if (expected.endsWith('ه')) {
    const stem = expected.slice(0, -1);
    variants.add(`${stem}ت`); variants.add(`${stem}ات`); variants.add(`${stem}تان`); variants.add(`${stem}تين`);
  }
  for (const variant of variants) {
    if (candidate.startsWith(variant) && AR_SUFFIXES.has(candidate.slice(variant.length))) return true;
  }
  return false;
}
function arabicWordMatches(candidate: string, expected: string): boolean {
  if (arabicCoreMatches(candidate, expected)) return true;
  let word = candidate;
  for (let count = 0; count < 2; count += 1) {
    const prefix = AR_PREFIXES.find((item) => word.startsWith(item) && word.length - item.length >= 2);
    if (!prefix) break;
    word = word.slice(prefix.length);
    if (arabicCoreMatches(word, expected)) return true;
  }
  return false;
}
function topicTokenMatches(word: string, expected: string): boolean {
  if (word === expected) return true;
  if (/[\u0600-\u06ff]/u.test(expected)) return arabicWordMatches(word, expected);
  return false;
}
function topicTextMatches(text: string, phrase: string): boolean {
  const textWords = textTokens(text);
  const phraseWords = textTokens(phrase);
  if (phraseWords.length === 0) return false;
  return textWords.some((_, start) =>
    phraseWords.every((expected, offset) => {
      const word = textWords[start + offset];
      return word !== undefined && topicTokenMatches(word, expected);
    }),
  );
}
function briefMentionsDanger(brief: string): boolean {
  for (const token of textTokens(brief)) {
    if (/^[a-z0-9]+$/i.test(token)) {
      if (EN_DANGER_WORDS.has(token)) return true;
      if (token.endsWith('es') && EN_DANGER_WORDS.has(token.slice(0, -2))) return true;
      if (token.endsWith('s') && EN_DANGER_WORDS.has(token.slice(0, -1))) return true;
    } else {
      for (const expected of AR_DANGER_WORDS) { if (arabicWordMatches(token, expected)) return true; }
    }
  }
  return false;
}
function safetyContent(lesson: PictureSafetyLesson | LessonContent): LessonContent | null {
  const record = lesson as PictureSafetyLesson & Partial<LessonContent>;
  if (record.content) return record.content;
  if (record.enContent) return record.enContent;
  if (record.lesson) return record.lesson;
  if (Array.isArray(record.blocks)) return record as LessonContent;
  return null;
}
export function pictureSafety(lesson: PictureSafetyLesson | LessonContent, slot: string): PictureSafety {
  const record = lesson as PictureSafetyLesson & Partial<LessonContent>;
  if (record.type === 'warning') return 'warning';
  const content = safetyContent(lesson);
  const parsed = parsePictureSlot(slot);
  if (parsed && content?.blocks?.[parsed.blockIndex]?.type === 'warning') return 'warning';
  if (record.dangerous === true) return 'danger';
  const field = record.field ?? record.categorySlug;
  if (field && DANGER_CONFIG.fields[field]) return 'danger';
  const topicTexts: string[] = [];
  if (typeof record.moduleTitle === 'string') topicTexts.push(record.moduleTitle);
  else if (record.moduleTitle) topicTexts.push(record.moduleTitle.en, record.moduleTitle.ar);
  if (typeof record.topic === 'string') topicTexts.push(record.topic);
  for (const moduleRule of DANGER_CONFIG.modules) {
    const words = [...moduleRule.titleWords.en, ...moduleRule.titleWords.ar];
    if (topicTexts.some((text) => words.some((word) => topicTextMatches(text, word)))) return 'danger';
  }
  if (content) {
    const info = lessonPictureSlots(content).find((item) => item.slot === slot);
    if (info && briefMentionsDanger(info.brief)) return 'danger';
  }
  return 'normal';
}
