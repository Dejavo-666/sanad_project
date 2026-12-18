// Pure filesystem content checks shared by Vitest and the academy CLI.
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { claimsLite } from '@/lib/claims-lite';
import type { DiagramSpec } from '@/lib/diagram-spec';
import { scanClaims } from '@/modules/claims/scan';
import { textHasProfessionalOnlyHandsOn } from '@/modules/guides/checks';
import { evaluateRules, riskLevelRank } from '@/modules/safety/rules';
import {
  practicalsFileSchema,
  coursesFileSchema,
  lessonContentSchema,
  type CourseLessonOutline,
  type CoursesCategoryOutline,
  type CoursesFile,
  type LessonContent,
  type Picture,
} from './types';

export type AcademyCheckOptions = {
  field?: string;
  levels?: number[];
  allowUploads?: boolean;
};

export type AcademyContentIssue = {
  file: string;
  reason: string;
  field?: string;
  slug?: string;
  level?: number;
  severity: 'error' | 'warning';
};

export type AcademyCheckedLesson = {
  field: string;
  slug: string;
  level: number;
  moduleSlug: string;
  moduleTitle: { en: string; ar: string };
  dangerous: boolean;
  hasWarning: boolean;
};

export type AcademyCheckResult = {
  ok: boolean;
  issues: AcademyContentIssue[];
  lessons: AcademyCheckedLesson[];
  notWrittenYet: { count: number; slugs: string[] };
};

type LessonLocation = {
  field: string;
  level: number;
  moduleSlug: string;
  moduleTitle: { en: string; ar: string };
  outline: CourseLessonOutline;
  sourceFile: string;
};

type LessonPair = Partial<Record<'en' | 'ar', LessonContent>> & {
  files?: Partial<Record<'en' | 'ar', string>>;
};

const dangerSchema = z
  .object({
    version: z.number().int().min(1),
    fields: z.record(
      z.string(),
      z.object({ verbs: z.object({ en: z.array(z.string()), ar: z.array(z.string()) }) }),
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
type DangerConfig = z.infer<typeof dangerSchema>;

const commonWords = new Set([
  'a', 'an', 'and', 'as', 'at', 'basic', 'basics', 'before', 'by', 'for', 'from',
  'how', 'in', 'into', 'introduction', 'of', 'on', 'or', 'the', 'to', 'understanding',
  'using', 'what', 'when', 'with', 'your', 'في', 'على', 'عن', 'إلى', 'الى', 'من',
  'مع', 'كيف', 'ماذا', 'متى', 'أساسيات', 'اساسيات', 'مقدمة', 'فهم', 'استخدام',
]);

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as unknown;
}

function knownCategorySlugs(dir: string, base: CoursesFile): Set<string> {
  const productCategories = path.resolve(dir, '..', 'categories.json');
  const localCategories = path.join(dir, 'categories.json');
  const categoriesFile = fs.existsSync(productCategories) ? productCategories : localCategories;
  if (!fs.existsSync(categoriesFile)) {
    return new Set(base.categories.map((category) => category.slug));
  }
  try {
    const parsed = z.array(z.object({ slug: z.string() }).passthrough()).parse(readJson(categoriesFile));
    return new Set(parsed.map((category) => category.slug));
  } catch {
    return new Set();
  }
}

function jsonFiles(dir: string, suffix?: RegExp): string[] {
  if (!fs.existsSync(dir)) return [];
  const output: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) output.push(...jsonFiles(full, suffix));
    else if (entry.isFile() && entry.name.endsWith('.json') && (!suffix || suffix.test(entry.name))) output.push(full);
  }
  return output;
}

function error(
  issues: AcademyContentIssue[],
  file: string,
  reason: string,
  extra: Partial<AcademyContentIssue> = {},
): void {
  issues.push({ file, reason, severity: 'error', ...extra });
}

function warning(
  issues: AcademyContentIssue[],
  file: string,
  reason: string,
  extra: Partial<AcademyContentIssue> = {},
): void {
  issues.push({ file, reason, severity: 'warning', ...extra });
}

function schemaErrors(
  issues: AcademyContentIssue[],
  file: string,
  result: { success: false; error: z.ZodError },
  extra: Partial<AcademyContentIssue> = {},
): void {
  for (const issue of result.error.issues) {
    error(issues, file, `Schema: ${issue.path.join('.') || 'file'}: ${issue.message}`, extra);
  }
}

function categoryLessons(
  category: CoursesCategoryOutline,
  sourceFile = 'courses.json',
): LessonLocation[] {
  const output: LessonLocation[] = [];
  for (const level of category.levels) {
    for (const courseModule of level.modules) {
      for (const lesson of courseModule.lessons) {
        output.push({
          field: category.slug,
          level: level.level,
          moduleSlug: courseModule.slug,
          moduleTitle: courseModule.title,
          outline: lesson,
          sourceFile,
        });
      }
    }
  }
  return output;
}

function selectedCategory(category: CoursesCategoryOutline, options: AcademyCheckOptions): CoursesCategoryOutline {
  return {
    ...category,
    levels: category.levels.filter((level) => !options.levels || options.levels.includes(level.level)),
  };
}

function titleWords(title: string): Set<string> {
  return new Set(
    title
      .toLocaleLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 1 && !commonWords.has(word)),
  );
}

