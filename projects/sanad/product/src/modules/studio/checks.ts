import 'server-only';
import dangerousTopicsJson from '../../../content/academy/dangerous-topics.json' with { type: 'json' };
import type { LocalizedText, RiskLevel } from '@/db/schema';
import type { Ai } from '@/server/ai';
import { checkLessonContent, checkLanguagePair } from '@/modules/academy/content-check-lesson';
import { dangerSchema, type DangerConfig } from '@/modules/academy/content-check-syllabus';
import type { AcademyContentIssue, LessonLocation, LessonPair } from '@/modules/academy/content-check-types';
import {
  buildCriticSystemPrompt,
  buildCriticUserPrompt,
} from '@/modules/academy/critic-prompts';
import { criticResultSchema, type CriticFinding } from '@/modules/academy/critic-types';
import { filterCriticFindings, normalizeFindings } from '@/modules/academy/critic-text';
import { lessonContentSchema, type LessonContent } from '@/modules/academy/types';
import { extractAllowedNumbers, scanClaims, type AllowedNumber } from '@/modules/claims/scan';
import { evaluateRules } from '@/modules/safety/service';
import { riskLevelRank } from '@/modules/safety/types';
import { STUDIO_CRITIC_PURPOSE, type StudioChecks, type StudioIssue, type StudioKind } from './types';

const DANGER_CONFIG: DangerConfig = dangerSchema.parse(dangerousTopicsJson);

export type StudioCheckInput = {
  kind: StudioKind;
  slug?: string;
  categorySlug: string;
  level: number;
  title: LocalizedText;
  objectives: LocalizedText[];
  content: { en: LessonContent; ar: LessonContent };
  documentTexts?: readonly string[];
};

const STRUCTURE_KEYS = new Set([
  'type', 'id', 'from', 'to', 'kind', 'shape', 'direction', 'axis', 'thickness', 'icon', 'uploadId', 'unit',
]);

function collectStrings(value: unknown, path = '', key?: string): Array<{ path: string; text: string }> {
  if (key && STRUCTURE_KEYS.has(key)) {
    return [];
  }
  if (typeof value === 'string') {
    return [{ path, text: value }];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      collectStrings(item, path ? `${path}[${index}]` : `[${index}]`),
    );
  }
  if (typeof value === 'object' && value !== null) {
    return Object.entries(value as Record<string, unknown>).flatMap(([entryKey, item]) =>
      collectStrings(item, path ? `${path}.${entryKey}` : entryKey, entryKey),
    );
  }
  return [];
}

export function collectStudioAllowedNumbers(documentTexts: readonly string[]): AllowedNumber[] {
  const seen = new Set<string>();
  const output: AllowedNumber[] = [];
  for (const text of documentTexts) {
    for (const entry of extractAllowedNumbers(text, 'fact')) {
      const key = `${entry.unit}:${entry.value}`;
      if (seen.has(key)) continue;
      seen.add(key);
      output.push(entry);
    }
  }
  return output;
}

function makeIssue(
  severity: 'error' | 'warning',
  path: string,
  message: string,
  locale?: 'en' | 'ar',
  code?: string,
): StudioIssue {
  return { severity, path, message, ...(locale ? { locale } : {}), ...(code ? { code } : {}) };
}

function appendAcademyIssues(
  issues: AcademyContentIssue[],
  output: StudioIssue[],
  locale: 'en' | 'ar',
): void {
  for (const issue of issues) {
    output.push(
      makeIssue(
        issue.severity,
        issue.file,
        issue.reason,
        locale,
        issue.severity === 'error' ? 'academy_check' : 'academy_warning',
      ),
    );
  }
}

function buildLocation(input: StudioCheckInput, locale: 'en' | 'ar', index: number): LessonLocation {
  const content = input.content[locale];
  return {
    field: input.categorySlug,
    level: input.level,
    moduleSlug: 'studio',
    moduleTitle: { en: 'Studio', ar: 'الاستوديو' },
    outline: {
      slug: input.slug ?? 'studio-piece',
      title: input.title,
      objectives: input.objectives,
      requires: [],
      minutes: content.minutes,
    },
    sourceFile: `studio.${index}.${locale}`,
  };
}

