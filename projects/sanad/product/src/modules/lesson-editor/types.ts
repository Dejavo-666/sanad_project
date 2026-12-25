// Pure lesson editor types and schemas shared by server services, API routes and client components.
import { z } from '@/lib/zod';
import type {
  LessonContentSource,
  LessonContentStatus,
  LocaleCode,
  LocalizedText,
  TrustLevel,
} from '@/db/schema';
import type {
  Block,
  LessonContent,
  LessonExercise,
  Picture,
  PictureCredit,
  QuizQuestion,
} from '@/modules/academy/types';

export type LessonEditorLocale = LocaleCode;

export type LessonEditorBlockType =
  | 'text'
  | 'steps'
  | 'order'
  | 'warning'
  | 'compare'
  | 'terms'
  | 'image'
  | 'video';

export const EDITOR_ADDABLE_BLOCK_TYPES: readonly LessonEditorBlockType[] = [
  'text',
  'steps',
  'order',
  'warning',
  'compare',
  'terms',
  'image',
  'video',
];

export type LessonEditorIssue = {
  severity: 'error' | 'warning';
  path: string;
  field: string;
  locale?: LessonEditorLocale;
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

export type LessonEditorValidationResult = {
  ok: boolean;
  errors: LessonEditorIssue[];
  warnings: LessonEditorIssue[];
};

export type LessonEditorDraftView = {
  id: string;
  locale: LessonEditorLocale;
  version: number;
  content: LessonContent;
  trust: TrustLevel;
  status: LessonContentStatus;
  source: LessonContentSource;
  editedBy: string | null;
  note: string | null;
  updatedAt: string;
};

export type LessonEditorVersionLocale = {
  id: string;
  locale: LessonEditorLocale;
  version: number;
  content: LessonContent;
  trust: TrustLevel;
  status: LessonContentStatus;
  source: LessonContentSource;
  editedBy: string | null;
  editor: { id: string; name: string; email: string } | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
};

export type LessonVersionSummary = {
  version: number;
  createdAt: string;
  updatedAt: string;
  editedBy: string | null;
  editor: { id: string; name: string; email: string } | null;
  source: LessonContentSource;
  note: string | null;
  trust: TrustLevel;
  status: LessonContentStatus;
  en: LessonEditorVersionLocale | null;
  ar: LessonEditorVersionLocale | null;
  locales: {
    en: LessonEditorVersionLocale | null;
    ar: LessonEditorVersionLocale | null;
  };
  content: {
    en: LessonContent | null;
    ar: LessonContent | null;
  };
};

export type LessonEditorCourseInfo = {
  id: string;
  slug: string;
  title: LocalizedText;
  categorySlug: string;
  level: number;
};

export type LessonEditorLessonData = {
  slug: string;
  lessonId: string;
  title: LocalizedText;
  objectives: LocalizedText[];
  objectivesByLocale: { en: string[]; ar: string[] };
  course: LessonEditorCourseInfo;
  content: { en: LessonContent; ar: LessonContent };
  contents: { en: LessonContent; ar: LessonContent };
  en: LessonContent;
  ar: LessonContent;
  drafts: { en: LessonEditorDraftView | null; ar: LessonEditorDraftView | null };
  draft: { en: LessonEditorDraftView | null; ar: LessonEditorDraftView | null };
  latest: {
    en: LessonEditorVersionLocale | null;
    ar: LessonEditorVersionLocale | null;
  };
  versions: { en: number | null; ar: number | null };
  trust: { en: TrustLevel | null; ar: TrustLevel | null };
  lesson: {
    id: string;
    slug: string;
    title: LocalizedText;
    objectives: LocalizedText[];
    courseId: string;
    sort: number;
    requires: string[];
    minutes: number | null;
  };
};

export type LessonEditorSaveResult = {
  slug: string;
  status: 'draft';
  drafts: { en: LessonEditorDraftView; ar: LessonEditorDraftView };
  content: { en: LessonContent; ar: LessonContent };
  title: LocalizedText;
  objectives: LocalizedText[];
  note: string | null;
};

export type LessonEditorPublishResult = {
  slug: string;
  version: number;
  versions: { en: number; ar: number };
  source: LessonContentSource;
  trust: { en: TrustLevel; ar: TrustLevel };
  note: string | null;
  publishedAt: string;
  warnings: LessonEditorIssue[];
  published: { en: LessonEditorVersionLocale; ar: LessonEditorVersionLocale };
  content: { en: LessonContent; ar: LessonContent };
};

export type LessonMissingPictureItem = {
  slot: string;
  path: string;
  kind: 'image' | 'step';
  blockIndex: number;
  blockType: 'image' | 'steps' | 'order';
  step: number | null;
  field: { slug: string; name: LocalizedText };
  course: { id: string; slug: string; title: LocalizedText; level: number };
  lesson: {
    id: string;
    slug: string;
    title: LocalizedText;
    objectives: LocalizedText[];
  };
  locale: LessonEditorLocale;
  brief: string;
  alt: string;
  briefs: { en: string; ar: string };
  altTexts: { en: string; ar: string };
};

export type MissingPicturesFieldCount = {
  slug: string;
  name: LocalizedText;
  missing: number;
  total: number;
};

export type MissingPicturesResult = LessonMissingPictureItem[] & {
  items: LessonMissingPictureItem[];
  totalPictures: number;
  addedPictures: number;
  missingPictures: number;
  filteredPictures: number;
  filteredMissingPictures: number;
  page: number;
  pageSize: number;
  totalPages: number;
  field: string | null;
  locale: LessonEditorLocale;
  groups: Array<{
    field: LessonMissingPictureItem['field'];
    courses: Array<{
      course: LessonMissingPictureItem['course'];
      lessons: Array<{
        lesson: LessonMissingPictureItem['lesson'];
        items: LessonMissingPictureItem[];
      }>;
    }>;
  }>;
  fields: MissingPicturesFieldCount[];
};

export type LessonEditorServiceOptions = {
  db?: import('@/db/client').Db;
  actorId?: string | null;
  editorId?: string | null;
  locale?: LessonEditorLocale;
  note?: string | null;
  source?: LessonContentSource;
};

export type ListMissingPicturesOptions = {
  db?: import('@/db/client').Db;
  locale?: LessonEditorLocale;
  field?: string | null;
  page?: number;
  pageSize?: number;
};

export type RestoreLessonOptions = LessonEditorServiceOptions & {
  note?: string | null;
};

export const lessonEditorSaveRequestSchema = z
  .object({
    action: z.string().optional(),
    publish: z.boolean().optional(),
    status: z.string().optional(),
    title: z.unknown().optional(),
    objectives: z.unknown().optional(),
    content: z.unknown().optional(),
    contents: z.unknown().optional(),
    en: z.unknown().optional(),
    ar: z.unknown().optional(),
    locales: z.unknown().optional(),
    note: z.unknown().optional(),
  })
  .passthrough();

export type LessonEditorSaveRequest = z.infer<typeof lessonEditorSaveRequestSchema>;

export const restoreLessonRequestSchema = z
  .object({
    version: z.coerce.number().int().min(1).optional(),
    versionNumber: z.coerce.number().int().min(1).optional(),
  })
  .refine((value) => value.version !== undefined || value.versionNumber !== undefined, {
    message: 'Version is required.',
  });

export const lessonPicturesQuerySchema = z
  .object({
    field: z
      .string()
      .trim()
      .max(120)
      .optional()
      .transform((value) => (value && value.length > 0 ? value : undefined)),
    page: z.coerce.number().int().min(1).max(100000).default(1),
    locale: z.enum(['en', 'ar']).optional(),
  })
  .strict();

export const attachLessonPictureRequestSchema = z
  .object({
    slug: z.string().trim().min(1).max(120).optional(),
    lessonSlug: z.string().trim().min(1).max(120).optional(),
    slot: z.union([
      z.string().trim().min(1).max(200),
      z.object({
        kind: z.enum(['image', 'step', 'steps', 'order']).optional(),
        blockIndex: z.number().int().min(0),
        step: z.number().int().min(0).optional(),
        pictureIndex: z.number().int().min(0).optional(),
        path: z.string().optional(),
      }),
    ]),
    uploadId: z.string().trim().min(1).max(200),
    credit: z.enum(['photo', 'drawing', 'ai_illustration']),
    note: z.string().max(200).optional(),
  })
  .refine((value) => Boolean(value.slug ?? value.lessonSlug), {
    message: 'Lesson slug is required.',
  });

export const PICTURE_CREDITS: readonly PictureCredit[] = [
  'photo',
  'drawing',
  'ai_illustration',
];

export const LOCALE_LABELS: Record<LessonEditorLocale, Record<LessonEditorLocale, string>> = {
  en: { en: 'English', ar: 'Arabic' },
  ar: { en: 'English', ar: 'Arabic' },
};

export function emptyPicture(): Picture {
  return { brief: '', alt: '' };
}

export function emptyExercise(): LessonExercise {
  return { title: '', steps: [''], doneWhen: '', safety: [] };
}

export function createEmptyLessonContent(
  objectiveCount = 0,
): LessonContent {
  return {
    minutes: 10,
    recap: '',
    objectiveBlocks: Array.from({ length: Math.max(0, objectiveCount) }, () => 0),
    intro: '',
    blocks: [],
    keyPoints: [''],
    exercise: emptyExercise(),
    quiz: [],
  };
}

export function createEmptyBlock(
  type: LessonEditorBlockType,
): Block {
  switch (type) {
    case 'text':
      return { type: 'text', heading: '', body: '' };
    case 'steps':
      return { type: 'steps', heading: '', items: [''], pictures: [] };
    case 'order':
      return { type: 'order', heading: '', items: [''], pictures: [] };
    case 'warning':
      return { type: 'warning', body: '' };
    case 'compare':
      return { type: 'compare', good: [''], bad: [''] };
    case 'terms':
      return {
        type: 'terms',
        items: [{ term: '', original: '', meaning: '' }],
      };
    case 'image':
      return {
        type: 'image',
        heading: '',
        picture: emptyPicture(),
        caption: '',
      };
    case 'video':
      return { type: 'video', uploadId: '', caption: '' };
  }
}

/**
 * Appends a new empty block to both language contents at once. The editor uses
 * this so a block added in one language immediately exists in the other.
 */
export function appendBlockInBothLanguages(
  content: { en: LessonContent; ar: LessonContent },
  type: LessonEditorBlockType,
): { en: LessonContent; ar: LessonContent } {
  return {
    en: { ...content.en, blocks: [...content.en.blocks, createEmptyBlock(type)] },
    ar: { ...content.ar, blocks: [...content.ar.blocks, createEmptyBlock(type)] },
  };
}

export function createEmptyQuizQuestion(index = 0): QuizQuestion {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return {
    id: `q-${index + 1}-${randomPart}`,
    question: '',
    options: ['', '', ''],
    answer: 0,
    explanation: '',
  };
}

export function cloneLessonContent(content: LessonContent): LessonContent {
  return JSON.parse(JSON.stringify(content)) as LessonContent;
}

export function cloneLocalizedText(value: LocalizedText): LocalizedText {
  return { en: value.en, ar: value.ar };
}

export function localizedObjectivesToColumns(
  objectives: readonly LocalizedText[],
): { en: string[]; ar: string[] } {
  return {
    en: objectives.map((item) => item.en),
    ar: objectives.map((item) => item.ar),
  };
}

export function columnsToLocalizedObjectives(columns: {
  en: readonly string[];
  ar: readonly string[];
}): LocalizedText[] {
  const length = Math.max(columns.en.length, columns.ar.length);
  return Array.from({ length }, (_, index) => ({
    en: columns.en[index] ?? '',
    ar: columns.ar[index] ?? '',
  }));
}

export function pictureSlotForImage(blockIndex: number): string {
  return `image:${blockIndex}`;
}

export function pictureSlotForStep(blockIndex: number, step: number): string {
  return `steps:${blockIndex}:${step}`;
}

export type ParsedPictureSlot = {
  kind: 'image' | 'step';
  blockIndex: number;
  step: number | null;
  pictureIndex: number | null;
};

/**
 * Accepts the canonical slot ids returned by listMissingPictures as well as
 * content-style paths so older links and scripts keep working.
 */
function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

export function parsePictureSlot(
  slot:
    | string
    | {
        kind?: 'image' | 'step' | 'steps' | 'order';
        blockIndex: number;
        step?: number;
        pictureIndex?: number;
        path?: string;
      },
): ParsedPictureSlot | null {
  if (typeof slot === 'object' && slot !== null) {
    const candidate = slot as unknown as Record<string, unknown>;
    const pathValue = typeof candidate.path === 'string' ? candidate.path : null;
    const blockIndex = candidate.blockIndex;
    if (!isNonNegativeInteger(blockIndex)) {
      return pathValue ? parsePictureSlot(pathValue) : null;
    }
    const kind = candidate.kind;
    const step = candidate.step;
    const pictureIndex = candidate.pictureIndex;
    if (kind === 'image') {
      return {
        kind: 'image',
        blockIndex,
        step: null,
        pictureIndex: null,
      };
    }
    if (kind === 'step' || kind === 'steps' || kind === 'order') {
      if (isNonNegativeInteger(step)) {
        return {
          kind: 'step',
          blockIndex,
          step,
          pictureIndex:
            pictureIndex === undefined ? null : isNonNegativeInteger(pictureIndex) ? pictureIndex : null,
        };
      }
      if (isNonNegativeInteger(pictureIndex)) {
        return {
          kind: 'step',
          blockIndex,
          step: null,
          pictureIndex,
        };
      }
      return null;
    }
    if (pathValue) {
      return parsePictureSlot(pathValue);
    }
    if (step !== undefined) {
      if (!isNonNegativeInteger(step)) {
        return null;
      }
      return {
        kind: 'step',
        blockIndex,
        step,
        pictureIndex:
          pictureIndex === undefined ? null : isNonNegativeInteger(pictureIndex) ? pictureIndex : null,
      };
    }
    if (pictureIndex !== undefined) {
      if (!isNonNegativeInteger(pictureIndex)) {
        return null;
      }
      return {
        kind: 'step',
        blockIndex,
        step: null,
        pictureIndex,
      };
    }
    return { kind: 'image', blockIndex, step: null, pictureIndex: null };
  }

  if (typeof slot !== 'string') {
    return null;
  }
  const value = slot.trim();
  let match = /^image:(\d+)$/.exec(value);
  if (match) {
    return { kind: 'image', blockIndex: Number(match[1]), step: null, pictureIndex: null };
  }
  match = /^(?:step|steps|order):(\d+):(?:step:)?(\d+)$/.exec(value);
  if (match) {
    return {
      kind: 'step',
      blockIndex: Number(match[1]),
      step: Number(match[2]),
      pictureIndex: null,
    };
  }
  match = /^blocks\[(\d+)\]\.picture$/.exec(value);
  if (match) {
    return { kind: 'image', blockIndex: Number(match[1]), step: null, pictureIndex: null };
  }
  match = /^blocks\[(\d+)\]\.pictures\[(\d+)\]\.picture$/.exec(value);
  if (match) {
    return {
      kind: 'step',
      blockIndex: Number(match[1]),
      step: null,
      pictureIndex: Number(match[2]),
    };
  }
  match = /^blocks\.(\d+)\.pictures\.(\d+)\.picture$/.exec(value);
  if (match) {
    return {
      kind: 'step',
      blockIndex: Number(match[1]),
      step: null,
      pictureIndex: Number(match[2]),
    };
  }
  match = /^blocks\.(\d+)\.picture$/.exec(value);
  if (match) {
    return { kind: 'image', blockIndex: Number(match[1]), step: null, pictureIndex: null };
  }
  match = /^blocks\.(\d+)\.pictures\[(\d+)\]\.picture$/.exec(value);
  if (match) {
    return {
      kind: 'step',
      blockIndex: Number(match[1]),
      step: null,
      pictureIndex: Number(match[2]),
    };
  }
  return null;
}

export function picturePathForImage(blockIndex: number): string {
  return `blocks[${blockIndex}].picture`;
}

export function picturePathForStep(blockIndex: number, pictureIndex: number): string {
  return `blocks[${blockIndex}].pictures[${pictureIndex}].picture`;
}

export function findPictureInContent(
  content: LessonContent,
  parsed: ParsedPictureSlot,
): { blockIndex: number; picture: Picture; step: number | null; pictureIndex: number | null } | null {
  const block = content.blocks[parsed.blockIndex];
  if (!block) {
    return null;
  }
  if (parsed.kind === 'image') {
    if (block.type !== 'image') {
      return null;
    }
    return {
      blockIndex: parsed.blockIndex,
      picture: block.picture,
      step: null,
      pictureIndex: null,
    };
  }
  if (block.type !== 'steps' && block.type !== 'order') {
    return null;
  }
  const pictures = block.pictures ?? [];
  let index = parsed.pictureIndex;
  if (index === null || index === undefined) {
    if (parsed.step === null) {
      return null;
    }
    index = pictures.findIndex((item) => item.step === parsed.step);
  }
  const entry = index >= 0 ? pictures[index] : undefined;
  if (!entry) {
    return null;
  }
  return {
    blockIndex: parsed.blockIndex,
    picture: entry.picture,
    step: entry.step,
    pictureIndex: index,
  };
}

export function setPictureInContent(
  content: LessonContent,
  parsed: ParsedPictureSlot,
  update: (picture: Picture) => Picture,
): LessonContent | null {
  const copy = cloneLessonContent(content);
  const block = copy.blocks[parsed.blockIndex];
  if (!block) {
    return null;
  }
  if (parsed.kind === 'image') {
    if (block.type !== 'image') {
      return null;
    }
    block.picture = update(block.picture);
    return copy;
  }
  if (block.type !== 'steps' && block.type !== 'order') {
    return null;
  }
  const pictures = block.pictures ?? [];
  let index = parsed.pictureIndex;
  if (index === null || index === undefined) {
    if (parsed.step === null) {
      return null;
    }
    index = pictures.findIndex((item) => item.step === parsed.step);
  }
  if (index < 0) {
    return null;
  }
  const entry = pictures[index];
  if (!entry) {
    return null;
  }
  entry.picture = update(entry.picture);
  block.pictures = pictures;
  return copy;
}

export function canonicalPictureSlotFromContent(
  content: LessonContent,
  parsed: ParsedPictureSlot,
): string | null {
  const found = findPictureInContent(content, parsed);
  if (!found) {
    return null;
  }
  if (found.step !== null) {
    return pictureSlotForStep(parsed.blockIndex, found.step);
  }
  return pictureSlotForImage(parsed.blockIndex);
}