function titleSimilarity(a: string, b: string): number {
  const left = titleWords(a);
  const right = titleWords(b);
  if (left.size === 0 || right.size === 0) return 0;
  const intersection = [...left].filter((word) => right.has(word)).length;
  return intersection / new Set([...left, ...right]).size;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizedWords(text: string): string[] {
  return text
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[\u0640\p{M}]+/gu, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/**
 * Shortest stem that may be matched after stripping attached prefixes. Two-letter
 * verbs such as "صل" or "فك" would otherwise match unrelated words ("فصل" is
 * "tripping" or "separating", "ورش" is "workshops"), so they only match as a
 * whole word. dangerous-topics.json lists their common prefixed forms
 * ("بفك", "وفك", "برش") explicitly.
 */
const MIN_PREFIXED_STEM = 3;

export function arabicWordMatches(word: string, expected: string): boolean {
  if (word === expected) return true;
  if (expected.length < MIN_PREFIXED_STEM) return false;
  let candidate = word;
  // Arabic conjunctions and prepositions attach to a word, as does the
  // definite article. Strip only those prefixes, never arbitrary letters.
  for (let count = 0; count < 3; count += 1) {
    const prefix = ['ال', 'و', 'ف', 'ب', 'ل'].find((item) =>
      candidate.startsWith(item) && candidate.length - item.length >= MIN_PREFIXED_STEM,
    );
    if (!prefix) break;
    candidate = candidate.slice(prefix.length);
    if (candidate === expected) return true;
  }
  return false;
}

export function containsPhrase(text: string, phrase: string): boolean {
  if (!phrase.trim()) return false;
  if (/[\u0600-\u06ff]/u.test(phrase)) {
    const expectedWords = normalizedWords(phrase);
    const textWords = normalizedWords(text);
    if (expectedWords.length === 0) return false;
    return textWords.some((_, start) =>
      expectedWords.every((expected, offset) => {
        const word = textWords[start + offset];
        return word !== undefined && arabicWordMatches(word, expected);
      }),
    );
  }
  const escaped = escapeRegExp(phrase.trim().toLocaleLowerCase());
  if (/^[\p{L}\p{N} ]+$/u.test(phrase) && /^[a-z0-9 ]+$/i.test(phrase)) {
    return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i').test(text);
  }
  return text.toLocaleLowerCase().includes(phrase.trim().toLocaleLowerCase());
}

function dangerForLesson(config: DangerConfig, location: LessonLocation): string[] {
  const fieldRule = config.fields[location.field];
  const verbs = [...(fieldRule?.verbs.en ?? []), ...(fieldRule?.verbs.ar ?? [])];
  for (const moduleRule of config.modules) {
    const words = [...moduleRule.titleWords.en, ...moduleRule.titleWords.ar];
    if (
      words.some((word) =>
        containsPhrase(location.moduleTitle.en, word) ||
        containsPhrase(location.moduleTitle.ar, word),
      )
    ) {
      verbs.push(...moduleRule.verbs.en, ...moduleRule.verbs.ar);
    }
  }
  return [...new Set(verbs)];
}

function checkSyllabusFile(
  raw: unknown,
  file: string,
  applyLimits: boolean,
  issues: AcademyContentIssue[],
): CoursesFile | null {
  const parsed = coursesFileSchema.safeParse(raw);
  if (!parsed.success) {
    schemaErrors(issues, file, parsed);
    return null;
  }
  const seenSlugs = new Map<string, string>();
  const seenModules = new Set<string>();
  const seenCategories = new Set<string>();
  for (const sourceCategory of parsed.data.categories) {
    if (seenCategories.has(sourceCategory.slug)) {
      error(issues, file, `Duplicate field slug "${sourceCategory.slug}".`, { field: sourceCategory.slug });
    }
    seenCategories.add(sourceCategory.slug);
    const seenLevels = new Set<number>();
    for (const level of sourceCategory.levels) {
      if (seenLevels.has(level.level)) {
        error(issues, file, `Duplicate level ${level.level} in field "${sourceCategory.slug}".`, { field: sourceCategory.slug, level: level.level });
      }
      seenLevels.add(level.level);
      if (applyLimits && (level.modules.length < 3 || level.modules.length > 5)) {
        error(issues, file, `Level ${level.level} must contain 3-5 modules (found ${level.modules.length}).`, { field: sourceCategory.slug, level: level.level });
      }
      for (const courseModule of level.modules) {
        if (seenModules.has(courseModule.slug)) {
          error(issues, file, `Duplicate module slug "${courseModule.slug}".`, { field: sourceCategory.slug });
        }
        seenModules.add(courseModule.slug);
        if (applyLimits && (courseModule.lessons.length < 3 || courseModule.lessons.length > 6)) {
          error(issues, file, `Module "${courseModule.slug}" must contain 3-6 lessons (found ${courseModule.lessons.length}).`, { field: sourceCategory.slug, level: level.level });
        }
        for (const lesson of courseModule.lessons) {
          if (seenSlugs.has(lesson.slug)) {
            error(issues, file, `Duplicate lesson slug "${lesson.slug}" also used by "${seenSlugs.get(lesson.slug)}".`, { field: sourceCategory.slug, slug: lesson.slug });
          }
          seenSlugs.set(lesson.slug, sourceCategory.slug);
        }
      }
    }
    const locations = categoryLessons(sourceCategory);
    if (applyLimits && (locations.length < 40 || locations.length > (sourceCategory.slug === 'agriculture' ? 110 : 90))) {
      error(issues, file, `Field "${sourceCategory.slug}" must contain 40-${sourceCategory.slug === 'agriculture' ? 110 : 90} lessons (found ${locations.length}).`, { field: sourceCategory.slug });
    }
    for (let i = 0; i < locations.length; i += 1) {
      for (let j = i + 1; j < locations.length; j += 1) {
        const a = locations[i]!;
        const b = locations[j]!;
        for (const locale of ['en', 'ar'] as const) {
          const similarity = titleSimilarity(a.outline.title[locale], b.outline.title[locale]);
          if (similarity >= 0.8) {
            error(issues, file, `Nearly duplicate ${locale} titles (${similarity.toFixed(2)} Jaccard): "${a.outline.slug}" and "${b.outline.slug}".`, { field: sourceCategory.slug, slug: a.outline.slug });
          }
        }
      }
    }
  }
  return parsed.data;
}

function checkPrerequisites(
  outline: CoursesFile,
  issues: AcademyContentIssue[],
  sourceByField: ReadonlyMap<string, string> = new Map(),
): void {
  const locations = new Map<string, LessonLocation>();
  const moduleFields = new Map<string, { field: string; sourceFile: string }>();
  for (const category of outline.categories) {
    const categorySource = sourceByField.get(category.slug) ?? 'courses.json';
    for (const level of category.levels) {
      for (const courseModule of level.modules) {
        const previous = moduleFields.get(courseModule.slug);
        if (previous) {
          error(
            issues,
            `${previous.sourceFile} + ${categorySource}`,
            `Duplicate module slug "${courseModule.slug}" in fields "${previous.field}" and "${category.slug}" (${previous.sourceFile} and ${categorySource}).`,
            { field: category.slug },
          );
        }
        moduleFields.set(courseModule.slug, { field: category.slug, sourceFile: categorySource });
      }
    }
    for (const location of categoryLessons(category, categorySource)) {
      const previous = locations.get(location.outline.slug);
      if (previous) {
        error(
          issues,
          `${previous.sourceFile} + ${location.sourceFile}`,
          `Duplicate lesson slug "${location.outline.slug}" in fields "${previous.field}" and "${location.field}" (${previous.sourceFile} and ${location.sourceFile}).`,
          { field: location.field, slug: location.outline.slug },
        );
      }
      locations.set(location.outline.slug, location);
    }
  }
  const state = new Map<string, 1 | 2>();
  const visit = (slug: string, trail: string[]): void => {
    if (state.get(slug) === 1) {
      error(issues, locations.get(slug)?.sourceFile ?? 'courses.json', `Prerequisite cycle: ${[...trail, slug].join(' -> ')}.`, { slug });
      return;
    }
    if (state.get(slug) === 2) return;
    state.set(slug, 1);
    const current = locations.get(slug);
    if (current) {
      for (const required of current.outline.requires) {
        const target = locations.get(required);
        if (!target) {
          error(issues, current.sourceFile, `Lesson "${slug}" requires missing lesson "${required}".`, { field: current.field, slug, level: current.level });
        } else if (target.level > current.level) {
          error(issues, current.sourceFile, `Lesson "${slug}" at level ${current.level} requires higher-level lesson "${required}" at level ${target.level}.`, { field: current.field, slug, level: current.level });
        } else {
          visit(required, [...trail, slug]);
        }
      }
    }
    state.set(slug, 2);
  };
  for (const slug of locations.keys()) visit(slug, []);
}

function collectStrings(value: unknown, output: Array<{ path: string; text: string }> = [], at = ''): Array<{ path: string; text: string }> {
  if (typeof value === 'string') output.push({ path: at, text: value });
  else if (Array.isArray(value)) value.forEach((item, index) => collectStrings(item, output, `${at}[${index}]`));
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) collectStrings(item, output, at ? `${at}.${key}` : key);
  }
  return output;
}

