import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import dangerousTopicsJson from '../../../content/academy/dangerous-topics.json' with { type: 'json' };
import { getDb, type Db } from '@/db/client';
import {
  categories,
  courses,
  lessonContents,
  lessons,
  uploads,
  user,
  type LessonContentSource,
  type LocaleCode,
  type LocalizedText,
  type TrustLevel,
} from '@/db/schema';
import { claimsLite } from '@/lib/claims-lite';
import { diagramSpecSchema, type DiagramSpec } from '@/lib/diagram-spec';
import { AppError } from '@/lib/errors';
import { containsPhrase, countLessonWords, sentenceCount } from '@/modules/academy/content-checks';
import {
  lessonContentSchema,
  type Block,
  type LessonContent,
  type Picture,
  type PictureCredit,
  type QuizQuestion,
} from '@/modules/academy/types';
import { scanClaims } from '@/modules/claims/scan';
import { audit } from '@/server/audit';
import {
  canonicalPictureSlotFromContent,
  cloneLessonContent,
  columnsToLocalizedObjectives,
  createEmptyLessonContent,
  emptyExercise,
  emptyPicture,
  findPictureInContent,
  localizedObjectivesToColumns,
  parsePictureSlot,
  picturePathForImage,
  picturePathForStep,
  pictureSlotForImage,
  pictureSlotForStep,
  setPictureInContent,
  type LessonEditorDraftView,
  type LessonEditorIssue,
  type LessonEditorLessonData,
  type LessonEditorLocale,
  type LessonEditorPublishResult,
  type LessonEditorSaveResult,
  type LessonEditorServiceOptions,
  type LessonEditorValidationResult,
  type LessonEditorVersionLocale,
  type LessonMissingPictureItem,
  type LessonVersionSummary,
  type ListMissingPicturesOptions,
  type MissingPicturesFieldCount,
  type MissingPicturesResult,
} from './types';

export { createLessonForStudio } from './studio';
export type {
  CreateLessonForStudioInput,
  CreateLessonForStudioResult,
} from './studio';

const LOCALES: readonly LessonEditorLocale[] = ['en', 'ar'];

const dangerSchema = z
  .object({
    version: z.number().int().min(1),
    fields: z.record(
      z.string(),
      z.object({
        verbs: z.object({ en: z.array(z.string()), ar: z.array(z.string()) }),
      }),
    ),
    modules: z.array(
      z.object({
        id: z.string(),
        titleWords: z.object({ en: z.array(z.string()), ar: z.array(z.string()) }),
        verbs: z.object({ en: z.array(z.string()), ar: z.array(z.string()) }),
      }),
    ),
  })
  .strict();

const DANGER_CONFIG = dangerSchema.parse(dangerousTopicsJson);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBlockLike(value: unknown): value is Block {
  return isRecord(value) && typeof value.type === 'string';
}

function isDbLike(value: unknown): value is Db {
  return (
    isRecord(value) &&
    typeof value.select === 'function' &&
    typeof value.insert === 'function' &&
    typeof value.update === 'function' &&
    typeof value.delete === 'function'
  );
}

function normalizeOptions(...args: unknown[]): LessonEditorServiceOptions {
  const result: LessonEditorServiceOptions = {};
  for (const arg of args) {
    if (arg === null || arg === undefined) continue;
    if (typeof arg === 'string') {
      if (arg === 'file' || arg === 'admin' || arg === 'ai_pictures') {
        result.source = arg;
      } else if (!result.actorId) {
        result.actorId = arg;
      }
      continue;
    }
    if (isDbLike(arg)) {
      result.db = arg;
      continue;
    }
    if (!isRecord(arg)) continue;
    if (isDbLike(arg.db)) result.db = arg.db;
    if (typeof arg.actorId === 'string' || arg.actorId === null) {
      if (arg.actorId === null && !result.actorId) result.actorId = null;
      else if (typeof arg.actorId === 'string') result.actorId = arg.actorId;
    }
    if (typeof arg.editorId === 'string' || arg.editorId === null) {
      if (arg.editorId === null && !result.editorId) result.editorId = null;
      else if (typeof arg.editorId === 'string') result.editorId = arg.editorId;
    }
    if (typeof arg.userId === 'string' && !result.actorId) {
      result.actorId = arg.userId;
    }
    if (arg.locale === 'en' || arg.locale === 'ar') result.locale = arg.locale;
    if (typeof arg.note === 'string' || arg.note === null) {
      result.note = arg.note;
    }
    if (arg.source === 'file' || arg.source === 'admin' || arg.source === 'ai_pictures') {
      result.source = arg.source;
    }
  }
  return result;
}

async function resolveDb(options: LessonEditorServiceOptions): Promise<Db> {
  return options.db ?? (await getDb());
}

function stringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function stringArray(value: unknown, fallback: string[] = []): string[] {
  if (!Array.isArray(value)) return [...fallback];
  return value.map((item) => (typeof item === 'string' ? item : ''));
}

function normalizePicture(raw: unknown): Picture {
  if (!isRecord(raw)) return emptyPicture();
  const picture: Picture = {
    brief: stringValue(raw.brief),
    alt: stringValue(raw.alt),
  };
  if (raw.uploadId !== undefined && raw.uploadId !== null) {
    // Trim valid string ids the same way task 62's schema does, while keeping
    // empty/whitespace strings and malformed types so schema validation reports
    // the exact field instead of silently turning a bad slot into an empty one.
    (picture as unknown as Record<string, unknown>).uploadId =
      typeof raw.uploadId === 'string' ? raw.uploadId.trim() : raw.uploadId;
  }
  if (raw.credit === 'photo' || raw.credit === 'drawing' || raw.credit === 'ai_illustration') {
    picture.credit = raw.credit;
  } else if (
    (typeof raw.credit === 'string' && raw.credit.trim().length > 0) ||
    (typeof raw.credit !== 'string' && raw.credit !== undefined && raw.credit !== null)
  ) {
    // Keep an invalid credit value so schema validation reports it instead of
    // silently treating the picture as if no credit had been supplied.
    (picture as unknown as Record<string, unknown>).credit = raw.credit;
  }
  return picture;
}

function normalizeBlock(raw: unknown): Block {
  if (!isRecord(raw) || typeof raw.type !== 'string') {
    // Preserve a malformed block so publication validation can reject it with
    // a clear field error rather than silently dropping caller data.
    return raw as unknown as Block;
  }
  switch (raw.type) {
    case 'text':
      return {
        type: 'text',
        heading: stringValue(raw.heading),
        body: stringValue(raw.body),
      };
    case 'steps':
    case 'order': {
      const block: Extract<Block, { type: 'steps' | 'order' }> = {
        type: raw.type,
        heading: stringValue(raw.heading),
        items: stringArray(raw.items, ['']),
      };
      if (Array.isArray(raw.pictures)) {
        block.pictures = raw.pictures.map((item) => {
          if (!isRecord(item)) {
            // Preserve malformed entries so publication validation reports the
            // exact picture field instead of dropping the entry.
            return item as unknown as NonNullable<typeof block.pictures>[number];
          }
          return {
            // Keep the supplied step as-is so validation reports a malformed
            // step at `.step` instead of silently moving the picture to step 0.
            step: item.step as number,
            picture: normalizePicture(item.picture),
          };
        });
      } else if (raw.pictures !== undefined) {
        block.pictures = raw.pictures as unknown as NonNullable<
          typeof block.pictures
        >;
      }
      return block;
    }
    case 'image':
      return {
        type: 'image',
        heading: stringValue(raw.heading),
        picture: normalizePicture(raw.picture),
        caption: stringValue(raw.caption),
      };
    case 'warning':
      return { type: 'warning', body: stringValue(raw.body) };
    case 'compare':
      return {
        type: 'compare',
        good: stringArray(raw.good, ['']),
        bad: stringArray(raw.bad, ['']),
      };
    case 'terms':
      return {
        type: 'terms',
        items: Array.isArray(raw.items)
          ? raw.items.map((item) => {
              if (!isRecord(item)) {
                // Preserve malformed entries so publication validation reports
                // the exact term item instead of dropping it.
                return item as unknown as NonNullable<
                  Extract<Block, { type: 'terms' }>['items']
                >[number];
              }
              return {
                term: stringValue(item.term),
                original: stringValue(item.original),
                meaning: stringValue(item.meaning),
              };
            })
          : raw.items === undefined
            ? []
            : (raw.items as unknown as Extract<Block, { type: 'terms' }>['items']),
      };
    case 'diagram': {
      const parsed = diagramSpecSchema.safeParse(raw.spec);
      return {
        type: 'diagram',
        heading: stringValue(raw.heading),
        spec: parsed.success
          ? parsed.data
          : ({
              type: 'flow',
              direction: 'horizontal',
              nodes: [],
              edges: [],
            } as unknown as DiagramSpec),
      };
    }
    case 'video':
      return {
        type: 'video',
        uploadId: stringValue(raw.uploadId),
        caption: stringValue(raw.caption),
      };
    default:
      // Preserve an unknown block type so publication schema validation can
      // reject it with a clear error rather than silently dropping the block.
      return { ...raw, type: raw.type } as unknown as Block;
  }
}

function normalizeQuizQuestion(raw: unknown, index: number): QuizQuestion {
  const record = isRecord(raw) ? raw : {};
  return {
    id: stringValue(record.id) || `q-${index + 1}`,
    question: stringValue(record.question),
    options: stringArray(record.options, ['', '', '']),
    answer:
      typeof record.answer === 'number' && Number.isFinite(record.answer)
        ? record.answer
        : -1,
    explanation: stringValue(record.explanation),
  };
}

function normalizeContent(raw: unknown, fallback: LessonContent): LessonContent {
  if (!isRecord(raw)) return cloneLessonContent(fallback);
  const source = isRecord(raw.content) && !('blocks' in raw) ? raw.content : raw;

  const blocks =
    source.blocks === undefined
      ? cloneLessonContent(fallback).blocks
      : Array.isArray(source.blocks)
        ? source.blocks.map((item) => normalizeBlock(item))
        : (source.blocks as unknown as Block[]);

  const exerciseRaw = isRecord(source.exercise) ? source.exercise : null;
  const exercise =
    source.exercise === undefined
      ? cloneLessonContent(fallback).exercise ?? emptyExercise()
      : exerciseRaw
        ? {
            title: stringValue(exerciseRaw.title),
            steps: stringArray(exerciseRaw.steps, ['']),
            doneWhen: stringValue(exerciseRaw.doneWhen),
            safety:
              exerciseRaw.safety === undefined
                ? []
                : Array.isArray(exerciseRaw.safety)
                  ? stringArray(exerciseRaw.safety, [])
                  : (exerciseRaw.safety as unknown as string[]),
          }
        : (source.exercise as unknown as LessonContent['exercise']);

  const quiz =
    source.quiz === undefined
      ? cloneLessonContent(fallback).quiz
      : Array.isArray(source.quiz)
        ? source.quiz.map((item, index) => normalizeQuizQuestion(item, index))
        : [];

  const objectiveBlocks =
    source.objectiveBlocks === undefined
      ? cloneLessonContent(fallback).objectiveBlocks
      : (source.objectiveBlocks as unknown as number[]);

  return {
    minutes:
      source.minutes === undefined ? fallback.minutes : (source.minutes as number),
    recap: source.recap === undefined ? fallback.recap : (source.recap as string),
    objectiveBlocks,
    intro: source.intro === undefined ? fallback.intro : stringValue(source.intro),
    blocks,
    keyPoints:
      source.keyPoints === undefined
        ? cloneLessonContent(fallback).keyPoints
        : Array.isArray(source.keyPoints)
          ? stringArray(source.keyPoints, [''])
          : [],
    exercise,
    quiz,
  };
}

