// Pure translation field checks; usable in both browser and server.
import { normalizeDigits } from '@/modules/claims/numbers';
import {
  guideContentSchema,
  type GuideContent,
} from '@/modules/guides/types';

export * from './translation-fields';

const ARABIC_MARKS_RE =
  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;
const INVISIBLE_RE =
  /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;

export function extractTranslationTokens(text: string): string[] {
  const tokens: string[] = [];
  const pattern = /\{\{([\s\S]*?)\}\}/g;
  let match: RegExpExecArray | null = pattern.exec(text);
  while (match !== null) {
    const inner = (match[1] ?? '').replace(/\s+/g, '');
    if (inner.length > 0) {
      tokens.push(`{{${inner}}}`);
    }
    match = pattern.exec(text);
  }
  return tokens.sort();
}

function canonicalNumberToken(raw: string): string | null {
  let token = raw.trim();
  if (!token) return null;
  let sign = '';
  if (token.startsWith('-')) {
    sign = '-';
    token = token.slice(1);
  } else if (token.startsWith('+')) {
    token = token.slice(1);
  }
  if (!/^\d+(?:[.,]\d+)*$/.test(token)) {
    return null;
  }
  let normalized = token;
  if (token.includes(',') && token.includes('.')) {
    if (token.lastIndexOf(',') > token.lastIndexOf('.')) {
      normalized = token.replace(/\./g, '').replace(/,/g, '.');
    } else {
      normalized = token.replace(/,/g, '');
    }
  } else if (token.includes(',')) {
    const parts = token.split(',');
    if (parts.length > 1) {
      const allThousands =
        parts[0]!.length >= 1 &&
        parts[0] !== '0' &&
        !parts[0]!.startsWith('0') &&
        parts.slice(1).every((part) => part.length === 3);
      if (allThousands) {
        normalized = parts.join('');
      } else if (parts.length === 2) {
        normalized = `${parts[0]}.${parts[1]}`;
      } else {
        const last = parts.pop() ?? '';
        normalized = `${parts.join('')}.${last}`;
      }
    }
  }
  const [integerRaw, fractionRaw = ''] = normalized.split('.');
  if (integerRaw === undefined || !/^\d+$/.test(integerRaw)) {
    return null;
  }
  if (fractionRaw.length > 0 && !/^\d+$/.test(fractionRaw)) {
    return null;
  }
  const integer = integerRaw.replace(/^0+(?=\d)/, '') || '0';
  const fraction = fractionRaw.replace(/0+$/, '');
  const negative = sign === '-' && !(integer === '0' && fraction.length === 0);
  if (fraction.length > 0) {
    return `${negative ? '-' : ''}${integer}.${fraction}`;
  }
  return `${negative ? '-' : ''}${integer}`;
}

export function extractTranslationNumbers(text: string): string[] {
  let normalized = normalizeDigits(text.normalize('NFKC'));
  normalized = normalized
    .replace(ARABIC_MARKS_RE, '')
    .replace(INVISIBLE_RE, '')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, ' ')
    .replace(/\{\{[\s\S]*?\}\}/g, ' ');
  // A dash right after a number or unit ("10-12", "10 Nm–12"), or with spaces on both
  // sides ("10 - 12"), is a range separator. A dash with a space before it and none
  // after it ("at -5°C") is a minus sign and stays.
  normalized = normalized
    .replace(/(?<=[0-9A-Za-z\u0600-\u06FF°º²³%)])-(?=\s*\d)/g, ' ')
    .replace(/(?<=[0-9A-Za-z\u0600-\u06FF°º²³%)])\s+-\s+(?=\d)/g, ' ');
  const results: string[] = [];
  const pattern = /[+-]?\d+(?:[.,]\d+)*/g;
  let match: RegExpExecArray | null = pattern.exec(normalized);
  while (match !== null) {
    const canonical = canonicalNumberToken(match[0]);
    if (canonical !== null) {
      results.push(canonical);
    }
    match = pattern.exec(normalized);
  }
  return results.sort();
}

function countValues(values: readonly string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const value of values) {
    map.set(value, (map.get(value) ?? 0) + 1);
  }
  return map;
}

export type FieldValidationOptions = {
  isWarning?: boolean;
};

export type FieldValidationResult = {
  ok: boolean;
  errors: string[];
};

function resolveWarningFlag(
  options: FieldValidationOptions | boolean | undefined,
): boolean {
  if (typeof options === 'boolean') return options;
  return options?.isWarning === true;
}