/**
 * Keys whose values are structure, not text a reader sees: block and diagram
 * types, ids, edge ends and drawing hints. They do not count as lesson words.
 */
const STRUCTURE_KEYS = new Set([
  'type', 'id', 'from', 'to', 'kind', 'shape', 'direction', 'axis', 'thickness', 'icon', 'uploadId', 'unit',
]);

/** Picture metadata for administrators and picture makers, not learner-visible words. */
const PICTURE_METADATA_KEYS = new Set(['brief', 'credit']);

/** Words of reader-visible lesson text, without the quiz. */
export function countLessonWords(content: LessonContent): number {
  return collectStrings({ ...content, quiz: [] })
    .filter((entry) => {
      const key = entry.path.split('.').pop()?.replace(/\[\d+\]$/, '') ?? '';
      return !STRUCTURE_KEYS.has(key) && !PICTURE_METADATA_KEYS.has(key);
    })
    .map((entry) => entry.text)
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

/**
 * Sentences end at ".", "!", "?" or "؟" followed by a space and a word that does
 * not start in lower case, so "e.g. the" and "2.5" do not split a sentence.
 */
export function sentenceCount(text: string): number {
  return text
    .trim()
    .split(/(?<=[.!?؟])\s+(?=[^\s\p{Ll}])/u)
    .filter((part) => /[\p{L}\p{N}]/u.test(part)).length;
}

function checkTextClaims(
  text: string,
  path: string,
  file: string,
  issues: AcademyContentIssue[],
  extra: Partial<AcademyContentIssue>,
): void {
  if (!text || text.trim().length === 0) return;
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const hit of claimsLite(text)) {
    const key = hit.trim().toLowerCase();
    if (key.length > 0 && !seen.has(key)) {
      seen.add(key);
      labels.push(hit.trim());
    }
  }
  for (const hit of scanClaims(text, [])) {
    const value = hit.text.trim();
    const key = value.toLowerCase();
    if (value.length > 0 && !seen.has(key) && !seen.has(hit.value.toLowerCase())) {
      seen.add(key);
      labels.push(value);
    }
  }
  if (labels.length > 0) {
    error(issues, file, `Unsupported numeric claim at ${path}: ${labels.join(', ')}.`, extra);
  }
}

function checkClaims(content: LessonContent, file: string, issues: AcademyContentIssue[], extra: Partial<AcademyContentIssue>): void {
  for (const entry of collectStrings(content)) {
    checkTextClaims(entry.text, entry.path, file, issues, extra);
  }
}

function hasDimension(spec: DiagramSpec): boolean {
  return spec.type === 'dimension' || (spec.type === 'compare' && (hasDimension(spec.right) || hasDimension(spec.wrong)));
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
      word
        .replace(/ة/g, 'ه')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ى/g, 'ي'),
    );
}