function parseStoredContent(raw: unknown, fallback: LessonContent): LessonContent {
  const parsed = lessonContentSchema.safeParse(raw);
  if (parsed.success) return parsed.data;
  return normalizeContent(raw, fallback);
}

const DRAFT_META_KEY = '__lessonEditorDraftMeta';

type DraftMeta = {
  title: LocalizedText;
  objectives: LocalizedText[];
};

function readDraftMeta(
  row: typeof lessonContents.$inferSelect | null,
): DraftMeta | null {
  if (!row || !isRecord(row.content)) return null;
  const raw = row.content[DRAFT_META_KEY];
  if (!isRecord(raw) || !isRecord(raw.title) || !Array.isArray(raw.objectives)) {
    return null;
  }
  return {
    title: parseLessonTitle(raw.title),
    objectives: parseLessonObjectives(raw.objectives),
  };
}

function stripDraftMeta(raw: unknown): unknown {
  if (!isRecord(raw) || !(DRAFT_META_KEY in raw)) return raw;
  const copy = { ...raw };
  delete copy[DRAFT_META_KEY];
  return copy;
}

function parseLessonTitle(raw: unknown): LocalizedText {
  if (!isRecord(raw)) return { en: '', ar: '' };
  return { en: stringValue(raw.en), ar: stringValue(raw.ar) };
}

function parseLessonObjectives(raw: unknown): LocalizedText[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isRecord).map((item) => ({
    en: stringValue(item.en),
    ar: stringValue(item.ar),
  }));
}

function parseLessonRequires(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === 'string');
}

function localeContentFromInput(body: Record<string, unknown>, locale: LessonEditorLocale): unknown {
  const locales = isRecord(body.locales) ? body.locales : null;
  const localeObject = locales && isRecord(locales[locale]) ? locales[locale] : null;
  if (localeObject) {
    if ('content' in localeObject) return localeObject.content;
    return localeObject;
  }
  const direct = body[locale];
  if (isRecord(direct) && 'content' in direct) return direct.content;
  if (direct !== undefined) return direct;
  const content = isRecord(body.content) ? body.content : null;
  if (content && content[locale] !== undefined) return content[locale];
  const contents = isRecord(body.contents) ? body.contents : null;
  if (contents && contents[locale] !== undefined) return contents[locale];
  return undefined;
}

function localeFieldFromInput(
  body: Record<string, unknown>,
  locale: LessonEditorLocale,
  key: 'title' | 'objectives',
): unknown {
  const locales = isRecord(body.locales) ? body.locales : null;
  const localeObject = locales && isRecord(locales[locale]) ? locales[locale] : null;
  if (localeObject && localeObject[key] !== undefined) return localeObject[key];
  const directLocale = isRecord(body[locale]) ? body[locale] : null;
  if (directLocale && directLocale[key] !== undefined) return directLocale[key];
  const object = body[key];
  if (isRecord(object) && object[locale] !== undefined) return object[locale];
  return undefined;
}

function extractObjectivesColumns(
  body: Record<string, unknown>,
  locale: LessonEditorLocale,
  fallback: { en: string[]; ar: string[] },
): string[] {
  const direct = body.objectives;
  if (Array.isArray(direct)) {
    return direct.map((item) => {
      if (typeof item === 'string') return item;
      if (isRecord(item)) return stringValue(item[locale]);
      return '';
    });
  }
  if (isRecord(direct)) {
    const values = direct[locale];
    if (Array.isArray(values)) {
      return values.map((item) => {
        if (typeof item === 'string') return item;
        if (isRecord(item)) return stringValue(item[locale]);
        return '';
      });
    }
  }
  const nested = localeFieldFromInput(body, locale, 'objectives');
  if (Array.isArray(nested)) {
    return nested.map((item) => {
      if (typeof item === 'string') return item;
      if (isRecord(item)) return stringValue(item[locale]);
      return '';
    });
  }
  return [...fallback[locale]];
}

function normalizeEditorInput(
  rawInput: unknown,
  fallback: {
    title: LocalizedText;
    objectives: LocalizedText[];
    content: { en: LessonContent; ar: LessonContent };
    note: string | null;
  },
): {
  title: LocalizedText;
  objectives: LocalizedText[];
  content: { en: LessonContent; ar: LessonContent };
  note: string | null;
} {
  const body = isRecord(rawInput) ? rawInput : {};

  const title: LocalizedText = { ...fallback.title };
  for (const locale of LOCALES) {
    const directTitle = isRecord(body.title) ? body.title[locale] : undefined;
    const nestedTitle = localeFieldFromInput(body, locale, 'title');
    let titleFound = false;
    if (typeof directTitle === 'string') {
      title[locale] = directTitle;
      titleFound = true;
    } else if (isRecord(directTitle)) {
      const value = directTitle[locale];
      if (typeof value === 'string') {
        title[locale] = value;
        titleFound = true;
      }
    }
    if (typeof nestedTitle === 'string') {
      title[locale] = nestedTitle;
      titleFound = true;
    } else if (isRecord(nestedTitle) && typeof nestedTitle[locale] === 'string') {
      title[locale] = nestedTitle[locale] as string;
      titleFound = true;
    }
    // A supplied title that is not text is cleared so validation reports
    // `title.<locale>` instead of silently keeping the published title.
    if (!titleFound && (directTitle !== undefined || nestedTitle !== undefined)) {
      title[locale] = '';
    }
  }

  const fallbackColumns = localizedObjectivesToColumns(fallback.objectives);
  const enColumns = extractObjectivesColumns(body, 'en', fallbackColumns);
  const arColumns = extractObjectivesColumns(body, 'ar', fallbackColumns);
  const objectives = columnsToLocalizedObjectives({ en: enColumns, ar: arColumns });

  const enRaw = localeContentFromInput(body, 'en');
  const arRaw = localeContentFromInput(body, 'ar');
  const contentIssues: LessonEditorIssue[] = [];
  for (const [locale, raw] of [['en', enRaw], ['ar', arRaw]] as const) {
    if (raw !== undefined && !isRecord(raw)) {
      contentIssues.push({
        severity: 'error',
        path: locale,
        field: locale,
        locale,
        code: 'content_invalid',
        message: `${locale}: Lesson content must be an object.`,
      });
    }
  }
  if (contentIssues.length > 0) {
    throw new AppError('bad_request', 400, {
      fields: contentIssues,
      errors: contentIssues,
      warnings: [],
      errorCount: contentIssues.length,
      warningCount: 0,
    });
  }
  const content = {
    en: enRaw === undefined ? cloneLessonContent(fallback.content.en) : normalizeContent(enRaw, fallback.content.en),
    ar: arRaw === undefined ? cloneLessonContent(fallback.content.ar) : normalizeContent(arRaw, fallback.content.ar),
  };

  let note: string | null = fallback.note;
  if (body.note !== undefined) {
    if (body.note === null) {
      note = null;
    } else if (typeof body.note === 'string') {
      note = body.note;
    }
  }

  return {
    title,
    objectives,
    content,
    note,
  };
}

function validateNote(note: string | null): string | null {
  if (note === null) return null;
  const trimmed = note.trim();
  if (Array.from(trimmed).length > 200) {
    throw new AppError('bad_request', 400, {
      fields: [
        {
          path: 'note',
          field: 'note',
          code: 'note_too_long',
          message: 'note: Note must be 200 characters or fewer.',
        },
      ],
      errors: [
        {
          severity: 'error',
          path: 'note',
          field: 'note',
          code: 'note_too_long',
          message: 'note: Note must be 200 characters or fewer.',
        },
      ],
      warnings: [],
    });
  }
  return trimmed.length > 0 ? trimmed : null;
}

function pluralWord(value: number): string {
  return String(value);
}

function collectStrings(
  value: unknown,
  output: Array<{ path: string; text: string }> = [],
  at = '',
): Array<{ path: string; text: string }> {
  if (typeof value === 'string') output.push({ path: at, text: value });
  else if (Array.isArray(value)) {
    value.forEach((item, index) =>
      collectStrings(item, output, at ? `${at}[${index}]` : `[${index}]`),
    );
  } else if (isRecord(value)) {
    for (const [key, item] of Object.entries(value)) {
      collectStrings(item, output, at ? `${at}.${key}` : key);
    }
  }
  return output;
}

const pictureInvisibleCharacters = /[\p{Cf}\u00AD]+/gu;