function checkRawCodes(
  content: unknown,
  locale: 'en' | 'ar',
  issues: StudioIssue[],
): void {
  for (const entry of collectStrings(content)) {
    if (/\{\{\s*(?:fact(?::[^}]*)?|check)\s*\}\}/i.test(entry.text)) {
      issues.push(
        makeIssue(
          'error',
          entry.path,
          'Raw fact or check code is not allowed in the text.',
          locale,
          'raw_code',
        ),
      );
    }
  }
}

function checkClaimsAndSafety(
  content: unknown,
  locale: 'en' | 'ar',
  allowed: readonly AllowedNumber[],
  issues: StudioIssue[],
): ReturnType<typeof evaluateRules> | null {
  const entries = collectStrings(content);
  for (const entry of entries) {
    for (const hit of scanClaims(entry.text, [...allowed])) {
      issues.push(
        makeIssue(
          'error',
          `${entry.path}:${hit.start}`,
          `Critical value "${hit.text}" must come from a chosen source document, or the text must say where to find it.`,
          locale,
          'unsupported_claim',
        ),
      );
    }
  }
  const combined = entries.map((entry) => entry.text).filter((text) => text.length > 0).join('\n');
  return combined.length > 0 ? evaluateRules(combined) : null;
}

export function runStudioChecks(input: StudioCheckInput): StudioChecks {
  const issues: StudioIssue[] = [];
  const allowed = collectStudioAllowedNumbers(input.documentTexts ?? []);
  const parsed: Partial<Record<'en' | 'ar', LessonContent>> = {};
  let highestRisk: RiskLevel = 'low';
  const ruleIds = new Set<string>();

  for (const locale of ['en', 'ar'] as const) {
    const result = lessonContentSchema.safeParse(input.content[locale]);
    if (!result.success) {
      for (const issue of result.error.issues) {
        const path = issue.path.length > 0 ? `${locale}.${issue.path.join('.')}` : locale;
        issues.push(
          makeIssue('error', path, issue.message, locale, 'schema'),
        );
      }
      continue;
    }
    const content = result.data;
    parsed[locale] = content;
    const meta = { title: input.title[locale], objectives: input.objectives.map((objective) => objective[locale]) };
    const file = `studio.${input.kind}.${locale}`;

    if (input.kind === 'lesson') {
      const academyIssues: AcademyContentIssue[] = [];
      checkLessonContent(
        content,
        file,
        locale,
        buildLocation(input, locale, locale === 'en' ? 0 : 1),
        DANGER_CONFIG,
        true,
        academyIssues,
        allowed,
      );
      appendAcademyIssues(academyIssues, issues, locale);
    } else {
      if (content.quiz.length > 0) {
        issues.push(
          makeIssue('error', `${locale}.quiz`, 'Only lessons have quiz questions.', locale, 'quiz_not_allowed'),
        );
      }
      if (content.objectiveBlocks.length !== input.objectives.length) {
        issues.push(
          makeIssue(
            'error',
            `${locale}.objectiveBlocks`,
            `Expected one objectiveBlocks entry per objective (${input.objectives.length}).`,
            locale,
            'objective_blocks_count',
          ),
        );
      }
      content.objectiveBlocks.forEach((blockIndex, index) => {
        if (!Number.isInteger(blockIndex) || blockIndex < 0 || blockIndex >= content.blocks.length) {
          issues.push(
            makeIssue(
              'error',
              `${locale}.objectiveBlocks.${index}`,
              'Objective maps to a missing block.',
              locale,
              'objective_block_missing',
            ),
          );
        }
      });
      if (!content.blocks.some((block) => block.type === 'terms')) {
        issues.push(
          makeIssue('error', `${locale}.blocks`, 'Add a terms block.', locale, 'terms_required'),
        );
      }
      if (!content.blocks.some((block) => block.type === 'diagram')) {
        issues.push(
          makeIssue('error', `${locale}.blocks`, 'Add a diagram block.', locale, 'diagram_required'),
        );
      }

    }

    checkRawCodes({ meta, content }, locale, issues);
    const checked = {
      ...content,
      title: input.title[locale],
      objectives: input.objectives.map((objective) => objective[locale]),
    };
    const evaluation = checkClaimsAndSafety(checked, locale, allowed, issues);
    if (evaluation) {
      if (riskLevelRank(evaluation.level) > riskLevelRank(highestRisk)) {
        highestRisk = evaluation.level;
      }
      for (const ruleId of evaluation.matchedRuleIds) {
        ruleIds.add(ruleId);
      }
    }
  }

  if (parsed.en && parsed.ar) {
    const pair: LessonPair = { en: parsed.en, ar: parsed.ar };
    const academyIssues: AcademyContentIssue[] = [];
    checkLanguagePair(pair, 'studio.pair', academyIssues, {
      field: input.categorySlug,
      slug: input.slug ?? 'studio-piece',
      level: input.level,
    });
    for (const issue of academyIssues) {
      issues.push(
        makeIssue(issue.severity, issue.file, issue.reason, undefined, 'language_pair'),
      );
    }
  }

  const errors = issues.filter((issue) => issue.severity === 'error');
  const warnings = issues.filter((issue) => issue.severity === 'warning');
  return {
    ok: errors.length === 0,
    errors,
    warnings,
    issues,
    safetyLevel: highestRisk,
    safetyRuleIds: Array.from(ruleIds),
  };
}

