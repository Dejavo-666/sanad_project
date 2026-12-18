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
  stepIsHandsOn,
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
  return foldDigits(
    (typeof text === 'string' ? text : '')
      .normalize('NFKC')
      .replace(PHRASE_STRIP_RE, '')
      .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0626/g, '\u064A')
      .replace(/[\u2010-\u2015\u2212]/g, '-')
      .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
      .toLowerCase(),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function phraseRegExp(phrase: string): RegExp | null {
  const normalized = normalizeExampleMatchText(phrase);
  if (!normalized) {
    return null;
  }
  const body = normalized.split(' ').map(escapeRegExp).join('\\s+');
  const first = Array.from(normalized)[0] ?? '';
  const last = Array.from(normalized).at(-1) ?? '';
  const left = /[\p{L}\p{N}]/u.test(first) ? '(?<![\\p{L}\\p{N}])' : '';
  const right = /[\p{L}\p{N}]/u.test(last) ? '(?![\\p{L}\\p{N}])' : '';
  return new RegExp(`${left}${body}${right}`, 'u');
}

export function textContainsPhrase(text: string, phrase: string): boolean {
  const pattern = phraseRegExp(phrase);
  if (!pattern) {
    return false;
  }
  return pattern.test(normalizeExampleMatchText(text));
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
    const refs = checkGuideReferences(content, { riskLevel });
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
      const disallowedKinds = content.steps.filter((step) => {
        const kind = (step.kind ?? '').trim().toLowerCase();
        const allowedKinds = new Set(['understand', 'make_safe', 'prepare', 'ask']);
        return (
          stepIsHandsOn(step) || (kind.length > 0 && !allowedKinds.has(kind))
        );
      });
      addCheck(
        'professional_only_steps',
        disallowedKinds.length === 0,
        disallowedKinds.length === 0
          ? 'no hands-on or work instructions in the professional-only guide'
          : `disallowed steps: ${disallowedKinds
              .map((step) => step.key || step.title)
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
      textContainsPhrase(plainText, phrase),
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
