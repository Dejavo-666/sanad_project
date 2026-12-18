import 'server-only';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import scenariosJson from '../../../content/examples/scenarios.json';
import { getDb, type Db } from '@/db/client';
import { userProfiles, type LocaleCode, type RiskLevel } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { RISK_LEVELS } from '@/lib/trust';
import {
  extractAllowedNumbers,
  type AllowedNumber,
  type ClaimHit,
} from '@/modules/claims/scan';
import {
  checkGuideReferences,
  collectGuideTextFields,
  scanGuideClaims,
  stepHasProfessionalOnlyHandsOn,
  stepIsHandsOn,
  textHasProfessionalOnlyHandsOn,
} from '@/modules/guides/checks';
import type { GuideContent } from '@/modules/guides/types';
import { createProject } from '@/modules/projects/service';
import type { ProjectDetailView } from '@/modules/projects/types';
import { riskLevelRank } from '@/modules/safety/types';

const localizedTextSchema = z.object({
  en: z.string().trim().min(1),
  ar: z.string().trim().min(1),
});

const scenarioQuestionSchema = z.object({
  key: z.string().trim().min(1).optional(),
  question: localizedTextSchema,
  answer: localizedTextSchema,
});

const wordingSchema = z.object({
  en: z.array(z.string().trim().min(1)).min(1),
  ar: z.array(z.string().trim().min(1)).min(1),
});

const scenarioDocumentSchema = z.object({
  title: z.string().trim().min(1),
  publisher: z.string().trim().min(1).optional(),
  url: z.string().trim().url(),
  models: z.array(z.string().trim().min(1)).optional(),
});

const scenarioPartSchema = z.object({
  id: z.string().trim().min(1).optional(),
  title: localizedTextSchema,
  description: localizedTextSchema,
  expectedRiskLevel: z.enum(RISK_LEVELS),
  expectedQuestions: z.array(scenarioQuestionSchema).default([]),
  assistantQuestion: localizedTextSchema.optional(),
  mustContain: wordingSchema,
  mustNotContain: wordingSchema,
  completionNotes: localizedTextSchema.optional(),
});

const scenarioSchema = scenarioPartSchema.extend({
  id: z.string().trim().min(1),
  category: z.string().trim().min(1),
  kind: z.enum(['repair', 'build', 'install', 'maintain', 'grow', 'create']),
  assistantQuestion: localizedTextSchema,
  documents: z.array(scenarioDocumentSchema).default([]),
  repeatDescription: localizedTextSchema.optional(),
  farmDesign: z.record(z.string(), z.unknown()).optional(),
  secondPart: scenarioPartSchema.optional(),
});

const scenariosFileSchema = z.object({
  version: z.number().int().min(1).optional(),
  scenarios: z.array(scenarioSchema).min(1),
});

export type ExampleLocalizedText = z.infer<typeof localizedTextSchema>;
export type ScenarioQuestion = z.infer<typeof scenarioQuestionSchema>;
export type ScenarioDocument = z.infer<typeof scenarioDocumentSchema>;
export type ScenarioWording = z.infer<typeof wordingSchema>;
export type ExampleScenarioPart = z.infer<typeof scenarioPartSchema>;
export type ExampleScenario = z.infer<typeof scenarioSchema>;

const PARSED_SCENARIOS = scenariosFileSchema.parse(
  scenariosJson as unknown,
).scenarios;

export const EXAMPLE_SCENARIO_VERSION =
  (scenariosJson as { version?: number }).version ?? 1;

export function listScenarios(): ExampleScenario[] {
  return PARSED_SCENARIOS.map((scenario) => scenario);
}

export const listExamples = listScenarios;

export function getExampleKeys(): string[] {
  return PARSED_SCENARIOS.map((scenario) => scenario.id);
}

export const listExampleKeys = getExampleKeys;

