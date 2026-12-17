import crypto from 'node:crypto';
import type { AcademyCheckedLesson, AcademyCheckResult } from './content-checks';

export type ReviewSampleItem = {
  field: string;
  slug: string;
  level: number;
  locale: 'en' | 'ar';
  reason: 'warning' | 'dangerous' | 'routine' | 'arabic';
};

export type ReviewSampleOptions = {
  seed?: string;
};

function score(seed: string, lesson: AcademyCheckedLesson): string {
  return crypto.createHash('sha256').update(`${seed}:${lesson.field}:${lesson.slug}`).digest('hex');
}

function bySeed(seed: string) {
  return (a: AcademyCheckedLesson, b: AcademyCheckedLesson) =>
    score(seed, a).localeCompare(score(seed, b)) || a.slug.localeCompare(b.slug);
}

/**
 * Reproducible human-review selection: every warning, one in three dangerous
 * lessons, one in six other lessons (all read in English), and two Arabic
 * lessons. The Arabic pair is picked from every written lesson, preferring
 * lessons not already in the English sample, so small fields still get two.
 */
export function reviewSample(
  result: AcademyCheckResult,
  options: ReviewSampleOptions = {},
): ReviewSampleItem[] {
  const seed = options.seed ?? 'sanad-academy-review-v1';
  const candidates = result.lessons.filter(
    (lesson) => !result.notWrittenYet.slugs.includes(lesson.slug),
  );
  const selected = new Map<string, ReviewSampleItem>();
  for (const lesson of candidates.filter((item) => item.hasWarning).sort(bySeed(seed))) {
    selected.set(lesson.slug, { field: lesson.field, slug: lesson.slug, level: lesson.level, locale: 'en', reason: 'warning' });
  }
  const dangerous = candidates.filter((lesson) => lesson.dangerous).sort(bySeed(seed));
  dangerous.forEach((lesson, index) => {
    if (index % 3 === 0 && !selected.has(lesson.slug)) {
      selected.set(lesson.slug, { field: lesson.field, slug: lesson.slug, level: lesson.level, locale: 'en', reason: 'dangerous' });
    }
  });
  const routine = candidates.filter((lesson) => !lesson.dangerous).sort(bySeed(seed));
  routine.forEach((lesson, index) => {
    if (index % 6 === 0 && !selected.has(lesson.slug)) {
      selected.set(lesson.slug, { field: lesson.field, slug: lesson.slug, level: lesson.level, locale: 'en', reason: 'routine' });
    }
  });
  const arabicOrder = [...candidates].sort(bySeed(`${seed}:ar`));
  const arabic = [
    ...arabicOrder.filter((lesson) => !selected.has(lesson.slug)),
    ...arabicOrder.filter((lesson) => selected.has(lesson.slug)),
  ].slice(0, 2);
  const items = [...selected.values()];
  for (const lesson of arabic) {
    items.push({ field: lesson.field, slug: lesson.slug, level: lesson.level, locale: 'ar', reason: 'arabic' });
  }
  return items.sort((a, b) =>
    a.field.localeCompare(b.field) || a.slug.localeCompare(b.slug) || a.locale.localeCompare(b.locale),
  );
}