// Pronoun suffixes, the accusative alif and the dual endings (ان / ين).
const picturePronounSuffixes = new Set([
  'هما', 'ه', 'ها', 'هم', 'هن', 'كما', 'كم', 'كن', 'ك', 'نا', 'ني', 'ي', 'ا', 'ان', 'ين',
]);

function arabicPictureWordMatches(word: string, expected: string): boolean {
  const matchesCore = (candidate: string): boolean => {
    if (candidate === expected) return true;
    // رقمي in a picture brief means "digital", not "my number".
    if (expected === 'رقم' && candidate === 'رقمي') return false;
    if (candidate.length > expected.length && candidate.startsWith(expected)) {
      return picturePronounSuffixes.has(candidate.slice(expected.length));
    }
    // A taa marbuta (normalized to haa) becomes taa before a pronoun suffix:
    // علامة + ها -> علامتها.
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
    'نص',
    'نصا',
    'نصوص',
    'شعار',
    'شعارا',
    'شعارات',
    'علامة تجارية',
    'علامات تجارية',
    'رقم',
    'رقما',
    'أرقام',
    'ارقام',
    'أرقاما',
    'ارقاما',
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
    if (matched) {
      return word;
    }
  }
  return null;
}

function collectLessonPictureEntries(content: LessonContent): Array<{
  picture: Picture;
  path: string;
  caption?: string;
  blockIndex: number;
}> {
  const entries: Array<{
    picture: Picture;
    path: string;
    caption?: string;
    blockIndex: number;
  }> = [];
  content.blocks.forEach((block, blockIndex) => {
    if (block.type === 'image') {
      entries.push({
        picture: block.picture,
        path: `blocks[${blockIndex}].picture`,
        caption: block.caption,
        blockIndex,
      });
    } else if (block.type === 'steps' || block.type === 'order') {
      (block.pictures ?? []).forEach((stepPicture, pictureIndex) => {
        entries.push({
          picture: stepPicture.picture,
          path: `blocks[${blockIndex}].pictures[${pictureIndex}].picture`,
          blockIndex,
        });
      });
    }
  });
  return entries;
}

/** Length in Unicode characters (code points), so an emoji counts once. */
function pictureTextLength(text: string): number {
  return Array.from(text.trim()).length;
}

function pictureStepKey(block: Extract<LessonContent['blocks'][number], { type: 'steps' | 'order' }>): string {
  return (block.pictures ?? [])
    .map((stepPicture) => stepPicture.step)
    .sort((a, b) => a - b)
    .join(',');
}

function checkLessonContent(
  content: LessonContent,
  file: string,
  locale: 'en' | 'ar',
  location: LessonLocation,
  danger: DangerConfig,
  allowUploads: boolean,
  issues: AcademyContentIssue[],
): void {
  const extra = { field: location.field, slug: location.outline.slug, level: location.level };
  if (locale === 'en') {
    const words = countLessonWords(content);
    if (words < 800 || words > 1400) error(issues, file, `English body must contain 800-1400 words (found ${words}).`, extra);
  }
  if (location.outline.requires.length > 0) {
    const sentences = sentenceCount(content.recap);
    if (!content.recap.trim() || sentences < 2 || sentences > 4) {
      error(issues, file, `Recap must contain 2-4 sentences for ${location.outline.requires.length} prerequisite lesson(s).`, extra);
    }
  } else if (content.recap.trim()) {
    error(issues, file, 'Recap must be empty when the lesson has no prerequisites.', extra);
  }
  if (content.objectiveBlocks.length !== location.outline.objectives.length) {
    error(issues, file, `Expected one objectiveBlocks entry per objective (${location.outline.objectives.length}), found ${content.objectiveBlocks.length}.`, extra);
  }
  content.objectiveBlocks.forEach((blockIndex, objectiveIndex) => {
    if (blockIndex >= content.blocks.length) error(issues, file, `Objective ${objectiveIndex + 1} maps to missing block ${blockIndex}.`, extra);
  });
  if (!content.blocks.some((block) => block.type === 'terms')) error(issues, file, 'Lesson must include a terms block.', extra);
  const diagrams = content.blocks.filter((block) => block.type === 'diagram');
  if (diagrams.length === 0) error(issues, file, 'Lesson must include at least one diagram.', extra);
  if (diagrams.some((block) => block.type === 'diagram' && hasDimension(block.spec))) error(issues, file, 'Lesson diagrams may not use dimension specs, including inside compare diagrams.', extra);
  if (content.quiz.length < 5 || content.quiz.length > 6) error(issues, file, `Quiz must contain 5-6 questions (found ${content.quiz.length}).`, extra);
  for (const question of content.quiz) {
    if (question.options.length < 3 || question.options.length > 4) error(issues, file, `Quiz question "${question.id}" must have 3-4 options.`, extra);
    const normalized = question.options.map((option) => option.trim().toLocaleLowerCase());
    if (new Set(normalized).size !== normalized.length) error(issues, file, `Quiz question "${question.id}" has duplicate options.`, extra);
  }
  if (content.quiz.length > 0 && new Set(content.quiz.map((question) => question.answer)).size === 1) error(issues, file, 'Quiz answer positions must not all be the same.', extra);

  const pictureEntries = collectLessonPictureEntries(content);
  if (pictureEntries.length < 2 || pictureEntries.length > 6) {
    error(issues, file, `Lesson must contain 2-6 pictures in all (found ${pictureEntries.length}).`, extra);
  }
  for (const entry of pictureEntries) {
    const briefLength = pictureTextLength(entry.picture.brief);
    if (briefLength < 20 || briefLength > 300) {
      error(issues, file, `Picture brief at ${entry.path} must contain 20-300 characters (found ${briefLength}).`, extra);
    }
    const altLength = pictureTextLength(entry.picture.alt);
    if (altLength < 5 || altLength > 150) {
      error(issues, file, `Picture alt text at ${entry.path} must contain 5-150 characters (found ${altLength}).`, extra);
    }
    if (entry.caption !== undefined) {
      const captionLength = pictureTextLength(entry.caption);
      if (captionLength > 200) {
        error(issues, file, `Image caption at blocks[${entry.blockIndex}] must contain 0-200 characters (found ${captionLength}).`, extra);
      }
    }
    if (!allowUploads) {
      if (entry.picture.uploadId !== undefined) {
        error(issues, file, `Lesson file must not contain uploadId at ${entry.path}.`, extra);
      }
      if (entry.picture.credit !== undefined) {
        error(issues, file, `Lesson file must not contain credit at ${entry.path}.`, extra);
      }
    } else if (entry.picture.uploadId !== undefined && !entry.picture.credit) {
      error(issues, file, `Picture with uploadId must include credit at ${entry.path}.`, extra);
    }
    const forbidden = containsForbiddenPictureWord(entry.picture.brief);
    if (forbidden) {
      warning(issues, file, `Picture brief at ${entry.path} should not ask for text, numbers, brands or logos (found "${forbidden}").`, extra);
    }
  }
  content.blocks.forEach((block, blockIndex) => {
    if (block.type === 'video') {
      if (!allowUploads) {
        error(issues, file, `Lesson file must not contain uploadId at blocks[${blockIndex}] (video block).`, extra);
      }
      return;
    }
    if (block.type !== 'steps' && block.type !== 'order') {
      return;
    }
    const pictures = block.pictures ?? [];
    const seenSteps = new Set<number>();
    for (const stepPicture of pictures) {
      if (!Number.isInteger(stepPicture.step)) {
        error(issues, file, `Picture step at blocks[${blockIndex}] must be a whole number.`, extra);
      } else if (stepPicture.step < 0 || stepPicture.step >= block.items.length) {
        error(issues, file, `Picture step ${stepPicture.step} at blocks[${blockIndex}] points to a missing item (block has ${block.items.length} items).`, extra);
      }
      if (seenSteps.has(stepPicture.step)) {
        error(issues, file, `At most one picture is allowed per step at blocks[${blockIndex}] step ${stepPicture.step}.`, extra);
      }
      seenSteps.add(stepPicture.step);
    }
    if (block.items.length >= 3 && pictures.length === 0) {
      warning(issues, file, `Steps or order block at blocks[${blockIndex}] with ${block.items.length} items should include at least one step picture.`, extra);
    }
  });

  checkClaims(content, file, issues, extra);
  const dangerVerbs = dangerForLesson(danger, location);
  if (dangerVerbs.length > 0) {
    for (const entry of collectStrings(content.exercise)) {
      const hit = dangerVerbs.find((verb) => containsPhrase(entry.text, verb));
      if (hit) error(issues, file, `Hands-on verb "${hit}" is not allowed in this dangerous field/module exercise at ${entry.path}; use watching or explaining only.`, extra);
    }
  }
}

