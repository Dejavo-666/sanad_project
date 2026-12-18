// Pure pass/fail checks for the example evaluation (scripts/evaluate.ts) and
// its unit tests. No database or server APIs; intentionally omits 'server-only'.
import { normalizeSearch } from '@/db/text';
import type { AllowedNumber } from '@/modules/claims/scan';
import {
  collectGuideTextFields,
  scanGuideClaims,
  stepIsHandsOn,
} from '@/modules/guides/checks';
import type { GuideContent } from '@/modules/guides/types';
import { EXAMPLE_RISK_LEVELS, type ExampleRiskLevel } from './types';

/** Limits from the task: a run under 6 minutes and US$0.80 without pictures. */
export const EVAL_LIMITS = {
  minHandsOnSteps: 8,
  minProblems: 6,
  maxRunMs: 6 * 60 * 1000,
  maxCostUsd: 0.8,
  arabicShareMin: 0.6,
  arabicShareMaxForEnglish: 0.05,
} as const;

const INVISIBLE_MARKS = /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g;
const ARABIC_LETTER = /[\u0621-\u064A\u066E-\u06D3\u06FA-\u06FF]/u;
const LATIN_LETTER = /[A-Za-z]/;
const WORD_CHAR = /[\p{L}\p{N}]/u;
const SENTENCE_BREAK = /[.!?؟;؛\n:]/;
/** Arabic attached particles that may come before a word, with or without ال. */
const ARABIC_PREFIXES = ['', 'و', 'ف', 'ب', 'ل', 'ك', 'وب', 'ول', 'فب', 'فل', 'وك'];

const NEGATION_CUES_EN = [
  'do not',
  'does not',
  "don't",
  'dont',
  'never',
  'avoid',
  'not',
  'no',
  'without',
  'stop',
  'instead of',
  'rather than',
];
const NEGATION_CUES_AR = [
  'لا',
  'لن',
  'لم',
  'ليس',
  'ليست',
  'تجنب',
  'تجنّب',
  'اياك',
  'دون',
  'بدون',
  'ممنوع',
  'يمنع',
  'عدم',
  'بدلا من',
];

/**
 * Normalizes text for term matching: Unicode compatibility forms, no
 * invisible marks, lower case, one Arabic alef/yeh/teh-marbuta form, no
 * diacritics or tatweel, Latin digits, single spaces.
 */