export function validateTranslatedField(
  sourceText: string,
  translatedText: string,
  options: FieldValidationOptions | boolean = {},
): FieldValidationResult {
  const errors: string[] = [];
  if (typeof translatedText !== 'string' || translatedText.trim().length === 0) {
    if (sourceText.trim().length > 0) {
      errors.push('empty_translation');
    }
    return { ok: errors.length === 0, errors };
  }

  const sourceTokens = countValues(extractTranslationTokens(sourceText));
  const translatedTokens = countValues(extractTranslationTokens(translatedText));
  const tokenKeys = new Set([...sourceTokens.keys(), ...translatedTokens.keys()]);
  for (const key of tokenKeys) {
    if ((sourceTokens.get(key) ?? 0) !== (translatedTokens.get(key) ?? 0)) {
      errors.push(`token_mismatch:${key}`);
    }
  }

  const sourceNumbers = extractTranslationNumbers(sourceText);
  const translatedNumbers = extractTranslationNumbers(translatedText);
  if (
    sourceNumbers.length !== translatedNumbers.length ||
    sourceNumbers.some((value, index) => value !== translatedNumbers[index])
  ) {
    errors.push('number_mismatch');
  }

  if (resolveWarningFlag(options)) {
    const sourceLength = Array.from(sourceText).length;
    const translatedLength = Array.from(translatedText).length;
    if (sourceLength > 0 && translatedLength < sourceLength * 0.6) {
      errors.push('warning_too_short');
    }
  }

  return { ok: errors.length === 0, errors };
}

export type StructureValidationResult = {
  ok: boolean;
  issues: string[];
  content: GuideContent | null;
};

function compareKeysAndLengths(
  source: unknown,
  candidate: unknown,
  path: string,
  issues: string[],
): void {
  if (Array.isArray(source)) {
    if (!Array.isArray(candidate)) {
      issues.push(`type_mismatch:${path}`);
      return;
    }
    if (source.length !== candidate.length) {
      issues.push(`array_length_mismatch:${path}`);
      return;
    }
    source.forEach((item, index) => {
      compareKeysAndLengths(item, candidate[index], `${path}[${index}]`, issues);
    });
    return;
  }
  if (typeof source === 'object' && source !== null) {
    if (
      typeof candidate !== 'object' ||
      candidate === null ||
      Array.isArray(candidate)
    ) {
      issues.push(`type_mismatch:${path}`);
      return;
    }
    const sourceRecord = source as Record<string, unknown>;
    const candidateRecord = candidate as Record<string, unknown>;
    const sourceKeys = Object.keys(sourceRecord).sort();
    const candidateKeys = Object.keys(candidateRecord).sort();
    if (
      sourceKeys.length !== candidateKeys.length ||
      sourceKeys.some((key, index) => key !== candidateKeys[index])
    ) {
      issues.push(`keys_mismatch:${path}`);
    }
    for (const key of sourceKeys) {
      if (!(key in candidateRecord)) continue;
      compareKeysAndLengths(
        sourceRecord[key],
        candidateRecord[key],
        path ? `${path}.${key}` : key,
        issues,
      );
    }
  }
}

export function validateGuideTranslationStructure(
  source: GuideContent,
  candidate: unknown,
): StructureValidationResult {
  const issues: string[] = [];
  const parsedCandidate = guideContentSchema.safeParse(candidate);
  if (!parsedCandidate.success) {
    return {
      ok: false,
      issues: ['invalid_schema'],
      content: null,
    };
  }
  const parsedSource = guideContentSchema.parse(source);
  const candidateContent = parsedCandidate.data;
  compareKeysAndLengths(parsedSource, candidateContent, '', issues);
  const sourceStepKeys = parsedSource.steps.map((step) => step.key);
  const candidateStepKeys = candidateContent.steps.map((step) => step.key);
  if (
    sourceStepKeys.length !== candidateStepKeys.length ||
    sourceStepKeys.some((key, index) => key !== candidateStepKeys[index])
  ) {
    issues.push('step_order_mismatch');
  }
  return {
    ok: issues.length === 0,
    issues,
    content: issues.length === 0 ? candidateContent : null,
  };
}

export function isValidGuideTranslationStructure(
  source: GuideContent,
  candidate: unknown,
): boolean {
  return validateGuideTranslationStructure(source, candidate).ok;
}