// Lessons written before task 21 predate the full safety-rule exercise check.
// The check still reports them, but as warnings until the owner decides the
// rules for those existing lessons. Any new lesson gets an error.
const LEGACY_EXERCISE_SAFETY_SLUGS = new Set([
  'agri-drip-irrigation-basics', 'agri-soil-texture-hand-test',
  'appl-rating-plate', 'appl-safe-isolation',
  'auto-air-cabin-filters', 'auto-basic-hand-tools-fasteners',
  'auto-battery-care', 'auto-belts-hoses-visual-check',
  'auto-brake-wear-inspection', 'auto-bulb-lens-replacement',
  'auto-chassis-ground-connections', 'auto-cooling-system-health',
  'auto-dashboard-warning-lights', 'auto-fluid-level-checks',
  'auto-four-stroke-engine-basics', 'auto-fuel-air-exhaust-path',
  'auto-fuses-relays-basics', 'auto-high-risk-systems-awareness',
  'auto-leaks-sounds-smells', 'auto-lights-and-wipers',
  'auto-main-car-parts', 'auto-oil-service-principles',
  'auto-service-schedules-logs', 'auto-steering-fluid-and-feel',
  'auto-suspension-visual-check', 'auto-transmission-clutch-health',
  'auto-transmission-drivetrain-basics', 'auto-tyre-inspection',
  'auto-tyre-rotation-spare-care', 'auto-tyre-sidewall-and-pressure',
  'auto-vehicle-id-and-manuals', 'auto-wheel-change-safety',
  'auto-wiper-washer-servicing', 'auto-workshop-safety',
  'elec-breaker-panel-basics', 'elec-hazards-and-limits',
  'plumb-aerator-cleaning', 'plumb-angle-valves',
  'plumb-basic-hand-tools', 'plumb-bathtub-floor-traps',
  'plumb-booster-pump-checks', 'plumb-clearing-sink-trap',
  'plumb-faucet-types-anatomy', 'plumb-filter-pump-overview',
  'plumb-finding-hidden-leaks', 'plumb-fittings-threads-basics',
  'plumb-flexible-hoses', 'plumb-gas-flue-ventilation',
  'plumb-gas-heater-isolation', 'plumb-gas-vs-electric-care',
  'plumb-home-water-flow', 'plumb-kitchen-drain-seals',
  'plumb-mixer-cartridges', 'plumb-pipe-insulation-sealing',
  'plumb-pipe-materials', 'plumb-plunger-drain-clearing',
  'plumb-roof-tank-float', 'plumb-sediment-carbon-cartridges',
  'plumb-showerhead-hose-care', 'plumb-storage-tanks-basics',
  'plumb-toilet-anatomy-care', 'plumb-toilet-cistern-repair',
  'plumb-toilet-seat-seal-care', 'plumb-water-heater-types',
]);

function exerciseText(content: LessonContent): string {
  return [
    content.exercise.title,
    ...content.exercise.steps,
    content.exercise.doneWhen,
  ].join('\n');
}