function pictureTokens(text: string): string[] {
  return text
    .normalize('NFKC')
    .replace(pictureInvisibleCharacters, '')
    .toLocaleLowerCase()
    .replace(/[\u0640\p{M}]+/gu, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((word) =>
      word.replace(/ة/g, 'ه').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي'),
    );
}

const picturePronounSuffixes = new Set([
  'هما', 'ه', 'ها', 'هم', 'هن', 'كما', 'كم', 'كن', 'ك', 'نا', 'ني', 'ي', 'ا', 'ان', 'ين',
]);

function arabicPictureWordMatches(word: string, expected: string): boolean {
  const matchesCore = (candidate: string): boolean => {
    if (candidate === expected) return true;
    if (expected === 'رقم' && candidate === 'رقمي') return false;
    if (candidate.length > expected.length && candidate.startsWith(expected)) {
      return picturePronounSuffixes.has(candidate.slice(expected.length));
    }
    if (expected.endsWith('ه')) {
      const taaStem = `${expected.slice(0, -1)}ت`;
      if (candidate.length > taaStem.length && candidate.startsWith(taaStem)) {
        return picturePronounSuffixes.has(candidate.slice(taaStem.length));
      }
    }
    return false;
  };
  if (matchesCore(word)) return true;
  let candidate = word;
  for (let count = 0; count < 4; count += 1) {
    const prefix = ['ال', 'و', 'ف', 'ب', 'ل', 'ك'].find(
      (item) => candidate.startsWith(item) && candidate.length - item.length >= expected.length,
    );
    if (!prefix) break;
    candidate = candidate.slice(prefix.length);
    if (matchesCore(candidate)) return true;
  }
  return false;
}

function containsForbiddenPictureWord(text: string): string | null {
  const englishText = text
    .normalize('NFKC')
    .replace(pictureInvisibleCharacters, '')
    .replace(/\p{M}+/gu, '')
    .toLocaleLowerCase();
  const englishWords = ['text', 'label', 'logo', 'brand', 'number'];
  for (const word of englishWords) {
    if (new RegExp(`(?<![a-z0-9])${word}(?:s|es|ed|d|ing|led|ling)?(?![a-z0-9])`, 'i').test(englishText)) {
      return word;
    }
  }
  const arabicWords = [
    'نص', 'نصا', 'نصوص', 'شعار', 'شعارا', 'شعارات', 'علامة تجارية', 'علامات تجارية',
    'رقم', 'رقما', 'أرقام', 'ارقام', 'أرقاما', 'ارقاما',
  ];
  const textWords = pictureTokens(text);
  for (const word of arabicWords) {
    const expectedWords = pictureTokens(word);
    if (expectedWords.length === 0) continue;
    const matched = textWords.some((_, start) =>
      expectedWords.every((expected, offset) => {
        const candidate = textWords[start + offset];
        return candidate !== undefined && arabicPictureWordMatches(candidate, expected);
      }),
    );
    if (matched) return word;
  }
  return null;
}

function pictureTextLength(text: string): number {
  return Array.from(text.trim()).length;
}

function hasDimension(spec: DiagramSpec): boolean {
  return (
    spec.type === 'dimension' ||
    (spec.type === 'compare' && (hasDimension(spec.right) || hasDimension(spec.wrong)))
  );
}

function diagramShapeKey(spec: DiagramSpec): string {
  const stripSingle = (item: Exclude<DiagramSpec, { type: 'compare' }>): unknown => {
    switch (item.type) {
      case 'flow':
        return {
          type: item.type,
          direction: item.direction,
          nodes: item.nodes.map((node) => ({
            id: node.id,
            kind: node.kind,
            ...(node.icon !== undefined ? { icon: node.icon } : {}),
          })),
          edges: item.edges.map((edge) => ({
            from: edge.from,
            to: edge.to,
            kind: edge.kind,
          })),
        };
      case 'assembly':
        return {
          type: item.type,
          axis: item.axis,
          parts: item.parts.map((part) => ({ id: part.id, shape: part.shape })),
        };
      case 'section':
        return {
          type: item.type,
          direction: item.direction,
          layers: item.layers.map((layer) => ({
            id: layer.id,
            thickness: layer.thickness,
          })),
        };
      case 'dimension':
        return {
          type: item.type,
          shape: item.shape,
          sides: item.sides.map((side) => ({
            id: side.id,
            value: side.value,
            unit: side.unit,
            source: side.source,
          })),
        };
      case 'sequence':
        return {
          type: item.type,
          boxes: item.boxes.map((box) => ({ id: box.id })),
        };
    }
  };
  if (spec.type === 'compare') {
    return JSON.stringify({
      type: spec.type,
      right: stripSingle(spec.right),
      wrong: stripSingle(spec.wrong),
    });
  }
  return JSON.stringify(stripSingle(spec));
}

function dangerForLesson(
  categorySlug: string,
  moduleTitle: LocalizedText,
): { verbs: string[]; fieldVerbs: string[] } {
  const fieldRule = DANGER_CONFIG.fields[categorySlug];
  const fieldVerbs = [...(fieldRule?.verbs.en ?? []), ...(fieldRule?.verbs.ar ?? [])];
  const verbs = [...fieldVerbs];
  for (const moduleRule of DANGER_CONFIG.modules) {
    const words = [...moduleRule.titleWords.en, ...moduleRule.titleWords.ar];
    if (
      words.some(
        (word) =>
          containsPhrase(moduleTitle.en, word) || containsPhrase(moduleTitle.ar, word),
      )
    ) {
      verbs.push(...moduleRule.verbs.en, ...moduleRule.verbs.ar);
    }
  }
  return { verbs: [...new Set(verbs)], fieldVerbs: [...new Set(fieldVerbs)] };
}

function validateLessonEditorContent(
  title: LocalizedText,
  objectives: LocalizedText[],
  content: { en: LessonContent; ar: LessonContent },
  context: {
    categorySlug: string;
    moduleTitle: LocalizedText;
    level: number;
    requires: string[];
    previousContent?: { en: LessonContent; ar: LessonContent } | null;
  },
): LessonEditorValidationResult {
  const errors: LessonEditorIssue[] = [];
  const warnings: LessonEditorIssue[] = [];

  const addError = (
    path: string,
    code: string,
    message: string,
    locale?: LessonEditorLocale,
    details?: Record<string, unknown>,
  ): void => {
    const issue: LessonEditorIssue = {
      severity: 'error',
      path,
      field: path,
      code,
      message: `${path}: ${message}`,
      ...(locale ? { locale } : {}),
      ...(details ? { details } : {}),
    };
    errors.push(issue);
  };
  const addWarning = (
    path: string,
    code: string,
    message: string,
    locale?: LessonEditorLocale,
    details?: Record<string, unknown>,
  ): void => {
    const issue: LessonEditorIssue = {
      severity: 'warning',
      path,
      field: path,
      code,
      message: `${path}: ${message}`,
      ...(locale ? { locale } : {}),
      ...(details ? { details } : {}),
    };
    warnings.push(issue);
  };
  const hasErrorAt = (path: string): boolean => errors.some((item) => item.path === path);
  const requireText = (
    locale: LessonEditorLocale,
    path: string,
    value: unknown,
    code = 'required',
    message = 'This field is required.',
  ): void => {
    if (typeof value !== 'string' || value.trim().length === 0) {
      if (!hasErrorAt(path)) addError(path, code, message, locale);
    }
  };

  const danger = dangerForLesson(context.categorySlug, context.moduleTitle);

  const validatePicture = (
    relativePath: string,
    picture: Picture,
    pictureLocale: LessonEditorLocale,
  ): void => {
    const fullPath = relativePath.startsWith(`${pictureLocale}.`)
      ? relativePath
      : `${pictureLocale}.${relativePath}`;
    const briefLength = pictureTextLength(picture.brief);
    if (briefLength < 20 || briefLength > 300) {
      addError(
        `${fullPath}.brief`,
        'picture_brief_length',
        `Picture brief must contain 20-300 characters (found ${briefLength}).`,
        pictureLocale,
      );
    }
    const altLength = pictureTextLength(picture.alt);
    if (altLength < 5 || altLength > 150) {
      addError(
        `${fullPath}.alt`,
        'picture_alt_length',
        `Picture alt text must contain 5-150 characters (found ${altLength}).`,
        pictureLocale,
      );
    }
    if (
      picture.uploadId !== undefined &&
      (typeof picture.uploadId !== 'string' || picture.uploadId.trim().length > 0) &&
      !picture.credit
    ) {
      addError(
        `${fullPath}.credit`,
        'picture_credit_required',
        'Picture with uploadId must include credit.',
        pictureLocale,
      );
    }
    const forbidden = containsForbiddenPictureWord(picture.brief);
    if (forbidden) {
      addWarning(
        `${fullPath}.brief`,
        'picture_forbidden_word',
        `Picture brief should not ask for text, numbers, brands or logos (found "${forbidden}").`,
        pictureLocale,
        { word: forbidden },
      );
    }
  };

  for (const locale of LOCALES) {
    requireText(locale, `title.${locale}`, title[locale]);
    if (objectives.length === 0) {
      addError(`objectives.${locale}`, 'objectives_required', 'At least one objective is required.', locale);
    }
    objectives.forEach((objective, objectiveIndex) => {
      requireText(locale, `objectives.${locale}.${objectiveIndex}`, objective[locale]);
    });

    const lessonContent = content[locale];
    const addClaimErrors = (path: string, text: string): void => {
      const scanHits = scanClaims(text, []);
      const seen = new Set(scanHits.map((hit) => hit.text.trim().toLocaleLowerCase()));
      for (const hit of scanHits) {
        addError(
          path,
          'claim',
          `Unsupported numeric claim "${hit.text}".`,
          locale,
          { claim: hit.text, value: hit.value, unit: hit.unit, kind: hit.kind },
        );
      }
      for (const liteHit of claimsLite(text)) {
        const key = liteHit.trim().toLocaleLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        addError(path, 'claim', `Unsupported numeric claim "${liteHit}".`, locale, {
          claim: liteHit,
        });
      }
    };
    const claimsSourceEntries = collectStrings(lessonContent).filter(
      // Upload ids are opaque random identifiers, not lesson text. Scanning
      // them can turn a UUID segment such as "123A" into a false claim.
      (entry) => !/(?:^|\.)uploadId$/.test(entry.path),
    );
    for (const entry of claimsSourceEntries) {
      addClaimErrors(`${locale}.${entry.path}`, entry.text);
    }
    for (const objective of objectives) {
      addClaimErrors(`objectives.${locale}`, objective[locale]);
    }
    addClaimErrors(`title.${locale}`, title[locale]);

    requireText(locale, `${locale}.intro`, lessonContent.intro);
    if (typeof lessonContent.recap === 'string') {
      if (context.requires.length > 0) {
        const sentences = sentenceCount(lessonContent.recap);
        if (!lessonContent.recap.trim() || sentences < 2 || sentences > 4) {
          addError(
            `${locale}.recap`,
            'recap_sentences',
            `Recap must contain 2-4 sentences for ${context.requires.length} prerequisite lesson(s).`,
            locale,
          );
        }
      } else if (lessonContent.recap.trim().length > 0) {
        addError(
          `${locale}.recap`,
          'recap_unexpected',
          'Recap must be empty when the lesson has no prerequisites.',
          locale,
        );
      }
    }

    if (locale === 'en') {
      const words = countLessonWords(lessonContent);
      if (words < 800 || words > 1400) {
        addError(
          'en',
          'word_count',
          `English body must contain 800-1400 words (found ${pluralWord(words)}).`,
          'en',
          { words },
        );
      }
    }

    const blocksAreArray = Array.isArray(lessonContent.blocks);
    const objectiveBlocksAreArray = Array.isArray(lessonContent.objectiveBlocks);
    const exerciseIsRecord = isRecord(lessonContent.exercise);
    if (!objectiveBlocksAreArray) {
      addError(
        `${locale}.objectiveBlocks`,
        'objective_blocks_invalid',
        'Objective block mappings must be a list.',
        locale,
      );
    } else {
      if (lessonContent.objectiveBlocks.length !== objectives.length) {
        addError(
          `${locale}.objectiveBlocks`,
          'objective_blocks_count',
          `Expected one objectiveBlocks entry per objective (${objectives.length}), found ${lessonContent.objectiveBlocks.length}.`,
          locale,
        );
      }
      lessonContent.objectiveBlocks.forEach((blockIndex, objectiveIndex) => {
        if (
          typeof blockIndex !== 'number' ||
          !Number.isInteger(blockIndex) ||
          blockIndex < 0
        ) {
          addError(
            `${locale}.objectiveBlocks.${objectiveIndex}`,
            'objective_block_invalid',
            'Objective block mapping must be a non-negative whole number.',
            locale,
          );
          return;
        }
        if (blocksAreArray && blockIndex >= lessonContent.blocks.length) {
          addError(
            `${locale}.objectiveBlocks.${objectiveIndex}`,
            'objective_block_missing',
            `Objective ${objectiveIndex + 1} maps to missing block ${blockIndex}.`,
            locale,
          );
        }
      });
    }
    if (!blocksAreArray) {
      addError(
        `${locale}.blocks`,
        'blocks_invalid',
        'Blocks must be a list.',
        locale,
      );
    }
    if (!exerciseIsRecord) {
      addError(
        `${locale}.exercise`,
        'exercise_invalid',
        'Exercise must be an object.',
        locale,
      );
    }

    if (blocksAreArray) {
      if (!lessonContent.blocks.some((block) => isBlockLike(block) && block.type === 'terms')) {
        addError(`${locale}.blocks`, 'terms_required', 'Lesson must include a terms block.', locale);
      }
      const diagramBlocks = lessonContent.blocks.filter(
        (block): block is Extract<Block, { type: 'diagram' }> =>
          isBlockLike(block) && block.type === 'diagram',
      );
      if (diagramBlocks.length === 0) {
        addError(`${locale}.blocks`, 'diagram_required', 'Lesson must include at least one diagram.', locale);
      }
      diagramBlocks.forEach((block, index) => {
        if (hasDimension(block.spec)) {
          const blockIndex = lessonContent.blocks.indexOf(block);
          addError(
            `${locale}.blocks[${blockIndex}].spec`,
            'diagram_dimension',
            'Lesson diagrams may not use dimension specs, including inside compare diagrams.',
            locale,
          );
        }
        void index;
      });
    }

    if (lessonContent.quiz.length < 5 || lessonContent.quiz.length > 6) {
      addError(
        `${locale}.quiz`,
        'quiz_count',
        `Quiz must contain 5-6 questions (found ${lessonContent.quiz.length}).`,
        locale,
      );
    }
    const seenQuestionIds = new Set<string>();
    lessonContent.quiz.forEach((question, questionIndex) => {
      const basePath = `${locale}.quiz[${questionIndex}]`;
      requireText(locale, `${basePath}.question`, question.question);
      requireText(locale, `${basePath}.explanation`, question.explanation);
      if (typeof question.id !== 'string' || question.id.trim().length === 0) {
        addError(`${basePath}.id`, 'required', 'This field is required.', locale);
      } else if (seenQuestionIds.has(question.id)) {
        addError(`${basePath}.id`, 'duplicate_quiz_id', 'Quiz question ids must be unique.', locale);
      }
      seenQuestionIds.add(question.id);
      if (question.options.length < 3 || question.options.length > 4) {
        addError(
          `${basePath}.options`,
          'quiz_options_count',
          `Quiz question "${question.id}" must have 3-4 options.`,
          locale,
        );
      }
      const normalizedOptions = question.options.map((option) => option.trim().toLocaleLowerCase());
      if (new Set(normalizedOptions).size !== normalizedOptions.length) {
        addError(
          `${basePath}.options`,
          'duplicate_quiz_options',
          `Quiz question "${question.id}" has duplicate options.`,
          locale,
        );
      }
      question.options.forEach((option, optionIndex) => {
        requireText(locale, `${basePath}.options[${optionIndex}]`, option);
      });
      if (
        typeof question.answer !== 'number' ||
        !Number.isInteger(question.answer) ||
        question.answer < 0 ||
        question.answer >= question.options.length
      ) {
        addError(
          `${basePath}.answer`,
          'quiz_answer',
          'Choose one of the listed options as the right answer.',
          locale,
        );
      }
      requireText(locale, `${basePath}.id`, question.id);
    });
    if (
      lessonContent.quiz.length > 0 &&
      new Set(lessonContent.quiz.map((question) => question.answer)).size === 1
    ) {
      addError(
        `${locale}.quiz`,
        'quiz_answer_positions',
        'Quiz answer positions must not all be the same.',
        locale,
      );
    }

    if (!Array.isArray(lessonContent.keyPoints) || lessonContent.keyPoints.length === 0) {
      addError(`${locale}.keyPoints`, 'key_points_required', 'Add at least one key point.', locale);
    } else {
      lessonContent.keyPoints.forEach((point, pointIndex) => {
        requireText(locale, `${locale}.keyPoints[${pointIndex}]`, point);
      });
    }

    if (exerciseIsRecord) {
      requireText(locale, `${locale}.exercise.title`, lessonContent.exercise.title);
      if (!Array.isArray(lessonContent.exercise.steps) || lessonContent.exercise.steps.length === 0) {
        addError(
          `${locale}.exercise.steps`,
          'exercise_steps_required',
          'Add at least one exercise step.',
          locale,
        );
      } else {
        lessonContent.exercise.steps.forEach((step, stepIndex) => {
          requireText(locale, `${locale}.exercise.steps[${stepIndex}]`, step);
        });
      }
      requireText(locale, `${locale}.exercise.doneWhen`, lessonContent.exercise.doneWhen);
      if (!Array.isArray(lessonContent.exercise.safety)) {
        addError(
          `${locale}.exercise.safety`,
          'exercise_safety_invalid',
          'Exercise safety must be a list.',
          locale,
        );
      } else {
        lessonContent.exercise.safety.forEach((safetyItem, safetyIndex) => {
          if (typeof safetyItem !== 'string' || safetyItem.trim().length === 0) {
            addError(
              `${locale}.exercise.safety[${safetyIndex}]`,
              'required',
              'This field is required.',
              locale,
            );
          }
        });
      }
      if (danger.verbs.length > 0) {
        for (const entry of collectStrings(lessonContent.exercise)) {
          const hit = danger.verbs.find((verb) => containsPhrase(entry.text, verb));
          if (hit) {
            const path = entry.path
              ? `${locale}.exercise.${entry.path}`
              : `${locale}.exercise`;
            addError(
              path,
              'safety_exercise',
              `Hands-on verb "${hit}" is not allowed in this lesson's exercise; use watching or explaining only.`,
              locale,
              { verb: hit },
            );
          }
        }
      }
    }
    if (context.level >= 3 && danger.fieldVerbs.length > 0) {
      const titleOrObjectives: Array<[string, string]> = [
        [`title.${locale}`, title[locale]],
        ...objectives.map(
          (objective, index): [string, string] => [
            `objectives.${locale}.${index}`,
            objective[locale],
          ],
        ),
      ];
      for (const [path, value] of titleOrObjectives) {
        const hit = danger.fieldVerbs.find((verb) => containsPhrase(value, verb));
        if (hit) {
          addError(
            path,
            'safety_topic',
            `Hands-on verb "${hit}" is not allowed in level ${context.level} title or objectives for this field.`,
            locale,
            { verb: hit },
          );
        }
      }
    }

    const previousLocaleContent = context.previousContent?.[locale] ?? null;
    const diagramShapeErrorIndices = new Set<number>();
    if (previousLocaleContent && Array.isArray(previousLocaleContent.blocks) && blocksAreArray) {
      const previousDiagrams: Array<{ index: number; key: string; heading: string }> = [];
      previousLocaleContent.blocks.forEach((item, index) => {
        if (!isBlockLike(item) || item.type !== 'diagram') return;
        const parsed = diagramSpecSchema.safeParse(item.spec);
        if (parsed.success) {
          previousDiagrams.push({
            index,
            key: diagramShapeKey(parsed.data),
            heading: typeof item.heading === 'string' ? item.heading.trim() : '',
          });
        }
      });
      if (previousDiagrams.length > 0) {
        const currentDiagrams: Array<{ index: number; key: string; heading: string }> = [];
        lessonContent.blocks.forEach((item, index) => {
          if (!isBlockLike(item) || item.type !== 'diagram') return;
          const parsed = diagramSpecSchema.safeParse(item.spec);
          if (parsed.success) {
            currentDiagrams.push({
              index,
              key: diagramShapeKey(parsed.data),
              heading: typeof item.heading === 'string' ? item.heading.trim() : '',
            });
          }
        });
        const usedPrevious = new Set<number>();
        const exactMatched = new Set<number>();
        for (const current of currentDiagrams) {
          const sameIndex = previousDiagrams.find(
            (item) =>
              !usedPrevious.has(item.index) &&
              item.index === current.index &&
              item.key === current.key,
          );
          if (sameIndex) {
            usedPrevious.add(sameIndex.index);
            exactMatched.add(current.index);
          }
        }
        // A diagram that stays at its old index with its old heading is the
        // same diagram, so a different shape there is a shape change.
        for (const current of currentDiagrams) {
          if (exactMatched.has(current.index)) continue;
          const samePlace = previousDiagrams.find(
            (item) => item.index === current.index && item.heading === current.heading,
          );
          if (samePlace) diagramShapeErrorIndices.add(current.index);
        }
        // Any other diagram was moved (and may have a new heading): it must
        // take the shape of a previous diagram not used by another block.
        for (const current of currentDiagrams) {
          if (exactMatched.has(current.index) || diagramShapeErrorIndices.has(current.index)) {
            continue;
          }
          const candidates = previousDiagrams.filter(
            (item) => !usedPrevious.has(item.index) && item.key === current.key,
          );
          const moved =
            candidates.find((item) => item.heading === current.heading) ?? candidates[0];
          if (moved) {
            usedPrevious.add(moved.index);
          } else {
            diagramShapeErrorIndices.add(current.index);
          }
        }
      }
    }

    if (blocksAreArray) lessonContent.blocks.forEach((block, blockIndex) => {
      const base = `${locale}.blocks[${blockIndex}]`;
      if (!isBlockLike(block)) {
        addError(base, 'block_invalid', 'This block is malformed.', locale);
        return;
      }
      switch (block.type) {
        case 'text':
          requireText(locale, `${base}.heading`, block.heading);
          requireText(locale, `${base}.body`, block.body);
          break;
        case 'steps':
        case 'order': {
          requireText(locale, `${base}.heading`, block.heading);
          const itemsCount = Array.isArray(block.items) ? block.items.length : 0;
          if (!Array.isArray(block.items) || block.items.length === 0) {
            addError(`${base}.items`, 'required', 'Add at least one item.', locale);
          } else {
            block.items.forEach((item, itemIndex) => {
              requireText(locale, `${base}.items[${itemIndex}]`, item);
            });
          }
          const pictures = Array.isArray(block.pictures) ? block.pictures : [];
          if (block.pictures !== undefined && !Array.isArray(block.pictures)) {
            addError(
              `${base}.pictures`,
              'pictures_invalid',
              'Picture entries must be a list.',
              locale,
            );
          }
          const seenSteps = new Set<number>();
          pictures.forEach((stepPicture, pictureIndex) => {
            const path = `${base}.pictures[${pictureIndex}]`;
            if (!isRecord(stepPicture)) {
              addError(path, 'picture_entry_invalid', 'This picture entry is malformed.', locale);
              return;
            }
            const step = stepPicture.step;
            if (typeof step !== 'number' || !Number.isInteger(step)) {
              addError(`${path}.step`, 'picture_step', 'Picture step must be a whole number.', locale);
            } else if (step < 0 || step >= itemsCount) {
              addError(
                `${path}.step`,
                'picture_step_missing',
                `Picture step ${step} points to a missing item (block has ${itemsCount} items).`,
                locale,
              );
            }
            if (typeof step === 'number' && seenSteps.has(step)) {
              addError(
                `${path}.step`,
                'picture_step_duplicate',
                `At most one picture is allowed per step at block ${blockIndex} step ${step}.`,
                locale,
              );
            }
            if (typeof step === 'number') seenSteps.add(step);
            if (!isRecord(stepPicture.picture)) {
              addError(`${path}.picture`, 'picture_invalid', 'This picture is malformed.', locale);
              return;
            }
            validatePicture(
              `${path}.picture`,
              stepPicture.picture as Picture,
              locale,
            );
          });
          if (itemsCount >= 3 && pictures.length === 0) {
            addWarning(
              `${base}.pictures`,
              'step_pictures_missing',
              `Steps or order block with ${itemsCount} items should include at least one step picture.`,
              locale,
            );
          }
          break;
        }
        case 'image':
          requireText(locale, `${base}.heading`, block.heading);
          if (pictureTextLength(block.caption) > 200) {
            addError(
              `${base}.caption`,
              'caption_length',
              `Image caption must contain 0-200 characters (found ${pictureTextLength(block.caption)}).`,
              locale,
            );
          }
          validatePicture(`${base}.picture`, block.picture, locale);
          break;
        case 'warning':
          requireText(locale, `${base}.body`, block.body);
          break;
        case 'compare':
          if (!Array.isArray(block.good) || block.good.length === 0) {
            addError(`${base}.good`, 'required', 'Add at least one good practice.', locale);
          } else {
            block.good.forEach((item, index) => requireText(locale, `${base}.good[${index}]`, item));
          }
          if (!Array.isArray(block.bad) || block.bad.length === 0) {
            addError(`${base}.bad`, 'required', 'Add at least one thing to avoid.', locale);
          } else {
            block.bad.forEach((item, index) => requireText(locale, `${base}.bad[${index}]`, item));
          }
          break;
        case 'terms':
          if (!Array.isArray(block.items) || block.items.length === 0) {
            addError(`${base}.items`, 'required', 'Add at least one term.', locale);
          } else {
            block.items.forEach((item, index) => {
              if (!isRecord(item)) {
                addError(
                  `${base}.items[${index}]`,
                  'term_invalid',
                  'This term entry is malformed.',
                  locale,
                );
                return;
              }
              requireText(locale, `${base}.items[${index}].term`, item.term);
              requireText(locale, `${base}.items[${index}].original`, item.original);
              requireText(locale, `${base}.items[${index}].meaning`, item.meaning);
            });
          }
          break;
        case 'diagram': {
          requireText(locale, `${base}.heading`, block.heading);
          const parsedSpec = diagramSpecSchema.safeParse(block.spec);
          if (!parsedSpec.success) {
            addError(`${base}.spec`, 'diagram_spec', 'Diagram shape is invalid.', locale);
          } else if (diagramShapeErrorIndices.has(blockIndex)) {
            addError(
              `${base}.spec`,
              'diagram_shape_changed',
              'Only the diagram heading, labels and notes can be changed; its shape stays fixed.',
              locale,
            );
          }
          break;
        }
        case 'video':
          requireText(locale, `${base}.uploadId`, block.uploadId, 'video_required', 'Upload a video for this block.');
          requireText(locale, `${base}.caption`, block.caption);
          break;
        default:
          addError(base, 'block_invalid', 'This block type is not supported.', locale);
          break;
      }
    });

    const pictureEntries = collectPictureEntries(lessonContent);
    if (pictureEntries.length < 2 || pictureEntries.length > 6) {
      addError(
        `${locale}.blocks`,
        'picture_count',
        `Lesson must contain 2-6 pictures in all (found ${pictureEntries.length}).`,
        locale,
      );
    }

    const schemaResult = lessonContentSchema.safeParse(lessonContent);
    if (!schemaResult.success) {
      for (const issue of schemaResult.error.issues) {
        let relativePath = '';
        for (const segment of issue.path) {
          if (typeof segment === 'number') relativePath += `[${segment}]`;
          else relativePath += relativePath ? `.${String(segment)}` : String(segment);
        }
        const path = relativePath ? `${locale}.${relativePath}` : locale;
        if (!hasErrorAt(path)) {
          addError(path, 'schema', 'This field is invalid.', locale, {
            origin: 'schema',
            detail: issue.message,
          });
        }
      }
    }

  }

  // Language-pair checks from the lesson kit.
  const en = content.en;
  const ar = content.ar;
  if (
    Array.isArray(en.objectiveBlocks) &&
    Array.isArray(ar.objectiveBlocks) &&
    en.objectiveBlocks.join(',') !== ar.objectiveBlocks.join(',')
  ) {
    addError('structure.objectiveBlocks', 'pair_structure', 'English and Arabic objectiveBlocks differ.');
  }
  if (Array.isArray(en.blocks) && Array.isArray(ar.blocks)) {
    if (en.blocks.length !== ar.blocks.length) {
      addError('structure.blocks', 'pair_structure', 'English and Arabic block counts differ.');
    }
    for (let index = 0; index < Math.min(en.blocks.length, ar.blocks.length); index += 1) {
      const enBlock = en.blocks[index];
      const arBlock = ar.blocks[index];
      if (!isBlockLike(enBlock) || !isBlockLike(arBlock)) continue;
      if (enBlock.type !== arBlock.type) {
        addError(
          `structure.blocks[${index}]`,
          'pair_structure',
          `English and Arabic block type differs at index ${index}.`,
        );
        continue;
      }
      if (
        (enBlock.type === 'steps' || enBlock.type === 'order') &&
        (arBlock.type === 'steps' || arBlock.type === 'order')
      ) {
        const enKey = stepPictureKey(enBlock);
        const arKey = stepPictureKey(arBlock);
        if (enKey !== arKey) {
          addError(
            `structure.blocks[${index}].pictures`,
            'pair_structure',
            `English and Arabic picture places differ at block ${index}; pictures must be in the same places.`,
          );
        }
      }
    }
  }
  if (en.quiz.length !== ar.quiz.length) {
    addError('structure.quiz', 'pair_structure', 'English and Arabic quiz question counts differ.');
  }
  for (let index = 0; index < Math.min(en.quiz.length, ar.quiz.length); index += 1) {
    const left = en.quiz[index];
    const right = ar.quiz[index];
    if (!left || !right) continue;
    if (left.options.length !== right.options.length) {
      addError(
        `structure.quiz[${index}].options`,
        'pair_structure',
        `English and Arabic option counts differ for question ${index + 1}.`,
      );
    }
    if (left.answer !== right.answer) {
      addError(
        `structure.quiz[${index}].answer`,
        'pair_structure',
        `English and Arabic answers differ for question ${index + 1}.`,
      );
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
  };
}

function stepPictureKey(
  block: Extract<Block, { type: 'steps' | 'order' }>,
): string {
  if (!Array.isArray(block.pictures)) return '';
  return block.pictures
    .map((stepPicture) =>
      isRecord(stepPicture) && typeof stepPicture.step === 'number'
        ? stepPicture.step
        : null,
    )
    .filter((step): step is number => step !== null)
    .sort((a, b) => a - b)
    .join(',');
}

function collectPictureEntries(content: LessonContent): Array<{
  slot: string;
  path: string;
  kind: 'image' | 'step';
  blockIndex: number;
  blockType: 'image' | 'steps' | 'order';
  step: number | null;
  picture: Picture;
  pictureIndex: number | null;
}> {
  const entries: Array<{
    slot: string;
    path: string;
    kind: 'image' | 'step';
    blockIndex: number;
    blockType: 'image' | 'steps' | 'order';
    step: number | null;
    picture: Picture;
    pictureIndex: number | null;
  }> = [];
  if (!Array.isArray(content.blocks)) return entries;
  content.blocks.forEach((block, blockIndex) => {
    if (!isBlockLike(block)) return;
    if (block.type === 'image') {
      entries.push({
        slot: pictureSlotForImage(blockIndex),
        path: picturePathForImage(blockIndex),
        kind: 'image',
        blockIndex,
        blockType: 'image',
        step: null,
        picture: block.picture,
        pictureIndex: null,
      });
    } else if (block.type === 'steps' || block.type === 'order') {
      if (!Array.isArray(block.pictures)) return;
      block.pictures.forEach((stepPicture, pictureIndex) => {
        if (!isRecord(stepPicture) || !isRecord(stepPicture.picture)) return;
        const step =
          typeof stepPicture.step === 'number' ? stepPicture.step : 0;
        entries.push({
          slot: pictureSlotForStep(blockIndex, step),
          path: picturePathForStep(blockIndex, pictureIndex),
          kind: 'step',
          blockIndex,
          blockType: block.type,
          step,
          picture: stepPicture.picture as Picture,
          pictureIndex,
        });
      });
    }
  });
  return entries;
}

type LessonBundle = {
  lessonRow: typeof lessons.$inferSelect;
  courseRow: typeof courses.$inferSelect;
  title: LocalizedText;
  objectives: LocalizedText[];
  requires: string[];
  latestByLocale: Record<LocaleCode, typeof lessonContents.$inferSelect | null>;
  draftByLocale: Record<LocaleCode, typeof lessonContents.$inferSelect | null>;
};

async function loadLessonBundle(db: Db, slug: string): Promise<LessonBundle> {
  const [lessonRow] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.slug, slug))
    .limit(1);
  if (!lessonRow) throw new AppError('not_found', 404);
  const [courseRow] = await db
    .select()
    .from(courses)
    .where(eq(courses.id, lessonRow.courseId))
    .limit(1);
  if (!courseRow) throw new AppError('not_found', 404);

  const contentRows = await db
    .select()
    .from(lessonContents)
    .where(eq(lessonContents.lessonId, lessonRow.id))
    .orderBy(desc(lessonContents.version), desc(lessonContents.updatedAt));

  const latestByLocale: Record<LocaleCode, typeof lessonContents.$inferSelect | null> = {
    en: null,
    ar: null,
  };
  const draftByLocale: Record<LocaleCode, typeof lessonContents.$inferSelect | null> = {
    en: null,
    ar: null,
  };
  for (const row of contentRows) {
    if (row.status === 'published') {
      const current = latestByLocale[row.locale];
      if (!current || row.version > current.version) latestByLocale[row.locale] = row;
    } else if (row.status === 'draft') {
      const current = draftByLocale[row.locale];
      if (!current || row.updatedAt > current.updatedAt) draftByLocale[row.locale] = row;
    }
  }

  return {
    lessonRow,
    courseRow,
    title: parseLessonTitle(lessonRow.title),
    objectives: parseLessonObjectives(lessonRow.objectives),
    requires: parseLessonRequires(lessonRow.requires),
    latestByLocale,
    draftByLocale,
  };
}