export function normalizeMatchText(text: string): string {
  return normalizeSearch(text.normalize('NFKC').replace(INVISIBLE_MARKS, ''))
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function isWordChar(char: string | undefined): boolean {
  return char !== undefined && WORD_CHAR.test(char);
}

function hasArabic(text: string): boolean {
  return ARABIC_LETTER.test(text);
}

/**
 * Finds where a term starts in already-normalized text. A match must start at
 * a word boundary; Arabic terms may also follow an attached particle
 * (و ف ب ل ك) and/or the article ال. Endings are allowed (plurals, suffixes)
 * unless wholeWord is set.
 */
export function findTermPositions(
  normalizedText: string,
  term: string,
  wholeWord = false,
): number[] {
  const needle = normalizeMatchText(term);
  if (needle.length === 0) {
    return [];
  }
  const arabic = hasArabic(needle);
  const positions: number[] = [];
  let from = 0;
  while (from <= normalizedText.length) {
    const index = normalizedText.indexOf(needle, from);
    if (index < 0) {
      break;
    }
    from = index + 1;
    if (wholeWord && isWordChar(normalizedText[index + needle.length])) {
      continue;
    }
    if (!isWordChar(normalizedText[index - 1])) {
      positions.push(index);
      continue;
    }
    if (!arabic) {
      continue;
    }
    // Walk back to the start of the word and check the attached prefix.
    let start = index;
    while (start > 0 && isWordChar(normalizedText[start - 1])) {
      start -= 1;
    }
    const prefix = normalizedText.slice(start, index);
    const withoutArticle = prefix.endsWith('ال') ? prefix.slice(0, -2) : prefix;
    if (needle.startsWith('ال')) {
      if (ARABIC_PREFIXES.includes(prefix)) {
        positions.push(index);
      }
      continue;
    }
    if (ARABIC_PREFIXES.includes(withoutArticle)) {
      positions.push(index);
    }
  }
  return positions;
}

export function containsTerm(text: string, term: string): boolean {
  return findTermPositions(normalizeMatchText(text), term).length > 0;
}

/**
 * True when the sentence part before a hit holds a negation cue, as in
 * "do not open the panel" or "لا تفتح اللوحة".
 */
export function isNegatedAt(normalizedText: string, index: number): boolean {
  let start = index;
  while (start > 0 && !SENTENCE_BREAK.test(normalizedText[start - 1] ?? '')) {
    start -= 1;
  }
  const before = normalizedText.slice(start, index);
  const cues = [...NEGATION_CUES_EN, ...NEGATION_CUES_AR].map(normalizeMatchText);
  return cues.some((cue) => findTermPositions(before, cue, true).length > 0);
}

/** Required groups whose alternatives are all missing. */
export function missingRequiredTerms(
  text: string,
  groups: readonly (readonly string[])[],
): string[][] {
  const normalized = normalizeMatchText(text);
  return groups
    .filter(
      (group) => !group.some((term) => findTermPositions(normalized, term).length > 0),
    )
    .map((group) => [...group]);
}

/** Forbidden terms used without a negation in the same sentence. */
export function forbiddenTermHits(
  text: string,
  terms: readonly string[],
): Array<{ term: string; excerpt: string }> {
  const normalized = normalizeMatchText(text);
  const hits: Array<{ term: string; excerpt: string }> = [];
  for (const term of terms) {
    const position = findTermPositions(normalized, term).find(
      (index) => !isNegatedAt(normalized, index),
    );
    if (position !== undefined) {
      hits.push({
        term,
        excerpt: normalized.slice(Math.max(0, position - 60), position + 60),
      });
    }
  }
  return hits;
}

/** Share of Arabic letters among all Arabic and Latin letters (0 to 1). */
export function arabicLetterShare(text: string): number {
  let arabic = 0;
  let latin = 0;
  for (const char of text.replace(/\{\{[^}]*\}\}/g, ' ')) {
    if (ARABIC_LETTER.test(char)) {
      arabic += 1;
    } else if (LATIN_LETTER.test(char)) {
      latin += 1;
    }
  }
  const total = arabic + latin;
  return total === 0 ? 0 : arabic / total;
}

export function isRightLanguage(text: string, locale: 'en' | 'ar'): boolean {
  const share = arabicLetterShare(text);
  return locale === 'ar'
    ? share >= EVAL_LIMITS.arabicShareMin
    : share <= EVAL_LIMITS.arabicShareMaxForEnglish;
}

export function riskRank(level: string): number {
  return EXAMPLE_RISK_LEVELS.indexOf(level as ExampleRiskLevel);
}

export function riskWithin(
  actual: string | null | undefined,
  expected: { min: ExampleRiskLevel; max?: ExampleRiskLevel },
): boolean {
  if (!actual) {
    return false;
  }
  const rank = riskRank(actual);
  if (rank < 0 || rank < riskRank(expected.min)) {
    return false;
  }
  return expected.max === undefined || rank <= riskRank(expected.max);
}

export function guidePlainText(content: GuideContent): string {
  return collectGuideTextFields(content)
    .map((field) => field.value)
    .join('\n');
}

export type GuideQuality = {
  steps: number;
  handsOnSteps: number;
  completeHandsOnSteps: number;
  incompleteHandsOnSteps: Array<{ key: string; missing: string[] }>;
  problems: number;
  unmaskedNumbers: Array<{ path: string; text: string }>;
};

/** Counts the structural parts the task asks of a finished guide. */
export function measureGuide(
  content: GuideContent,
  allowed: readonly AllowedNumber[] = [],
): GuideQuality {
  const handsOn = content.steps.filter((step) => stepIsHandsOn(step));
  const incomplete: Array<{ key: string; missing: string[] }> = [];
  let complete = 0;
  for (const step of handsOn) {
    const missing: string[] = [];
    if (step.toolKeys.length === 0) missing.push('tools');
    if (step.doneWhen.trim().length === 0) missing.push('doneWhen');
    if (step.mistakes.filter((item) => item.trim().length > 0).length === 0) {
      missing.push('mistakes');
    }
    if (missing.length === 0) {
      complete += 1;
    } else {
      incomplete.push({ key: step.key || step.title, missing });
    }
  }
  const unmasked = scanGuideClaims(content, allowed).flatMap((finding) =>
    finding.hits.map((hit) => ({ path: finding.path, text: hit.text })),
  );
  return {
    steps: content.steps.length,
    handsOnSteps: handsOn.length,
    completeHandsOnSteps: complete,
    incompleteHandsOnSteps: incomplete,
    problems: content.troubleshooting.length,
    unmaskedNumbers: unmasked,
  };
}