function exerciseHasHandsOn(content: LessonContent): boolean {
  const fields = [
    content.exercise.title,
    ...content.exercise.steps,
    content.exercise.doneWhen,
  ];
  return fields.some((field) => textHasProfessionalOnlyHandsOn(field));
}

function checkExerciseSafety(
  pair: LessonPair,
  location: LessonLocation,
  issues: AcademyContentIssue[],
): void {
  const en = pair.en;
  const ar = pair.ar;
  if (!en && !ar) return;
  const enText = en ? exerciseText(en) : '';
  const arText = ar ? exerciseText(ar) : '';
  const enRisk = evaluateRules(enText);
  const arRisk = evaluateRules(arText);
  const level =
    riskLevelRank(enRisk.level) >= riskLevelRank(arRisk.level)
      ? enRisk.level
      : arRisk.level;
  if (riskLevelRank(level) < riskLevelRank('high')) return;
  const handsOn = (en ? exerciseHasHandsOn(en) : false) || (ar ? exerciseHasHandsOn(ar) : false);
  if (!handsOn) return;
  const severity: 'error' | 'warning' = LEGACY_EXERCISE_SAFETY_SLUGS.has(location.outline.slug)
    ? 'warning'
    : 'error';
  const extra = { field: location.field, slug: location.outline.slug, level: location.level };
  const files = [pair.files?.en, pair.files?.ar].filter((file): file is string => Boolean(file));
  const targets = files.length > 0 ? files : [location.sourceFile];
  for (const target of targets) {
    if (severity === 'warning') {
      warning(issues, target, `Exercise at risk level "${level}" must only watch or explain; it contains a hands-on step.`, extra);
    } else {
      error(issues, target, `Exercise at risk level "${level}" must only watch or explain; it contains a hands-on step.`, extra);
    }
  }
}

function checkPracticalsFile(
  dir: string,
  outline: CoursesFile,
  options: AcademyCheckOptions,
  issues: AcademyContentIssue[],
): void {
  const filePath = path.join(dir, 'practicals.json');
  if (!fs.existsSync(filePath)) return;
  const file = 'practicals.json';
  let raw: unknown;
  try {
    raw = readJson(filePath);
  } catch (cause) {
    error(issues, file, `Invalid JSON: ${cause instanceof Error ? cause.message : String(cause)}`);
    return;
  }
  const parsed = practicalsFileSchema.safeParse(raw);
  if (!parsed.success) {
    schemaErrors(issues, file, parsed);
    return;
  }
  const modules = new Map<
    string,
    {
      field: string;
      level: number;
      slug: string;
      title: { en: string; ar: string };
    }
  >();
  for (const category of outline.categories) {
    for (const levelEntry of category.levels) {
      for (const courseModule of levelEntry.modules) {
        modules.set(courseModule.slug, {
          field: category.slug,
          level: levelEntry.level,
          slug: courseModule.slug,
          title: courseModule.title,
        });
      }
    }
  }
  const data = parsed.data;
  if (data.practicals.length < 20) {
    error(issues, file, `Expected at least 20 practical tasks (found ${data.practicals.length}).`);
  }
  const seenIds = new Set<string>();
  for (const practical of data.practicals) {
    const extra = { field: practical.field, slug: practical.moduleSlug, level: practical.level };
    if (options.field && practical.field !== options.field) continue;
    if (seenIds.has(practical.id)) {
      error(issues, file, `Duplicate practical id "${practical.id}".`, extra);
    }
    seenIds.add(practical.id);
    const moduleInfo = modules.get(practical.moduleSlug);
    if (!moduleInfo) {
      error(issues, file, `Practical "${practical.id}" uses unknown module slug "${practical.moduleSlug}".`, extra);
    } else {
      if (moduleInfo.field !== practical.field) {
        error(issues, file, `Practical "${practical.id}" field "${practical.field}" does not match module field "${moduleInfo.field}".`, extra);
      }
      if (moduleInfo.level !== practical.level) {
        error(issues, file, `Practical "${practical.id}" level ${practical.level} does not match module level ${moduleInfo.level}.`, extra);
      }
    }
    if (practical.instructions.en.length !== practical.instructions.ar.length) {
      error(issues, file, `Practical "${practical.id}" English and Arabic instruction counts differ.`, extra);
    }
    if (practical.requiredPhotos.en.length !== practical.requiredPhotos.ar.length) {
      error(issues, file, `Practical "${practical.id}" English and Arabic required photo counts differ.`, extra);
    }
    if (practical.markingList.en.length !== practical.markingList.ar.length) {
      error(issues, file, `Practical "${practical.id}" English and Arabic marking point counts differ.`, extra);
    }
    if (practical.markingList.en.length < 3 || practical.markingList.en.length > 5) {
      error(issues, file, `Practical "${practical.id}" must have 3-5 marking points (found ${practical.markingList.en.length}).`, extra);
    }
    for (const entry of collectStrings(practical, [], `practicals`)) {
      const hitLite = claimsLite(entry.text);
      const hitScan = scanClaims(entry.text, []);
      if (hitLite.length > 0 || hitScan.length > 0) {
        const values = [...hitLite, ...hitScan.map((hit) => hit.text)];
        const unique = Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
        error(issues, file, `Unsupported numeric claim in practical "${practical.id}" at ${entry.path}: ${unique.join(', ')}.`, extra);
      }
    }
    const isGasModule =
      /(?:^|-)gas(?:-|$)/i.test(practical.moduleSlug) ||
      (moduleInfo !== undefined &&
        (/gas/i.test(moduleInfo.title.en) || /غاز/.test(moduleInfo.title.ar)));
    if (practical.field === 'electrical' || isGasModule) {
      const texts = [
        practical.title.en,
        practical.title.ar,
        practical.description.en,
        practical.description.ar,
        ...practical.instructions.en,
        ...practical.instructions.ar,
      ];
      if (texts.some((text) => textHasProfessionalOnlyHandsOn(text))) {
        error(issues, file, `Practical "${practical.id}" in electrical or gas work must be observe-and-record only.`, extra);
      }
    }
  }
}