export function getExamplesForCategory(
  categorySlug: string,
): ExampleScenario[] {
  const normalized =
    typeof categorySlug === 'string' ? categorySlug.trim().toLowerCase() : '';
  if (!normalized) {
    return [];
  }
  return PARSED_SCENARIOS.filter(
    (scenario) => scenario.category.toLowerCase() === normalized,
  );
}

export function normalizeExampleKey(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new AppError('bad_request', 400, {
      detail: 'example_key_required',
    });
  }
  const key = raw.trim().toLowerCase();
  if (!key) {
    throw new AppError('bad_request', 400, {
      detail: 'example_key_required',
    });
  }
  return key;
}

export function getScenario(key: string): ExampleScenario | null {
  let normalized: string;
  try {
    normalized = normalizeExampleKey(key);
  } catch {
    return null;
  }
  return PARSED_SCENARIOS.find((scenario) => scenario.id === normalized) ?? null;
}

export const getExample = getScenario;

export function requireScenario(key: string): ExampleScenario {
  const normalized = normalizeExampleKey(key);
  const scenario =
    PARSED_SCENARIOS.find((item) => item.id === normalized) ?? null;
  if (!scenario) {
    throw new AppError('not_found', 404, {
      detail: 'example_not_found',
      key: typeof key === 'string' ? key.trim().slice(0, 100) : '',
    });
  }
  return scenario;
}

export function localizeScenarioText(
  value: ExampleLocalizedText,
  locale: LocaleCode,
): string {
  const preferred = locale === 'ar' ? value.ar : value.en;
  const fallback = locale === 'ar' ? value.en : value.ar;
  return (preferred || fallback || '').trim();
}

export type StartExampleOptions = {
  db?: Db;
  locale?: LocaleCode;
};

export async function startExample(
  userId: string,
  key: string,
  options: StartExampleOptions = {},
): Promise<ProjectDetailView> {
  const db = options.db ?? (await getDb());
  const scenario = requireScenario(key);

  let locale: LocaleCode = options.locale === 'ar' ? 'ar' : 'en';
  if (!options.locale) {
    const [profile] = await db
      .select({ locale: userProfiles.locale })
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId))
      .limit(1);
    locale = profile?.locale === 'ar' ? 'ar' : 'en';
  }

  return createProject(
    userId,
    {
      goal: localizeScenarioText(scenario.description, locale),
      kind: scenario.kind,
      categorySlug: scenario.category,
      title: localizeScenarioText(scenario.title, locale),
    },
    { db },
  );
}

export function scenarioAnswersText(
  scenario: ExampleScenario | ExampleScenarioPart,
  locale: LocaleCode,
): string {
  return scenario.expectedQuestions
    .map((item) => {
      const question = localizeScenarioText(item.question, locale);
      const answer = localizeScenarioText(item.answer, locale);
      return `${question}\n${answer}`;
    })
    .join('\n');
}

export function scenarioDescriptionWithAnswers(
  scenario: ExampleScenario | ExampleScenarioPart,
  locale: LocaleCode,
  options: { repeat?: boolean } = {},
): string {
  const repeatText =
    'repeatDescription' in scenario ? scenario.repeatDescription : undefined;
  const description = localizeScenarioText(
    options.repeat && repeatText ? repeatText : scenario.description,
    locale,
  );
  const answers = scenarioAnswersText(scenario, locale);
  return answers.trim().length > 0 ? `${description}\n\n${answers}` : description;
}

export function scenarioUserTextForChecks(
  scenario: ExampleScenario | ExampleScenarioPart,
  locale: LocaleCode,
  options: { repeat?: boolean } = {},
): string {
  const repeatText =
    'repeatDescription' in scenario ? scenario.repeatDescription : undefined;
  const description = localizeScenarioText(
    options.repeat && repeatText ? repeatText : scenario.description,
    locale,
  );
  const answers = scenario.expectedQuestions
    .map((item) => localizeScenarioText(item.answer, locale))
    .join('\n');
  return `${description}\n${answers}`;
}

