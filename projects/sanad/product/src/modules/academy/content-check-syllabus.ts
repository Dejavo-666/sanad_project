import { z } from 'zod';
import { claimsLite } from '@/lib/claims-lite';
import {
  extractAllowedNumbers,
  scanClaims,
  type AllowedNumber,
} from '@/modules/claims/scan';
import { sameValue } from '@/modules/claims/units';
import {
  coursesFileSchema,
  type CoursesFile,
  type LessonContent,
} from './types';
import type {
  AcademyContentIssue,
  LessonLocation,
} from './content-check-types';
import {
  categoryLessons,
  containsPhrase,
  error,
  schemaErrors,
  titleSimilarity,
} from './content-check-utils';

export const dangerSchema = z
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

export type DangerConfig = z.infer<typeof dangerSchema>;

export function dangerForLesson(config: DangerConfig, location: LessonLocation): string[] {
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

export function checkSyllabusFile(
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

export function checkPrerequisites(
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

export function collectStrings(value: unknown, output: Array<{ path: string; text: string }> = [], at = ''): Array<{ path: string; text: string }> {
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

function liteHitAllowed(hit: string, allowed: readonly AllowedNumber[]): boolean {
  if (allowed.length === 0) return false;
  const extracted = extractAllowedNumbers(hit, 'fact');
  return (
    extracted.length > 0 &&
    extracted.every((entry) =>
      allowed.some((allowedEntry) => sameValue(entry, allowedEntry)),
    )
  );
}

function checkTextClaims(
  text: string,
  path: string,
  file: string,
  issues: AcademyContentIssue[],
  extra: Partial<AcademyContentIssue>,
  allowed: readonly AllowedNumber[] = [],
): void {
  if (!text || text.trim().length === 0) return;
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const hit of claimsLite(text)) {
    if (liteHitAllowed(hit, allowed)) continue;
    const key = hit.trim().toLowerCase();
    if (key.length > 0 && !seen.has(key)) {
      seen.add(key);
      labels.push(hit.trim());
    }
  }
  for (const hit of scanClaims(text, [...allowed])) {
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

export function checkClaims(
  content: LessonContent,
  file: string,
  issues: AcademyContentIssue[],
  extra: Partial<AcademyContentIssue>,
  allowed: readonly AllowedNumber[] = [],
): void {
  for (const entry of collectStrings(content)) {
    checkTextClaims(entry.text, entry.path, file, issues, extra, allowed);
  }
}