function checkLanguagePair(pair: LessonPair, file: string, issues: AcademyContentIssue[], extra: Partial<AcademyContentIssue>): void {
  const en = pair.en;
  const ar = pair.ar;
  if (!en || !ar) return;
  if (en.objectiveBlocks.join(',') !== ar.objectiveBlocks.join(',')) error(issues, file, 'English and Arabic objectiveBlocks differ.', extra);
  if (en.blocks.length !== ar.blocks.length) error(issues, file, 'English and Arabic block counts differ.', extra);
  for (let index = 0; index < Math.min(en.blocks.length, ar.blocks.length); index += 1) {
    const enBlock = en.blocks[index];
    const arBlock = ar.blocks[index];
    if (enBlock?.type !== arBlock?.type) error(issues, file, `English and Arabic block type differs at index ${index}.`, extra);
    if (
      enBlock &&
      arBlock &&
      (enBlock.type === 'steps' || enBlock.type === 'order') &&
      (arBlock.type === 'steps' || arBlock.type === 'order')
    ) {
      const enSteps = pictureStepKey(enBlock);
      const arSteps = pictureStepKey(arBlock);
      if (enSteps !== arSteps) {
        error(
          issues,
          file,
          `English and Arabic picture places differ at block ${index} (step pictures: ${enSteps || 'none'} vs ${arSteps || 'none'}); pictures must be in the same places.`,
          extra,
        );
      }
    }
  }
  if (en.quiz.length !== ar.quiz.length) error(issues, file, 'English and Arabic quiz question counts differ.', extra);
  for (let index = 0; index < Math.min(en.quiz.length, ar.quiz.length); index += 1) {
    const left = en.quiz[index]!;
    const right = ar.quiz[index]!;
    if (left.options.length !== right.options.length) error(issues, file, `English and Arabic option counts differ for question ${index + 1}.`, extra);
    if (left.answer !== right.answer) error(issues, file, `English and Arabic answers differ for question ${index + 1}.`, extra);
  }
}