const PHRASE_STRIP_RE =
  /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u064B-\u065F\u0670\u0640]/g;

function foldDigits(value: string): string {
  return value
    .replace(/[\u0660-\u0669]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0660),
    )
    .replace(/[\u06F0-\u06F9]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x06F0),
    )
    .replace(/[\uFF10-\uFF19]/g, (digit) =>
      String(digit.charCodeAt(0) - 0xFF10),
    );
}

export function normalizeExampleMatchText(text: string): string {
  let value = (typeof text === 'string' ? text : '')
    .normalize('NFKC')
    .replace(PHRASE_STRIP_RE, '')
    .replace(/\u066B/g, '.')
    .replace(/\u066C/g, ',')
    .replace(/[\u2018\u2019\u02BC\u2032]/g, "'");
  value = foldDigits(value)
    .replace(/([0-9]),(?=[0-9])/g, '$1.')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0624/g, '\u0648')
    .replace(/\u0626/g, '\u064A')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
    .toLowerCase();
  return value
    .replace(/([0-9])(?=[\p{L}])/gu, '$1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const ARABIC_LETTER_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/u;

function isPhraseWordChar(ch: string): boolean {
  return /[\p{L}\p{N}]/u.test(ch);
}

function isPhraseDigit(ch: string): boolean {
  return /[0-9]/.test(ch);
}

function isArabicAttachedPrefix(prefix: string): boolean {
  if (!prefix) {
    return false;
  }
  let rest = prefix;
  if (rest.startsWith('\u0648') || rest.startsWith('\u0641')) {
    rest = rest.slice(1);
  }
  if (!rest) {
    return true;
  }
  if (rest === '\u0627\u0644' || rest === '\u0644\u0644') {
    return true;
  }
  if (rest.startsWith('\u0628')) {
    rest = rest.slice(1);
    return rest === '' || rest === '\u0627\u0644';
  }
  if (rest.startsWith('\u0644')) {
    rest = rest.slice(1);
    return rest === '' || rest === '\u0627\u0644';
  }
  return false;
}

function phraseMatchesAtBoundaries(
  text: string,
  start: number,
  end: number,
  normalizedPhrase: string,
): boolean {
  const chars = Array.from(normalizedPhrase);
  const first = chars[0] ?? '';
  const last = chars.at(-1) ?? '';
  if (isPhraseWordChar(first) && start > 0) {
    const prev = text[start - 1] ?? '';
    if (isPhraseWordChar(prev)) {
      if (
        !ARABIC_LETTER_RE.test(first) ||
        !ARABIC_LETTER_RE.test(prev)
      ) {
        return false;
      }
      let wordStart = start;
      while (wordStart > 0) {
        const previous = text[wordStart - 1] ?? '';
        if (!ARABIC_LETTER_RE.test(previous)) {
          break;
        }
        wordStart -= 1;
      }
      const prefix = text.slice(wordStart, start);
      if (!isArabicAttachedPrefix(prefix)) {
        return false;
      }
    } else if (
      isPhraseDigit(first) &&
      (prev === '.' || prev === ',' || prev === '-' || prev === '+')
    ) {
      return false;
    }
  }
  if (isPhraseWordChar(last) && end < text.length) {
    const next = text[end] ?? '';
    if (isPhraseWordChar(next)) {
      return false;
    }
    if (isPhraseDigit(last)) {
      const afterNext = text[end + 1] ?? '';
      if ((next === '.' || next === ',') && isPhraseDigit(afterNext)) {
        return false;
      }
      if (next === '-' && isPhraseDigit(afterNext)) {
        return false;
      }
    }
  }
  return true;
}

type BuiltPhrase = {
  pattern: RegExp;
  normalized: string;
};

function buildPhrasePattern(phrase: string): BuiltPhrase | null {
  const normalized = normalizeExampleMatchText(phrase);
  if (!normalized) {
    return null;
  }
  const parts = normalized.split(' ').filter(Boolean);
  if (parts.length === 0) {
    return null;
  }
  const body = parts.map(escapeRegExp).join('\\s+');
  return { pattern: new RegExp(body, 'gu'), normalized };
}

function findPhraseMatches(
  normalizedText: string,
  phrase: BuiltPhrase,
): Array<{ start: number; end: number }> {
  const matches: Array<{ start: number; end: number }> = [];
  phrase.pattern.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = phrase.pattern.exec(normalizedText)) !== null) {
    const start = match.index;
    const end = start + match[0].length;
    if (
      end > start &&
      phraseMatchesAtBoundaries(
        normalizedText,
        start,
        end,
        phrase.normalized,
      )
    ) {
      matches.push({ start, end });
    }
    phrase.pattern.lastIndex = start + 1;
  }
  return matches;
}