export function combineRiskLevel(base: RiskLevel, computed: RiskLevel): RiskLevel {
  return riskLevelRank(computed) > riskLevelRank(base) ? computed : base;
}

export function riskRank(level: RiskLevel): number {
  return riskLevelRank(level);
}

export async function runStudioCritic(input: {
  ai: Pick<Ai, 'generate'>;
  pieceId: string;
  title: string;
  level: number;
  content: { en: LessonContent; ar: LessonContent };
  userId?: string | null;
}): Promise<CriticFinding[]> {
  const raw = await input.ai.generate(
    {
      userId: input.userId ?? null,
      purpose: STUDIO_CRITIC_PURPOSE,
    },
    {
      schema: criticResultSchema,
      system: buildCriticSystemPrompt('en'),
      parts: [
        {
          kind: 'text',
          text: buildCriticUserPrompt({
            slug: input.pieceId,
            locale: 'en',
            level: input.level,
            title: input.title,
            content: input.content,
          }),
        },
      ],
      tier: 'main',
      maxOutputTokens: 2048,
    },
  );
  const normalized = normalizeFindings(raw);
  return filterCriticFindings(normalized, input.content);
}

function checksContainErrors(checks: unknown): boolean {
  if (Array.isArray(checks)) {
    return checks.some(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        (item as { severity?: unknown }).severity === 'error',
    );
  }
  if (typeof checks !== 'object' || checks === null) {
    return true;
  }
  const record = checks as Record<string, unknown>;
  if (Array.isArray(record.errors) && record.errors.length > 0) return true;
  if (Array.isArray(record.issues)) {
    if (
      record.issues.some(
        (item) =>
          typeof item === 'object' &&
          item !== null &&
          (item as { severity?: unknown }).severity === 'error',
      )
    ) {
      return true;
    }
  }
  if (record.ok === false) return true;
  return false;
}

function criticHasSeriousFinding(critic: unknown): boolean {
  if (!Array.isArray(critic)) return true;
  return critic.some((finding) => {
    if (typeof finding !== 'object' || finding === null) return true;
    const severity = (finding as { severity?: unknown }).severity;
    return severity === 'high' || severity === 'critical';
  });
}

export function canPublishWithoutPerson(
  piece: {
    riskLevel?: RiskLevel | string | null;
    risk_level?: RiskLevel | string | null;
    trust?: string | null;
  },
  version: {
    checks?: unknown;
    critic?: unknown;
    criticError?: string | null;
    critic_error?: string | null;
  },
): boolean {
  const risk = piece.riskLevel ?? piece.risk_level;
  if (risk !== 'low') {
    return false;
  }
  if (checksContainErrors(version.checks)) {
    return false;
  }
  const criticError = version.criticError ?? version.critic_error ?? null;
  if (criticError !== null && criticError !== '') {
    return false;
  }
  if (version.critic === null || version.critic === undefined) {
    return false;
  }
  if (criticHasSeriousFinding(version.critic)) {
    return false;
  }
  return true;
}