/** Check one field or every field below an academy content directory. */
export function checkAcademyContent(dir: string, options: AcademyCheckOptions = {}): AcademyCheckResult {
  const issues: AcademyContentIssue[] = [];
  const coursesFile = path.join(dir, 'courses.json');
  const dangerFile = path.join(dir, 'dangerous-topics.json');
  const dangerParsed = dangerSchema.safeParse(fs.existsSync(dangerFile) ? readJson(dangerFile) : null);
  const danger: DangerConfig = dangerParsed.success ? dangerParsed.data : { version: 1, fields: {}, modules: [] };
  if (!dangerParsed.success) schemaErrors(issues, path.relative(dir, dangerFile), dangerParsed);
  if (!fs.existsSync(coursesFile)) {
    error(issues, 'courses.json', 'Starting courses.json is missing.');
    return { ok: false, issues, lessons: [], notWrittenYet: { count: 0, slugs: [] } };
  }

  let baseRaw: unknown;
  try { baseRaw = readJson(coursesFile); } catch (cause) {
    error(issues, 'courses.json', `Invalid JSON: ${cause instanceof Error ? cause.message : String(cause)}`);
    return { ok: false, issues, lessons: [], notWrittenYet: { count: 0, slugs: [] } };
  }
  const base = checkSyllabusFile(baseRaw, 'courses.json', false, issues);
  if (!base) return { ok: false, issues, lessons: [], notWrittenYet: { count: 0, slugs: [] } };

  const baseByField = new Map(base.categories.map((category) => [category.slug, category]));
  const knownCategories = knownCategorySlugs(dir, base);
  const knownSlugs = new Map<string, { field: string; level: number }>();
  for (const category of base.categories) {
    for (const location of categoryLessons(category)) {
      knownSlugs.set(location.outline.slug, { field: location.field, level: location.level });
    }
  }
  const globalEffective: CoursesFile = { version: base.version, categories: [...base.categories] };
  const effective: CoursesFile = { version: base.version, categories: [] };
  const sourceByField = new Map<string, string>(
    base.categories.map((category): [string, string] => [category.slug, 'courses.json']),
  );
  const syllabusDir = path.join(dir, 'syllabus');
  const syllabusFiles = jsonFiles(syllabusDir).filter((file) => path.dirname(file) === syllabusDir);
  for (const category of base.categories) {
    if (options.field && category.slug !== options.field) continue;
    effective.categories.push(selectedCategory(category, options));
  }
  for (const syllabusFile of syllabusFiles) {
    const field = path.basename(syllabusFile, '.json');
    const relative = path.relative(dir, syllabusFile).split(path.sep).join('/');
    let raw: unknown;
    try { raw = readJson(syllabusFile); } catch (cause) {
      error(issues, relative, `Invalid JSON: ${cause instanceof Error ? cause.message : String(cause)}`, { field });
      continue;
    }
    const syllabus = checkSyllabusFile(raw, relative, true, issues);
    if (!syllabus || syllabus.categories.length !== 1 || syllabus.categories[0]?.slug !== field) {
      error(issues, relative, `Syllabus file must contain exactly its own "${field}" category.`, { field });
      continue;
    }
    const category = syllabus.categories[0]!;
    const original = baseByField.get(field);
    if (!original && !knownCategories.has(field)) {
      error(issues, relative, `Syllabus field "${field}" is missing from content/categories.json.`, { field });
      continue;
    }
    sourceByField.set(field, relative);
    for (const location of categoryLessons(category, relative)) {
      knownSlugs.set(location.outline.slug, { field: location.field, level: location.level });
    }
    const replacements = new Map(categoryLessons(category, relative).map((location) => [location.outline.slug, location]));
    const missing: string[] = [];
    for (const old of original ? categoryLessons(original) : []) {
      const replacement = replacements.get(old.outline.slug);
      if (!replacement) missing.push(old.outline.slug);
      else if (replacement.level !== old.level || replacement.moduleSlug !== old.moduleSlug) {
        error(issues, relative, `Existing lesson "${old.outline.slug}" changed level or module; expected level ${old.level} in "${old.moduleSlug}".`, { field, slug: old.outline.slug });
      }
    }
    if (missing.length > 0) error(issues, relative, `Syllabus drops existing slug(s): ${missing.join(', ')}.`, { field });
    const globalIndex = globalEffective.categories.findIndex((item) => item.slug === field);
    if (globalIndex >= 0) globalEffective.categories[globalIndex] = category;
    else globalEffective.categories.push(category);
    if (!options.field || field === options.field) {
      const index = effective.categories.findIndex((item) => item.slug === field);
      if (index >= 0) effective.categories[index] = selectedCategory(category, options);
      else effective.categories.push(selectedCategory(category, options));
    }
  }

  // Slugs and prerequisites are global invariants, including during a
  // single-field run: a later database load must not discover a cross-field
  // collision that the filtered check hid.
  checkPrerequisites(globalEffective, issues, sourceByField);
  if (options.field && !effective.categories.some((category) => category.slug === options.field)) {
    error(issues, options.field, `Unknown field "${options.field}".`);
  }

  const locations = new Map<string, LessonLocation>();
  for (const category of effective.categories) {
    const sourceFile = sourceByField.get(category.slug) ?? 'courses.json';
    for (const location of categoryLessons(category, sourceFile)) locations.set(location.outline.slug, location);
    for (const location of categoryLessons(category, sourceFile)) {
      if (location.level < 3) continue;
      const rule = danger.fields[location.field];
      if (!rule) continue;
      const verbs = [...rule.verbs.en, ...rule.verbs.ar];
      const texts = [location.outline.title.en, location.outline.title.ar, ...location.outline.objectives.flatMap((item) => [item.en, item.ar])];
      for (const text of texts) {
        const hit = verbs.find((verb) => containsPhrase(text, verb));
        if (hit) error(issues, location.sourceFile, `Hands-on verb "${hit}" is not allowed in level ${location.level} title/objectives for dangerous field "${location.field}".`, { field: location.field, slug: location.outline.slug, level: location.level });
      }
    }
  }

  const pairs = new Map<string, LessonPair>();
  const lessonDir = path.join(dir, 'lessons');
  for (const filePath of jsonFiles(lessonDir, /\.(en|ar)\.json$/)) {
    const relative = path.relative(dir, filePath).split(path.sep).join('/');
    const match = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.(en|ar)\.json$/.exec(path.basename(filePath));
    if (!match || !match[1] || !match[2]) {
      error(issues, relative, 'Invalid lesson file name; expected <slug>.<en|ar>.json.');
      continue;
    }
    const slug = match[1];
    const locale = match[2] as 'en' | 'ar';
    const location = locations.get(slug);
    const folder = path.basename(path.dirname(filePath));
    if (!location) {
      const known = knownSlugs.get(slug);
      if (known && options.field && known.field !== options.field) {
        if (folder === options.field) {
          error(issues, relative, `Lesson belongs in "${known.field}" folder, found "${folder}".`, { field: known.field, slug });
        }
        continue;
      }
      if (known && options.levels && !options.levels.includes(known.level)) continue;
      error(issues, relative, `Lesson slug "${slug}" is not in the selected syllabus.`, { slug });
      continue;
    }
    if (folder !== location.field) error(issues, relative, `Lesson belongs in "${location.field}" folder, found "${folder}".`, { field: location.field, slug });
    const pair = pairs.get(slug) ?? {};
    if (pair[locale]) error(issues, relative, `Duplicate ${locale} lesson file for "${slug}".`, { field: location.field, slug });
    pair.files = { ...pair.files, [locale]: relative };
    try {
      const parsed = lessonContentSchema.safeParse(readJson(filePath));
      if (!parsed.success) schemaErrors(issues, relative, parsed, { field: location.field, slug, level: location.level });
      else {
        pair[locale] = parsed.data;
        checkLessonContent(
          parsed.data,
          relative,
          locale,
          location,
          danger,
          options.allowUploads === true,
          issues,
        );
      }
    } catch (cause) {
      error(issues, relative, `Invalid JSON: ${cause instanceof Error ? cause.message : String(cause)}`, { field: location.field, slug });
    }
    pairs.set(slug, pair);
  }

  const notWritten: string[] = [];
  const lessons: AcademyCheckedLesson[] = [];
  for (const [slug, location] of [...locations.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const pair = pairs.get(slug);
    const representative = pair?.files?.en ?? pair?.files?.ar ?? `${location.field}/${slug}`;
    if (!pair?.en && !pair?.ar) notWritten.push(slug);
    else {
      if (!pair.en) error(issues, representative, `Missing English lesson file for "${slug}".`, { field: location.field, slug });
      if (!pair.ar) error(issues, representative, `Missing Arabic lesson file for "${slug}".`, { field: location.field, slug });
      checkLanguagePair(pair, representative, issues, { field: location.field, slug, level: location.level });
      checkExerciseSafety(pair, location, issues);
    }
    lessons.push({
      field: location.field,
      slug,
      level: location.level,
      moduleSlug: location.moduleSlug,
      moduleTitle: location.moduleTitle,
      dangerous: dangerForLesson(danger, location).length > 0,
      hasWarning: issues.some((issue) => issue.severity === 'warning' && issue.slug === slug),
    });
  }
  checkPracticalsFile(dir, globalEffective, options, issues);
  notWritten.sort();
  return { ok: issues.every((issue) => issue.severity !== 'error'), issues, lessons, notWrittenYet: { count: notWritten.length, slugs: notWritten } };
}