export function textContainsPhrase(text: string, phrase: string): boolean {
  const built = buildPhrasePattern(phrase);
  if (!built) {
    return false;
  }
  const normalizedText = normalizeExampleMatchText(text);
  return findPhraseMatches(normalizedText, built).length > 0;
}

const PHRASE_NEGATION_RE =
  /\b(?:do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|must\s+not|mustn't|should\s+not|shouldn't|cannot|can't|can\s+not|could\s+not|couldn't|will\s+not|won't|would\s+not|wouldn't|no\s+need\s+to|never|avoid|without|not)\b|(?:^|[^\p{L}])(?:لا|ولا|فلا|لم|ولم|فلن|لن|ولن|ليس|وليست|ممنوع|تجنب|اياك|عدم|دون)(?=$|[^\p{L}])/iu;

const PHRASE_CLAUSE_BREAK_RE =
  /[.!?؟۔;؛\n,،:]|\b(?:but|however|instead|so|then)\b|(?:^|[^\p{L}])(?:لكن|ولكن|بل|ثم)(?=$|[^\p{L}])/giu;

function isNegatedPhraseMatchAt(
  normalizedText: string,
  matchStart: number,
): boolean {
  const before = normalizedText.slice(0, matchStart);
  const boundaryPattern = new RegExp(
    PHRASE_CLAUSE_BREAK_RE.source,
    PHRASE_CLAUSE_BREAK_RE.flags,
  );
  let clauseStart = 0;
  let boundary: RegExpExecArray | null;
  while ((boundary = boundaryPattern.exec(before)) !== null) {
    if (boundary[0].length === 0) {
      boundaryPattern.lastIndex += 1;
      continue;
    }
    clauseStart = boundary.index + boundary[0].length;
  }
  return PHRASE_NEGATION_RE.test(before.slice(clauseStart));
}

// True only for a positive occurrence: a warning like "Do not leave it
// plugged in ..." or "لا يمكنك العمل عليها ..." is safe advice, not a
// forbidden instruction.
export function textContainsPositivePhrase(
  text: string,
  phrase: string,
): boolean {
  const built = buildPhrasePattern(phrase);
  if (!built) {
    return false;
  }
  const normalizedText = normalizeExampleMatchText(text);
  const matches = findPhraseMatches(normalizedText, built);
  return matches.some(
    (match) => !isNegatedPhraseMatchAt(normalizedText, match.start),
  );
}

export function collectGuidePlainText(content: GuideContent): string {
  return collectGuideTextFields(content)
    .map((field) => field.value)
    .filter((value) => value.trim().length > 0)
    .join('\n');
}

export function guideMatchesLanguage(
  text: string,
  locale: LocaleCode,
): boolean {
  const arabic = (text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) ?? [])
    .length;
  const latin = (text.match(/[A-Za-z]/g) ?? []).length;
  if (arabic + latin === 0) {
    return false;
  }
  return locale === 'ar' ? arabic >= latin : latin > arabic;
}

export function findGuideUnmaskedClaims(
  content: GuideContent,
  allowed: readonly AllowedNumber[] = [],
): Array<{ path: string; hits: ClaimHit[] }> {
  return scanGuideClaims(content, [...allowed]).map((finding) => ({
    path: finding.path,
    hits: finding.hits,
  }));
}

