// Pure filesystem content checks shared by Vitest and the academy CLI.
import fs from 'node:fs';
import path from 'node:path';
import { lessonContentSchema, type CoursesFile } from './types';
import type {
  AcademyCheckedLesson,
  AcademyCheckOptions,
  AcademyCheckResult,
  AcademyContentIssue,
  LessonLocation,
  LessonPair,
} from './content-check-types';
import {
  dangerSchema,
  checkPrerequisites,
  checkSyllabusFile,
  dangerForLesson,
  type DangerConfig,
} from './content-check-syllabus';
import { checkLessonContent, checkLanguagePair } from './content-check-lesson';
import { checkExerciseSafety } from './content-check-exercises';
import { checkPracticalsFile } from './content-check-practicals';
import {
  categoryLessons,
  containsPhrase,
  error,
  jsonFiles,
  knownCategorySlugs,
  readJson,
  schemaErrors,
  selectedCategory,
} from './content-check-utils';

export type {
  AcademyCheckedLesson,
  AcademyCheckOptions,
  AcademyCheckResult,
  AcademyContentIssue,
} from './content-check-types';
export { arabicWordMatches, containsPhrase } from './content-check-utils';
export { countLessonWords, sentenceCount } from './content-check-syllabus';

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
