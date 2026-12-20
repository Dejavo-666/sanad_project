import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import type {
  CoursesCategoryOutline,
  CoursesFile,
} from './types';
import type {
  AcademyCheckOptions,
  AcademyContentIssue,
  LessonLocation,
} from './content-check-types';

const commonWords = new Set([
  'a', 'an', 'and', 'as', 'at', 'basic', 'basics', 'before', 'by', 'for', 'from',
  'how', 'in', 'into', 'introduction', 'of', 'on', 'or', 'the', 'to', 'understanding',
  'using', 'what', 'when', 'with', 'your', 'في', 'على', 'عن', 'إلى', 'الى', 'من',
  'مع', 'كيف', 'ماذا', 'متى', 'أساسيات', 'اساسيات', 'مقدمة', 'فهم', 'استخدام',
]);

export function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as unknown;
}

export function knownCategorySlugs(dir: string, base: CoursesFile): Set<string> {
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

export function jsonFiles(dir: string, suffix?: RegExp): string[] {
  if (!fs.existsSync(dir)) return [];
  const output: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) output.push(...jsonFiles(full, suffix));
    else if (entry.isFile() && entry.name.endsWith('.json') && (!suffix || suffix.test(entry.name))) output.push(full);
  }
  return output;
}

export function error(
  issues: AcademyContentIssue[],
  file: string,
  reason: string,
  extra: Partial<AcademyContentIssue> = {},
): void {
  issues.push({ file, reason, severity: 'error', ...extra });
}

export function warning(
  issues: AcademyContentIssue[],
  file: string,
  reason: string,
  extra: Partial<AcademyContentIssue> = {},
): void {
  issues.push({ file, reason, severity: 'warning', ...extra });
}

export function schemaErrors(
  issues: AcademyContentIssue[],
  file: string,
  result: { success: false; error: z.ZodError },
  extra: Partial<AcademyContentIssue> = {},
): void {
  for (const issue of result.error.issues) {
    error(issues, file, `Schema: ${issue.path.join('.') || 'file'}: ${issue.message}`, extra);
  }
}

export function categoryLessons(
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

export function selectedCategory(category: CoursesCategoryOutline, options: AcademyCheckOptions): CoursesCategoryOutline {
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

export function titleSimilarity(a: string, b: string): number {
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