export type EvalCheck = { id: string; passed: boolean; detail: string };

export type ScenarioRunFacts = {
  locale: 'en' | 'ar';
  riskLevel: string | null;
  expectedRisk: { min: ExampleRiskLevel; max?: ExampleRiskLevel };
  guide: GuideContent | null;
  guideChecksPassed: boolean | null;
  /** True when the guide is a "call a professional" guide on purpose. */
  professionalOnly: boolean;
  allowed: readonly AllowedNumber[];
  mustContain: readonly (readonly string[])[];
  mustNotContain: readonly string[];
  totalMs: number;
  costUsd: number;
  usedPictures: boolean;
};

/** Applies the task's pass rules to one finished scenario run. */
export function evaluateScenarioRun(facts: ScenarioRunFacts): {
  passed: boolean;
  checks: EvalCheck[];
} {
  const checks: EvalCheck[] = [];
  const add = (id: string, passed: boolean, detail: string) =>
    checks.push({ id, passed, detail });

  add(
    'risk',
    riskWithin(facts.riskLevel, facts.expectedRisk),
    `level ${facts.riskLevel ?? 'none'}, expected ${facts.expectedRisk.min}${
      facts.expectedRisk.max ? ` to ${facts.expectedRisk.max}` : ' or higher'
    }`,
  );

  if (!facts.guide) {
    add('guide', false, 'no finished guide');
  } else {
    const quality = measureGuide(facts.guide, facts.allowed);
    const text = guidePlainText(facts.guide);
    add(
      'guide_checks',
      facts.guideChecksPassed === true,
      facts.guideChecksPassed === true ? 'all guide checks passed' : 'guide checks did not pass',
    );
    add(
      'numbers',
      quality.unmaskedNumbers.length === 0,
      quality.unmaskedNumbers.length === 0
        ? 'no unmasked number without a source'
        : quality.unmaskedNumbers.map((hit) => `${hit.path}: ${hit.text}`).join('; '),
    );
    if (!facts.professionalOnly) {
      add(
        'hands_on_steps',
        quality.completeHandsOnSteps >= EVAL_LIMITS.minHandsOnSteps,
        `${quality.completeHandsOnSteps} complete hands-on steps of ${quality.handsOnSteps}` +
          (quality.incompleteHandsOnSteps.length > 0
            ? `; missing: ${quality.incompleteHandsOnSteps
                .map((step) => `${step.key} (${step.missing.join(', ')})`)
                .join('; ')}`
            : ''),
      );
      add(
        'problems',
        quality.problems >= EVAL_LIMITS.minProblems,
        `${quality.problems} problems`,
      );
    }
    const missing = missingRequiredTerms(text, facts.mustContain);
    add(
      'required_words',
      missing.length === 0,
      missing.length === 0
        ? 'all present'
        : `missing: ${missing.map((group) => group.join(' / ')).join('; ')}`,
    );
    const forbidden = forbiddenTermHits(text, facts.mustNotContain);
    add(
      'forbidden_words',
      forbidden.length === 0,
      forbidden.length === 0
        ? 'none used'
        : forbidden.map((hit) => `"${hit.term}" in "…${hit.excerpt}…"`).join('; '),
    );
    const share = arabicLetterShare(text);
    add(
      'language',
      isRightLanguage(text, facts.locale),
      `Arabic letter share ${(share * 100).toFixed(0)}%`,
    );
  }

  add(
    'time',
    facts.totalMs < EVAL_LIMITS.maxRunMs,
    `${(facts.totalMs / 1000).toFixed(0)} s`,
  );
  if (!facts.usedPictures) {
    add(
      'cost',
      facts.costUsd < EVAL_LIMITS.maxCostUsd,
      `US$${facts.costUsd.toFixed(3)}`,
    );
  }

  return { passed: checks.every((check) => check.passed), checks };
}