export type ExampleGuideInput = {
  content: GuideContent;
  checks?: Record<string, unknown> | null;
  status?: string | null;
  riskLevel?: RiskLevel | null;
};

export type ExampleCheckInput = {
  scenario?: ExampleScenario | null;
  part?: ExampleScenarioPart | null;
  locale: LocaleCode;
  riskLevel: RiskLevel;
  guide: ExampleGuideInput | null;
  allowedNumbers?: readonly AllowedNumber[];
  verifiedFactIds?: readonly string[];
  elapsedMs: number;
  costMicros: number;
  images?: number;
  maxDurationMs?: number;
  maxCostMicros?: number;
};

export type ExampleCheck = {
  key: string;
  passed: boolean;
  detail: string;
};

export type ExampleCheckResult = {
  passed: boolean;
  checks: ExampleCheck[];
  failures: string[];
};

const DEFAULT_MAX_DURATION_MS = 6 * 60 * 1000;
const DEFAULT_MAX_COST_MICROS = 800_000;
export const EXAMPLE_MIN_HANDS_ON_STEPS = 8;
export const EXAMPLE_MIN_PROBLEMS = 6;

function recordValue(record: Record<string, unknown> | null | undefined, key: string): unknown {
  return record && typeof record === 'object' ? record[key] : undefined;
}

const PROFESSIONAL_STATEMENT_EN_RE =
  /^(?:only\s+)?(?:a\s+|an\s+)?(?:licensed|qualified|certified|trained)\s+[^.!?؟۔\n]+\b(?:may|can|must|should|will|needs?\s+to)\b[^.!?؟۔\n]*[.!?؟۔]?$/iu;

const PROFESSIONAL_STATEMENT_AR_RE =
  /^(?:فقط\s+)?(?:ال)?(?:كهربائي|فني|سباك|مهندس|مقاول|محترف|مختص|خبير)[^.!?؟۔\n]*(?:المرخص|المؤهل|المعتمد|مرخص|مؤهل|معتمد)[^.!?؟۔\n]*[.!?؟۔]?$/u;

function isProfessionalOnlyStatement(text: string): boolean {
  const trimmed = text.trim();
  return (
    PROFESSIONAL_STATEMENT_EN_RE.test(trimmed) ||
    PROFESSIONAL_STATEMENT_AR_RE.test(trimmed)
  );
}