function emptyContentForObjectives(objectiveCount: number): LessonContent {
  return createEmptyLessonContent(objectiveCount);
}

function contentFromRow(
  row: typeof lessonContents.$inferSelect | null,
  objectiveCount: number,
): LessonContent {
  if (!row) return emptyContentForObjectives(objectiveCount);
  return parseStoredContent(
    stripDraftMeta(row.content),
    emptyContentForObjectives(objectiveCount),
  );
}

function editorUserSummary(
  row: typeof lessonContents.$inferSelect,
  usersById: Map<string, { id: string; name: string; email: string }>,
): { id: string; name: string; email: string } | null {
  if (!row.editedBy) return null;
  return usersById.get(row.editedBy) ?? null;
}

function versionLocaleView(
  row: typeof lessonContents.$inferSelect,
  objectiveCount: number,
  usersById: Map<string, { id: string; name: string; email: string }>,
): LessonEditorVersionLocale {
  return {
    id: row.id,
    locale: row.locale,
    version: row.version,
    content: contentFromRow(row, objectiveCount),
    trust: row.trust,
    status: row.status,
    source: row.source,
    editedBy: row.editedBy,
    editor: editorUserSummary(row, usersById),
    note: row.note,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function draftLocaleView(
  row: typeof lessonContents.$inferSelect,
  objectiveCount: number,
): LessonEditorDraftView {
  return {
    id: row.id,
    locale: row.locale,
    version: row.version,
    content: contentFromRow(row, objectiveCount),
    trust: row.trust,
    status: row.status,
    source: row.source,
    editedBy: row.editedBy,
    note: row.note,
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function fetchUsersByIds(
  db: Db,
  ids: readonly (string | null)[],
): Promise<Map<string, { id: string; name: string; email: string }>> {
  const unique = Array.from(new Set(ids.filter((id): id is string => Boolean(id))));
  const map = new Map<string, { id: string; name: string; email: string }>();
  for (const id of unique) {
    const [row] = await db
      .select({ id: user.id, name: user.name, email: user.email })
      .from(user)
      .where(eq(user.id, id))
      .limit(1);
    if (row) map.set(id, row);
  }
  return map;
}

async function resolveActorId(db: Db, options: LessonEditorServiceOptions): Promise<string | null> {
  const candidate = options.editorId ?? options.actorId ?? null;
  if (!candidate) return null;
  const [row] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.id, candidate))
    .limit(1);
  return row ? row.id : null;
}

function effectiveTrust(previous: TrustLevel | null | undefined): TrustLevel {
  if (!previous) return 'general_ai';
  return previous === 'expert' ? 'general_ai' : previous;
}

export async function getEditableLesson(
  slug: string,
  optionsOrDb?: LessonEditorServiceOptions | Db | null,
): Promise<LessonEditorLessonData> {
  const options = normalizeOptions(optionsOrDb);
  const db = await resolveDb(options);
  const bundle = await loadLessonBundle(db, slug);
  const draftMeta =
    readDraftMeta(bundle.draftByLocale.en) ?? readDraftMeta(bundle.draftByLocale.ar);
  const title = draftMeta?.title ?? bundle.title;
  const objectives = draftMeta?.objectives ?? bundle.objectives;
  const objectiveCount = objectives.length;

  const publishedContent = {
    en: contentFromRow(bundle.latestByLocale.en, objectiveCount),
    ar: contentFromRow(bundle.latestByLocale.ar, objectiveCount),
  };
  const drafts = {
    en: bundle.draftByLocale.en ? draftLocaleView(bundle.draftByLocale.en, objectiveCount) : null,
    ar: bundle.draftByLocale.ar ? draftLocaleView(bundle.draftByLocale.ar, objectiveCount) : null,
  };
  const userRows = Array.from(
    new Map(
      [bundle.latestByLocale.en, bundle.latestByLocale.ar, bundle.draftByLocale.en, bundle.draftByLocale.ar]
        .filter((row): row is typeof lessonContents.$inferSelect => row !== null)
        .flatMap((row) => (row.editedBy ? [row.editedBy] : []))
        .map((id) => [id, id]),
    ).values(),
  );
  const usersById = new Map<string, { id: string; name: string; email: string }>();
  for (const id of userRows) {
    const [row] = await db
      .select({ id: user.id, name: user.name, email: user.email })
      .from(user)
      .where(eq(user.id, id))
      .limit(1);
    if (row) usersById.set(id, row);
  }

  const latest = {
    en: bundle.latestByLocale.en
      ? versionLocaleView(bundle.latestByLocale.en, objectiveCount, usersById)
      : null,
    ar: bundle.latestByLocale.ar
      ? versionLocaleView(bundle.latestByLocale.ar, objectiveCount, usersById)
      : null,
  };
  const lesson = {
    id: bundle.lessonRow.id,
    slug: bundle.lessonRow.slug,
    title,
    objectives,
    courseId: bundle.lessonRow.courseId,
    sort: bundle.lessonRow.sort,
    requires: bundle.requires,
    minutes: bundle.lessonRow.minutes ?? null,
  };
  const course = {
    id: bundle.courseRow.id,
    slug: bundle.courseRow.slug,
    title: parseLessonTitle(bundle.courseRow.title),
    categorySlug: bundle.courseRow.categorySlug,
    level: bundle.courseRow.level,
  };

  return {
    slug: bundle.lessonRow.slug,
    lessonId: bundle.lessonRow.id,
    title,
    objectives,
    objectivesByLocale: localizedObjectivesToColumns(objectives),
    course,
    content: publishedContent,
    contents: publishedContent,
    en: publishedContent.en,
    ar: publishedContent.ar,
    drafts,
    draft: drafts,
    latest,
    versions: {
      en: bundle.latestByLocale.en?.version ?? null,
      ar: bundle.latestByLocale.ar?.version ?? null,
    },
    trust: {
      en: bundle.latestByLocale.en?.trust ?? null,
      ar: bundle.latestByLocale.ar?.trust ?? null,
    },
    lesson,
  };
}

function fallbackForDraft(bundle: LessonBundle): {
  title: LocalizedText;
  objectives: LocalizedText[];
  content: { en: LessonContent; ar: LessonContent };
  note: string | null;
} {
  const draftMeta =
    readDraftMeta(bundle.draftByLocale.en) ?? readDraftMeta(bundle.draftByLocale.ar);
  const title = draftMeta?.title ?? bundle.title;
  const objectives = draftMeta?.objectives ?? bundle.objectives;
  const objectiveCount = objectives.length;
  const draftContent = {
    en: contentFromRow(bundle.draftByLocale.en ?? bundle.latestByLocale.en, objectiveCount),
    ar: contentFromRow(bundle.draftByLocale.ar ?? bundle.latestByLocale.ar, objectiveCount),
  };
  return {
    title,
    objectives,
    content: draftContent,
    note: bundle.draftByLocale.en?.note ?? bundle.draftByLocale.ar?.note ?? null,
  };
}

export async function saveLessonDraft(
  slug: string,
  input: unknown,
  actorOrOptions?: string | LessonEditorServiceOptions | Db | null,
  dbOrOptions?: Db | LessonEditorServiceOptions | null,
): Promise<LessonEditorSaveResult> {
  const options = normalizeOptions(actorOrOptions, dbOrOptions);
  const db = await resolveDb(options);
  const bundle = await loadLessonBundle(db, slug);
  const fallback = fallbackForDraft(bundle);
  if (options.note !== undefined) fallback.note = options.note;
  const normalized = normalizeEditorInput(input, fallback);
  const note = validateNote(normalized.note);
  const editedBy = await resolveActorId(db, options);
  const now = new Date();
  const objectiveCount = normalized.objectives.length;

  await db.transaction(async (tx) => {
    for (const locale of LOCALES) {
      const previous = bundle.latestByLocale[locale];
      const trust = effectiveTrust(previous?.trust);
      const record = {
        ...(normalized.content[locale] as unknown as Record<string, unknown>),
        [DRAFT_META_KEY]: {
          title: normalized.title,
          objectives: normalized.objectives,
        },
      };
      const existingDraft = bundle.draftByLocale[locale];
      if (existingDraft) {
        await tx
          .update(lessonContents)
          .set({
            content: record,
            trust,
            status: 'draft',
            source: 'admin',
            editedBy,
            note,
            updatedAt: now,
          })
          .where(eq(lessonContents.id, existingDraft.id));
      } else {
        await tx
          .insert(lessonContents)
          .values({
            id: crypto.randomUUID(),
            lessonId: bundle.lessonRow.id,
            locale,
            version: 0,
            content: record,
            trust,
            status: 'draft',
            source: 'admin',
            editedBy,
            note,
            createdAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [
              lessonContents.lessonId,
              lessonContents.locale,
              lessonContents.version,
            ],
            set: {
              content: record,
              trust,
              status: 'draft',
              source: 'admin',
              editedBy,
              note,
              updatedAt: now,
            },
          });
      }
    }
  });

  const draftRows = await db
    .select()
    .from(lessonContents)
    .where(and(eq(lessonContents.lessonId, bundle.lessonRow.id), eq(lessonContents.status, 'draft')));
  const enDraftRow = draftRows.find((row) => row.locale === 'en') ?? null;
  const arDraftRow = draftRows.find((row) => row.locale === 'ar') ?? null;
  const emptyDraft = (locale: LessonEditorLocale): LessonEditorDraftView => ({
    id: '',
    locale,
    version: 0,
    content: contentFromRow(null, objectiveCount),
    trust: 'general_ai',
    status: 'draft',
    source: 'admin',
    editedBy,
    note,
    updatedAt: now.toISOString(),
  });
  const drafts = {
    en: enDraftRow ? draftLocaleView(enDraftRow, objectiveCount) : emptyDraft('en'),
    ar: arDraftRow ? draftLocaleView(arDraftRow, objectiveCount) : emptyDraft('ar'),
  };
  return {
    slug,
    status: 'draft',
    drafts,
    content: normalized.content,
    title: normalized.title,
    objectives: normalized.objectives,
    note,
  };
}

type CreateVersionInput = {
  bundle: LessonBundle;
  content: { en: LessonContent; ar: LessonContent };
  title: LocalizedText;
  objectives: LocalizedText[];
  source: LessonContentSource;
  editedBy: string | null;
  note: string | null;
  action: 'lesson.publish' | 'lesson.restore';
  auditExtra?: Record<string, unknown>;
  updateLessonRow: boolean;
  clearDrafts: boolean;
};

async function createPublishedVersion(
  db: Db,
  input: CreateVersionInput,
): Promise<{
  version: number;
  rows: { en: typeof lessonContents.$inferSelect; ar: typeof lessonContents.$inferSelect };
  trust: { en: TrustLevel; ar: TrustLevel };
}> {
  const now = new Date();
  const objectiveCount = input.objectives.length;
  const trust = {
    en: effectiveTrust(input.bundle.latestByLocale.en?.trust),
    ar: effectiveTrust(input.bundle.latestByLocale.ar?.trust),
  };

  const outcome = await db.transaction(async (tx) => {
    const versionRows = await tx
      .select({ version: lessonContents.version })
      .from(lessonContents)
      .where(eq(lessonContents.lessonId, input.bundle.lessonRow.id));
    const maxVersion = versionRows.reduce(
      (highest, row) => (row.version > highest ? row.version : highest),
      0,
    );
    const nextVersion = maxVersion + 1;

    if (input.updateLessonRow) {
      await tx
        .update(lessons)
        .set({ title: input.title, objectives: input.objectives, updatedAt: now })
        .where(eq(lessons.id, input.bundle.lessonRow.id));
    }
    if (input.clearDrafts) {
      await tx
        .delete(lessonContents)
        .where(
          and(
            eq(lessonContents.lessonId, input.bundle.lessonRow.id),
            eq(lessonContents.status, 'draft'),
          ),
        );
    }

    const enInserted = await tx
      .insert(lessonContents)
      .values({
        id: crypto.randomUUID(),
        lessonId: input.bundle.lessonRow.id,
        locale: 'en',
        version: nextVersion,
        content: input.content.en as unknown as Record<string, unknown>,
        trust: trust.en,
        status: 'published',
        source: input.source,
        editedBy: input.editedBy,
        note: input.note,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    const arInserted = await tx
      .insert(lessonContents)
      .values({
        id: crypto.randomUUID(),
        lessonId: input.bundle.lessonRow.id,
        locale: 'ar',
        version: nextVersion,
        content: input.content.ar as unknown as Record<string, unknown>,
        trust: trust.ar,
        status: 'published',
        source: input.source,
        editedBy: input.editedBy,
        note: input.note,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    const enRow = enInserted[0];
    const arRow = arInserted[0];
    if (!enRow || !arRow) throw new AppError('internal', 500);

    return { version: nextVersion, enRow, arRow };
  });

  for (const locale of LOCALES) {
    await audit(
      {
        actorId: input.editedBy,
        action: input.action,
        target: input.bundle.lessonRow.slug,
        data: {
          locale,
          version: outcome.version,
          ...(input.note ? { note: input.note } : {}),
          ...(input.auditExtra ?? {}),
        },
      },
      db,
    );
  }
  void objectiveCount;
  return {
    version: outcome.version,
    rows: { en: outcome.enRow, ar: outcome.arRow },
    trust,
  };
}

export async function publishLesson(
  slug: string,
  input: unknown,
  actorOrOptions?: string | LessonEditorServiceOptions | Db | null,
  dbOrOptions?: Db | LessonEditorServiceOptions | null,
): Promise<LessonEditorPublishResult> {
  const options = normalizeOptions(actorOrOptions, dbOrOptions);
  const db = await resolveDb(options);
  const bundle = await loadLessonBundle(db, slug);
  const fallback = fallbackForDraft(bundle);
  if (options.note !== undefined) fallback.note = options.note;
  const normalized = normalizeEditorInput(input, fallback);
  const note = validateNote(normalized.note);

  const validation = validateLessonEditorContent(
    normalized.title,
    normalized.objectives,
    normalized.content,
    {
      categorySlug: bundle.courseRow.categorySlug,
      moduleTitle: parseLessonTitle(bundle.courseRow.title),
      level: bundle.courseRow.level,
      requires: bundle.requires,
      previousContent:
        bundle.latestByLocale.en || bundle.latestByLocale.ar
          ? {
              en: contentFromRow(bundle.latestByLocale.en, bundle.objectives.length),
              ar: contentFromRow(bundle.latestByLocale.ar, bundle.objectives.length),
            }
          : null,
    },
  );
  if (!validation.ok) {
    throw new AppError('bad_request', 400, {
      fields: validation.errors,
      errors: validation.errors,
      warnings: validation.warnings,
      errorCount: validation.errors.length,
      warningCount: validation.warnings.length,
    });
  }

  const editedBy = await resolveActorId(db, options);
  const source: LessonContentSource = 'admin';
  const outcome = await createPublishedVersion(db, {
    bundle,
    content: normalized.content,
    title: normalized.title,
    objectives: normalized.objectives,
    source,
    editedBy,
    note,
    action: 'lesson.publish',
    updateLessonRow: true,
    clearDrafts: true,
  });
  const usersById = await fetchUsersByIds(db, [editedBy]);
  const published = {
    en: versionLocaleView(outcome.rows.en, normalized.objectives.length, usersById),
    ar: versionLocaleView(outcome.rows.ar, normalized.objectives.length, usersById),
  };
  return {
    slug,
    version: outcome.version,
    versions: { en: outcome.version, ar: outcome.version },
    source,
    trust: outcome.trust,
    note,
    publishedAt: outcome.rows.en.createdAt.toISOString(),
    warnings: validation.warnings,
    published,
    content: normalized.content,
  };
}

export async function restoreLessonVersion(
  slug: string,
  versionInput: number | string,
  actorOrOptions?: string | LessonEditorServiceOptions | Db | null,
  dbOrOptions?: Db | LessonEditorServiceOptions | null,
): Promise<LessonEditorPublishResult & { restoredVersion: number }> {
  const version = typeof versionInput === 'string' ? Number(versionInput) : versionInput;
  if (!Number.isInteger(version) || version < 1) {
    throw new AppError('bad_request', 400, {
      fields: [
        {
          path: 'version',
          field: 'version',
          code: 'version_invalid',
          message: 'version: Choose a valid version number.',
        },
      ],
    });
  }
  const options = normalizeOptions(actorOrOptions, dbOrOptions);
  const db = await resolveDb(options);
  const bundle = await loadLessonBundle(db, slug);
  const objectiveCount = bundle.objectives.length;

  const versionRows = await db
    .select()
    .from(lessonContents)
    .where(
      and(
        eq(lessonContents.lessonId, bundle.lessonRow.id),
        eq(lessonContents.status, 'published'),
        eq(lessonContents.version, version),
      ),
    );
  const enRow = versionRows.find((row) => row.locale === 'en') ?? null;
  const arRow = versionRows.find((row) => row.locale === 'ar') ?? null;
  if (!enRow && !arRow) {
    throw new AppError('not_found', 404, { version });
  }
  const content = {
    en: enRow
      ? contentFromRow(enRow, objectiveCount)
      : contentFromRow(bundle.latestByLocale.en, objectiveCount),
    ar: arRow
      ? contentFromRow(arRow, objectiveCount)
      : contentFromRow(bundle.latestByLocale.ar, objectiveCount),
  };
  const editedBy = await resolveActorId(db, options);
  const requestedNote = typeof options.note === 'string' ? options.note.trim() : '';
  const note = requestedNote.length > 0
    ? validateNote(requestedNote)
    : `Restored version ${version}`;
  const outcome = await createPublishedVersion(db, {
    bundle,
    content,
    title: bundle.title,
    objectives: bundle.objectives,
    source: 'admin',
    editedBy,
    note,
    action: 'lesson.restore',
    auditExtra: { restoredVersion: version },
    updateLessonRow: false,
    clearDrafts: true,
  });
  const usersById = await fetchUsersByIds(db, [editedBy]);
  const published = {
    en: versionLocaleView(outcome.rows.en, objectiveCount, usersById),
    ar: versionLocaleView(outcome.rows.ar, objectiveCount, usersById),
  };
  return {
    slug,
    version: outcome.version,
    versions: { en: outcome.version, ar: outcome.version },
    source: 'admin',
    trust: outcome.trust,
    note,
    publishedAt: outcome.rows.en.createdAt.toISOString(),
    warnings: [],
    published,
    content,
    restoredVersion: version,
  };
}

export async function listLessonVersions(
  slug: string,
  optionsOrDb?: LessonEditorServiceOptions | Db | null,
): Promise<LessonVersionSummary[]> {
  const options = normalizeOptions(optionsOrDb);
  const db = await resolveDb(options);
  const bundle = await loadLessonBundle(db, slug);
  const objectiveCount = bundle.objectives.length;
  const rows = await db
    .select()
    .from(lessonContents)
    .where(
      and(
        eq(lessonContents.lessonId, bundle.lessonRow.id),
        eq(lessonContents.status, 'published'),
      ),
    )
    .orderBy(desc(lessonContents.version), asc(lessonContents.locale));
  if (rows.length === 0) return [];

  const usersById = await fetchUsersByIds(
    db,
    rows.map((row) => row.editedBy),
  );
  const byVersion = new Map<number, typeof rows>();
  for (const row of rows) {
    const list = byVersion.get(row.version) ?? [];
    list.push(row);
    byVersion.set(row.version, list);
  }
  return Array.from(byVersion.entries())
    .sort(([left], [right]) => right - left)
    .map(([version, entries]) => {
      const enEntry = entries.find((row) => row.locale === 'en') ?? null;
      const arEntry = entries.find((row) => row.locale === 'ar') ?? null;
      const representative = enEntry ?? arEntry;
      const en = enEntry ? versionLocaleView(enEntry, objectiveCount, usersById) : null;
      const ar = arEntry ? versionLocaleView(arEntry, objectiveCount, usersById) : null;
      const editorId = enEntry?.editedBy ?? arEntry?.editedBy ?? representative?.editedBy ?? null;
      const rowWithEditor = enEntry?.editedBy || arEntry?.editedBy ? enEntry ?? arEntry : representative;
      return {
        version,
        createdAt: (enEntry ?? arEntry ?? entries[0])!.createdAt.toISOString(),
        updatedAt: (enEntry ?? arEntry ?? entries[0])!.updatedAt.toISOString(),
        editedBy: editorId,
        editor: editorId ? usersById.get(editorId) ?? null : null,
        source: rowWithEditor!.source,
        note: enEntry?.note ?? arEntry?.note ?? representative!.note,
        trust: representative!.trust,
        status: representative!.status,
        en,
        ar,
        locales: { en, ar },
        content: {
          en: en?.content ?? null,
          ar: ar?.content ?? null,
        },
      };
    });
}

export async function listMissingPictures(
  optionsOrDb?: ListMissingPicturesOptions | Db | null,
): Promise<MissingPicturesResult> {
  let options: ListMissingPicturesOptions = {};
  if (isDbLike(optionsOrDb)) {
    options = { db: optionsOrDb };
  } else if (isRecord(optionsOrDb)) {
    options = {
      db: isDbLike(optionsOrDb.db) ? optionsOrDb.db : undefined,
      locale:
        optionsOrDb.locale === 'ar' || optionsOrDb.locale === 'en'
          ? optionsOrDb.locale
          : undefined,
      field: typeof optionsOrDb.field === 'string' ? optionsOrDb.field : null,
      page:
        typeof optionsOrDb.page === 'number' && Number.isFinite(optionsOrDb.page)
          ? Math.max(1, Math.trunc(optionsOrDb.page))
          : 1,
      pageSize:
        typeof optionsOrDb.pageSize === 'number' && Number.isFinite(optionsOrDb.pageSize)
          ? Math.max(1, Math.min(200, Math.trunc(optionsOrDb.pageSize)))
          : 50,
    };
  }
  const db = options.db ?? (await getDb());
  const locale: LessonEditorLocale = options.locale ?? 'en';
  const fieldFilter = options.field && options.field.trim().length > 0 ? options.field.trim() : null;
  const page = options.page ?? 1;
  const pageSize = options.pageSize ?? 50;

  const [lessonRows, courseRows, categoryRows, contentRows] = await Promise.all([
    db.select().from(lessons).orderBy(asc(lessons.sort), asc(lessons.slug)),
    db.select().from(courses).orderBy(asc(courses.level), asc(courses.sort), asc(courses.slug)),
    db.select().from(categories).orderBy(asc(categories.sort), asc(categories.slug)),
    db
      .select({
        lessonId: lessonContents.lessonId,
        locale: lessonContents.locale,
        version: lessonContents.version,
        content: lessonContents.content,
      })
      .from(lessonContents)
      .where(eq(lessonContents.status, 'published'))
      .orderBy(desc(lessonContents.version), desc(lessonContents.updatedAt)),
  ]);

  const courseById = new Map(courseRows.map((row) => [row.id, row]));
  const categoryBySlug = new Map(categoryRows.map((row) => [row.slug, row]));
  const latestRows = new Map<string, { locale: LessonEditorLocale; content: Record<string, unknown> }>();
  for (const row of contentRows) {
    const key = `${row.lessonId}:${row.locale}`;
    if (!latestRows.has(key)) {
      latestRows.set(key, { locale: row.locale, content: row.content });
    }
  }

  type CollectedItem = LessonMissingPictureItem & {
    sortKey: string;
    sortField: string;
    sortCourse: string;
    sortLesson: string;
  };
  const allItems: CollectedItem[] = [];
  let totalPictures = 0;
  let addedPictures = 0;
  const fieldCounts = new Map<string, { missing: number; total: number }>();

  for (const lessonRow of lessonRows) {
    const courseRow = courseById.get(lessonRow.courseId);
    if (!courseRow) continue;
    const enRow = latestRows.get(`${lessonRow.id}:en`);
    const arRow = latestRows.get(`${lessonRow.id}:ar`);
    if (!enRow && !arRow) continue;
    const objectiveCount = parseLessonObjectives(lessonRow.objectives).length;
    const selectedRow = (locale === 'ar' ? arRow : enRow) ?? enRow ?? arRow;
    if (!selectedRow) continue;
    const selectedContent = parseStoredContent(
      selectedRow.content,
      emptyContentForObjectives(objectiveCount),
    );
    const enContent = enRow
      ? parseStoredContent(enRow.content, emptyContentForObjectives(objectiveCount))
      : selectedContent;
    const arContent = arRow
      ? parseStoredContent(arRow.content, emptyContentForObjectives(objectiveCount))
      : selectedContent;
    const selectedEntries = collectPictureEntries(selectedContent);
    const enEntries = new Map(collectPictureEntries(enContent).map((entry) => [entry.slot, entry]));
    const arEntries = new Map(collectPictureEntries(arContent).map((entry) => [entry.slot, entry]));
    const categoryRow = categoryBySlug.get(courseRow.categorySlug);
    const fieldName: LocalizedText = categoryRow
      ? parseLessonTitle(categoryRow.name)
      : { en: courseRow.categorySlug, ar: courseRow.categorySlug };
    const lessonTitle = parseLessonTitle(lessonRow.title);
    const courseTitle = parseLessonTitle(courseRow.title);

    totalPictures += selectedEntries.length;
    const fieldStats = fieldCounts.get(courseRow.categorySlug) ?? { missing: 0, total: 0 };
    fieldStats.total += selectedEntries.length;

    for (const entry of selectedEntries) {
      const isFilled =
        typeof entry.picture.uploadId === 'string' &&
        entry.picture.uploadId.trim().length > 0;
      if (isFilled) {
        addedPictures += 1;
        continue;
      }
      fieldStats.missing += 1;
      const enEntry = enEntries.get(entry.slot);
      const arEntry = arEntries.get(entry.slot);
      const briefs = {
        en: enEntry?.picture.brief ?? entry.picture.brief,
        ar: arEntry?.picture.brief ?? entry.picture.brief,
      };
      const altTexts = {
        en: enEntry?.picture.alt ?? entry.picture.alt,
        ar: arEntry?.picture.alt ?? entry.picture.alt,
      };
      const item: CollectedItem = {
        slot: entry.slot,
        path: entry.path,
        kind: entry.kind,
        blockIndex: entry.blockIndex,
        blockType: entry.blockType,
        step: entry.step,
        field: { slug: courseRow.categorySlug, name: fieldName },
        course: {
          id: courseRow.id,
          slug: courseRow.slug,
          title: courseTitle,
          level: courseRow.level,
        },
        lesson: {
          id: lessonRow.id,
          slug: lessonRow.slug,
          title: lessonTitle,
          objectives: parseLessonObjectives(lessonRow.objectives),
        },
        locale,
        brief: briefs[locale] || briefs[locale === 'en' ? 'ar' : 'en'],
        alt: altTexts[locale] || altTexts[locale === 'en' ? 'ar' : 'en'],
        briefs,
        altTexts,
        sortKey: `${entry.blockIndex}:${entry.step === null ? -1 : entry.step}:${entry.slot}`,
        sortField: `${fieldName[locale]}:${courseRow.categorySlug}`,
        sortCourse: `${String(courseRow.level).padStart(2, '0')}:${courseRow.slug}`,
        sortLesson: `${String(lessonRow.sort).padStart(4, '0')}:${lessonRow.slug}`,
      };
      allItems.push(item);
    }
    fieldCounts.set(courseRow.categorySlug, fieldStats);
  }

  const filtered = allItems.filter(
    (item) => !fieldFilter || item.field.slug === fieldFilter,
  );
  filtered.sort((left, right) => {
    return (
      left.sortField.localeCompare(right.sortField) ||
      left.sortCourse.localeCompare(right.sortCourse) ||
      left.sortLesson.localeCompare(right.sortLesson) ||
      left.sortKey.localeCompare(right.sortKey)
    );
  });

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const pageItems: LessonMissingPictureItem[] = filtered
    .slice(start, start + pageSize)
    .map((item) => {
      const {
        sortKey: _sortKey,
        sortField: _sortField,
        sortCourse: _sortCourse,
        sortLesson: _sortLesson,
        ...clean
      } = item;
      return clean;
    });

  const groups: MissingPicturesResult['groups'] = [];
  for (const item of pageItems) {
    let fieldGroup = groups.find((group) => group.field.slug === item.field.slug);
    if (!fieldGroup) {
      fieldGroup = { field: item.field, courses: [] };
      groups.push(fieldGroup);
    }
    let courseGroup = fieldGroup.courses.find((entry) => entry.course.id === item.course.id);
    if (!courseGroup) {
      courseGroup = { course: item.course, lessons: [] };
      fieldGroup.courses.push(courseGroup);
    }
    let lessonGroup = courseGroup.lessons.find((entry) => entry.lesson.id === item.lesson.id);
    if (!lessonGroup) {
      lessonGroup = { lesson: item.lesson, items: [] };
      courseGroup.lessons.push(lessonGroup);
    }
    lessonGroup.items.push(item);
  }

  const fields: MissingPicturesFieldCount[] = categoryRows
    .filter((row) => fieldCounts.has(row.slug) || row.slug === fieldFilter)
    .map((row) => ({
      slug: row.slug,
      name: parseLessonTitle(row.name),
      missing: fieldCounts.get(row.slug)?.missing ?? 0,
      total: fieldCounts.get(row.slug)?.total ?? 0,
    }));

  const result = [...pageItems] as MissingPicturesResult;
  Object.assign(result, {
    items: [...pageItems],
    totalPictures,
    addedPictures,
    missingPictures: Math.max(0, totalPictures - addedPictures),
    filteredPictures: allItems.length,
    filteredMissingPictures: totalFiltered,
    page: safePage,
    pageSize,
    totalPages,
    field: fieldFilter,
    locale,
    groups,
    fields,
  });
  return result;
}

export async function attachLessonPicture(
  slug: string,
  slot: string | {
    kind?: 'image' | 'step' | 'steps' | 'order';
    blockIndex: number;
    step?: number;
    pictureIndex?: number;
    path?: string;
  },
  uploadId: string,
  credit: PictureCredit,
  actorOrOptions?: string | LessonEditorServiceOptions | Db | null,
  dbOrOptions?: Db | LessonEditorServiceOptions | null,
): Promise<LessonEditorPublishResult & {
  slot: string;
  uploadId: string;
  credit: PictureCredit;
}> {
  if (!PICTURE_CREDITS_SET.has(credit)) {
    throw new AppError('bad_request', 400, {
      fields: [
        {
          path: 'credit',
          field: 'credit',
          code: 'credit_invalid',
          message: 'credit: Choose Photo, Drawing or AI illustration.',
        },
      ],
    });
  }
  const upload = typeof uploadId === 'string' ? uploadId.trim() : '';
  if (!upload) {
    throw new AppError('bad_request', 400, {
      fields: [
        {
          path: 'uploadId',
          field: 'uploadId',
          code: 'upload_required',
          message: 'uploadId: Upload a picture first.',
        },
      ],
    });
  }
  const parsedSlot = parsePictureSlot(slot);
  if (!parsedSlot) {
    throw new AppError('bad_request', 400, {
      fields: [
        {
          path: 'slot',
          field: 'slot',
          code: 'slot_invalid',
          message: 'slot: This picture place is not valid.',
        },
      ],
    });
  }
  const options = normalizeOptions(actorOrOptions, dbOrOptions);
  const db = await resolveDb(options);
  const bundle = await loadLessonBundle(db, slug);
  const editedBy = await resolveActorId(db, options);
  const [uploadRow] = await db
    .select({ id: uploads.id, kind: uploads.kind, userId: uploads.userId })
    .from(uploads)
    .where(eq(uploads.id, upload))
    .limit(1);
  if (!uploadRow) throw new AppError('not_found', 404);
  if (editedBy && uploadRow.userId !== editedBy) {
    throw new AppError('not_found', 404);
  }
  if (uploadRow.kind !== 'image') {
    throw new AppError('bad_request', 400, {
      fields: [
        {
          path: 'uploadId',
          field: 'uploadId',
          code: 'upload_not_image',
          message: 'uploadId: Choose an image file.',
        },
      ],
    });
  }

  const objectiveCount = bundle.objectives.length;
  const latestEn = contentFromRow(bundle.latestByLocale.en, objectiveCount);
  const latestAr = contentFromRow(bundle.latestByLocale.ar, objectiveCount);
  const currentContent = {
    en: bundle.latestByLocale.en ? latestEn : latestAr,
    ar: bundle.latestByLocale.ar ? latestAr : latestEn,
  };
  const updatePicture = (picture: Picture): Picture => ({
    ...picture,
    uploadId: upload,
    credit,
  });
  // Resolve a content-path slot to the shared step number using the English
  // content, so reordered picture arrays in Arabic still receive the same
  // step's picture.
  const enFound = findPictureInContent(currentContent.en, parsedSlot);
  const targetSlot =
    enFound && enFound.step !== null
      ? {
          kind: 'step' as const,
          blockIndex: parsedSlot.blockIndex,
          step: enFound.step,
          pictureIndex: null,
        }
      : parsedSlot;
  const updatedEn = setPictureInContent(currentContent.en, targetSlot, updatePicture);
  const updatedAr = setPictureInContent(currentContent.ar, targetSlot, updatePicture);
  if (!updatedEn || !updatedAr) {
    throw new AppError('not_found', 404, {
      fields: [
        {
          path: 'slot',
          field: 'slot',
          code: 'slot_missing',
          message: 'slot: This picture place was not found in the lesson.',
        },
      ],
      slot: typeof slot === 'string' ? slot : parsedSlot,
    });
  }
  const canonicalSlot =
    canonicalPictureSlotFromContent(updatedEn, targetSlot) ??
    canonicalPictureSlotFromContent(updatedAr, targetSlot) ??
    (typeof slot === 'string' ? slot : '');

  const validation = validateLessonEditorContent(
    bundle.title,
    bundle.objectives,
    { en: updatedEn, ar: updatedAr },
    {
      categorySlug: bundle.courseRow.categorySlug,
      moduleTitle: parseLessonTitle(bundle.courseRow.title),
      level: bundle.courseRow.level,
      requires: bundle.requires,
      previousContent: { en: latestEn, ar: latestAr },
    },
  );
  if (!validation.ok) {
    throw new AppError('bad_request', 400, {
      fields: validation.errors,
      errors: validation.errors,
      warnings: validation.warnings,
      errorCount: validation.errors.length,
      warningCount: validation.warnings.length,
    });
  }

  const source: LessonContentSource = options.source ?? 'admin';
  const note = validateNote(options.note ?? null);
  const outcome = await createPublishedVersion(db, {
    bundle,
    content: { en: updatedEn, ar: updatedAr },
    title: bundle.title,
    objectives: bundle.objectives,
    source,
    editedBy,
    note,
    action: 'lesson.publish',
    auditExtra: {
      picture: {
        slot: canonicalSlot,
        uploadId: upload,
        credit,
      },
    },
    updateLessonRow: false,
    clearDrafts: false,
  });
  const usersById = await fetchUsersByIds(db, [editedBy]);
  const published = {
    en: versionLocaleView(outcome.rows.en, objectiveCount, usersById),
    ar: versionLocaleView(outcome.rows.ar, objectiveCount, usersById),
  };
  return {
    slug,
    version: outcome.version,
    versions: { en: outcome.version, ar: outcome.version },
    source,
    trust: outcome.trust,
    note,
    publishedAt: outcome.rows.en.createdAt.toISOString(),
    warnings: validation.warnings,
    published,
    content: { en: updatedEn, ar: updatedAr },
    slot: canonicalSlot,
    uploadId: upload,
    credit,
  };
}

const PICTURE_CREDITS_SET = new Set<PictureCredit>([
  'photo',
  'drawing',
  'ai_illustration',
]);