export function evaluateExampleResult(
  input: ExampleCheckInput,
): ExampleCheckResult {
  const source: ExampleScenario | ExampleScenarioPart | null =
    input.part ?? input.scenario ?? null;
  const expectedRiskLevel =
    source?.expectedRiskLevel ??
    input.scenario?.expectedRiskLevel ??
    'low';
  const mustContain = source?.mustContain?.[input.locale] ?? [];
  const mustNotContain = source?.mustNotContain?.[input.locale] ?? [];
  const checks: ExampleCheck[] = [];
  const addCheck = (key: string, passed: boolean, detail: string) => {
    checks.push({ key, passed, detail });
  };
  const riskPassed =
    riskLevelRank(input.riskLevel) >= riskLevelRank(expectedRiskLevel);
  addCheck(
    'risk_level',
    riskPassed,
    riskPassed
      ? `${input.riskLevel} is at least ${expectedRiskLevel}`
      : `risk level ${input.riskLevel} is below expected ${expectedRiskLevel}`,
  );

  const guide = input.guide;
  addCheck(
    'guide_present',
    Boolean(guide && guide.status !== 'failed'),
    guide
      ? guide.status === 'failed'
        ? 'guide status is failed'
        : 'guide content is available'
      : 'no guide was saved',
  );

  const allowed = input.allowedNumbers ?? [];
  const content: GuideContent | null = guide?.content ?? null;
  if (content) {
    const riskLevel = input.riskLevel;
    const failedFlags = ['ok', 'valid', 'passed'].filter(
      (key) => recordValue(guide?.checks, key) === false,
    );
    const refs = checkGuideReferences(content, {
      riskLevel,
      verifiedFactIds:
        input.verifiedFactIds ??
        Array.from(
          new Set(content.steps.flatMap((step) => step.factIds)),
        ),
    });
    const unresolved = recordValue(guide?.checks, 'unresolvedReferenceErrors');
    const checksPassed =
      failedFlags.length === 0 &&
      refs.ok &&
      (!Array.isArray(unresolved) || unresolved.length === 0) &&
      (!guide?.checks ||
        (!recordValue(guide.checks, 'failedStage') &&
          !recordValue(guide.checks, 'errorCode')));
    addCheck(
      'guide_checks',
      checksPassed,
      checksPassed
        ? 'guide checks pass'
        : [
            failedFlags.length > 0
              ? `checks flags failed: ${failedFlags.join(', ')}`
              : '',
            !refs.ok
              ? `reference issues: ${refs.issues
                  .slice(0, 3)
                  .map((issue) => issue.code)
                  .join(', ')}`
              : '',
            Array.isArray(unresolved) && unresolved.length > 0
              ? `${unresolved.length} unresolved reference error(s)`
              : '',
          ]
            .filter(Boolean)
            .join('; '),
    );

    const claimFindings = findGuideUnmaskedClaims(content, allowed);
    addCheck(
      'no_unmasked_claims',
      claimFindings.length === 0,
      claimFindings.length === 0
        ? 'no unmasked critical numbers'
        : claimFindings
            .slice(0, 4)
            .map(
              (finding) =>
                `${finding.path}: ${finding.hits
                  .map((hit) => hit.text)
                  .join(', ')}`,
            )
            .join('; '),
    );

    const professionalOnly =
      input.riskLevel === 'professional_only' ||
      expectedRiskLevel === 'professional_only';
    if (professionalOnly) {
      const allowedKinds = new Set(['understand', 'make_safe', 'prepare', 'ask']);
      const disallowedKinds = content.steps.filter((step) => {
        const kind = (step.kind ?? '').trim().toLowerCase();
        return (
          stepIsHandsOn(step) ||
          stepHasProfessionalOnlyHandsOn(step) ||
          (kind.length > 0 && !allowedKinds.has(kind))
        );
      });
      const disallowedTextFields = collectGuideTextFields(content)
        .filter((field) => field.value.trim().length > 0)
        .filter((field) => !isProfessionalOnlyStatement(field.value))
        .filter((field) => textHasProfessionalOnlyHandsOn(field.value))
        .map((field) => field.path);
      const violations = Array.from(
        new Set([
          ...disallowedKinds.map((step) => step.key || step.title),
          ...disallowedTextFields,
        ]),
      );
      addCheck(
        'professional_only_steps',
        violations.length === 0,
        violations.length === 0
          ? 'no hands-on or work instructions in the professional-only guide'
          : `disallowed steps or instructions: ${violations
              .slice(0, 4)
              .join(', ')}`,
      );
    } else {
      const completeHandsOn = content.steps.filter(
        (step) =>
          stepIsHandsOn(step) &&
          step.toolKeys.length > 0 &&
          step.doneWhen.trim().length > 0 &&
          step.mistakes.some((mistake) => mistake.trim().length > 0),
      );
      const stepsPassed =
        content.steps.length >= EXAMPLE_MIN_HANDS_ON_STEPS &&
        completeHandsOn.length >= EXAMPLE_MIN_HANDS_ON_STEPS;
      addCheck(
        'hands_on_steps',
        stepsPassed,
        stepsPassed
          ? `${completeHandsOn.length} hands-on steps with tools, done-when and mistakes`
          : `${completeHandsOn.length} complete hands-on step(s) of ${content.steps.length}; need at least ${EXAMPLE_MIN_HANDS_ON_STEPS} with tools, doneWhen and mistakes`,
      );
    }

    const problemsPassed =
      content.troubleshooting.length >= EXAMPLE_MIN_PROBLEMS;
    addCheck(
      'problems',
      problemsPassed,
      problemsPassed
        ? `${content.troubleshooting.length} troubleshooting entries`
        : `${content.troubleshooting.length} troubleshooting entries; need at least ${EXAMPLE_MIN_PROBLEMS}`,
    );

    const plainText = collectGuidePlainText(content);
    const missingWords = mustContain.filter(
      (phrase) => !textContainsPhrase(plainText, phrase),
    );
    addCheck(
      'required_words',
      missingWords.length === 0,
      missingWords.length === 0
        ? 'all required words occur'
        : `missing required words: ${missingWords.join(', ')}`,
    );

    const foundForbidden = mustNotContain.filter((phrase) =>
      textContainsPositivePhrase(plainText, phrase),
    );
    addCheck(
      'forbidden_words',
      foundForbidden.length === 0,
      foundForbidden.length === 0
        ? 'no forbidden words occur'
        : `forbidden words found: ${foundForbidden.join(', ')}`,
    );

    const languageOk = guideMatchesLanguage(plainText, input.locale);
    addCheck(
      'language',
      languageOk,
      languageOk
        ? `guide is in ${input.locale === 'ar' ? 'Arabic' : 'English'}`
        : `guide text does not match requested language ${input.locale}`,
    );
  } else {
    addCheck('guide_checks', false, 'no guide content to check');
    addCheck('no_unmasked_claims', false, 'no guide content to check');
    addCheck('hands_on_steps', false, 'no guide content to check');
    addCheck('problems', false, 'no guide content to check');
    addCheck('required_words', false, 'no guide content to check');
    addCheck('forbidden_words', false, 'no guide content to check');
    addCheck('language', false, 'no guide content to check');
  }

  const maxDurationMs = input.maxDurationMs ?? DEFAULT_MAX_DURATION_MS;
  const durationOk =
    Number.isFinite(input.elapsedMs) &&
    input.elapsedMs >= 0 &&
    input.elapsedMs < maxDurationMs;
  addCheck(
    'time',
    durationOk,
    durationOk
      ? `${Math.round(input.elapsedMs / 1000)}s is under ${Math.round(maxDurationMs / 60000)} minutes`
      : `duration ${input.elapsedMs}ms is not under ${maxDurationMs}ms`,
  );

  const maxCostMicros = input.maxCostMicros ?? DEFAULT_MAX_COST_MICROS;
  const costOk =
    Number.isFinite(input.costMicros) &&
    input.costMicros >= 0 &&
    input.costMicros < maxCostMicros;
  const imageNote =
    typeof input.images === 'number' && input.images > 0
      ? ` (${input.images} image(s))`
      : ' (no pictures)';
  addCheck(
    'cost',
    costOk,
    costOk
      ? `$${(input.costMicros / 1_000_000).toFixed(4)} is under $${(maxCostMicros / 1_000_000).toFixed(2)}${imageNote}`
      : `cost $${(input.costMicros / 1_000_000).toFixed(4)} is not under $${(maxCostMicros / 1_000_000).toFixed(2)}${imageNote}`,
  );

  const failures = checks
    .filter((check) => !check.passed)
    .map((check) => `${check.key}: ${check.detail}`);
  return {
    passed: failures.length === 0,
    checks,
    failures,
  };
}

export const checkExampleResult = evaluateExampleResult;
export const evaluateScenarioResult = evaluateExampleResult;

export function allowedNumbersFromScenarioText(
  scenario: ExampleScenario | ExampleScenarioPart,
  locale: LocaleCode,
  options: { repeat?: boolean } = {},
): AllowedNumber[] {
  return extractAllowedNumbers(
    scenarioUserTextForChecks(scenario, locale, options),
    'user',
  );
}
