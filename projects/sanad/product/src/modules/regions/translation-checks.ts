// Pure translation field checks; usable in both browser and server.
import { normalizeDigits } from '@/modules/claims/numbers';
import {
  guideContentSchema,
  type GuideContent,
} from '@/modules/guides/types';

export type TranslatableGroup =
  | 'partA'
  | 'tools'
  | 'materials'
  | `step:${number}`
  | 'troubleshooting'
  | 'finalCheck';

export type TranslatableField = {
  path: string;
  value: string;
  group: TranslatableGroup;
  isWarning: boolean;
};

type PathSegment = string | number;

function parsePath(path: string): PathSegment[] {
  const segments: PathSegment[] = [];
  const normalized = path.trim().replace(/\[(\d+)\]/g, '.$1');
  for (const raw of normalized.split('.')) {
    const part = raw.trim();
    if (!part) continue;
    segments.push(/^\d+$/.test(part) ? Number(part) : part);
  }
  return segments;
}

const UNSAFE_SEGMENTS = new Set(['__proto__', 'prototype', 'constructor']);

function hasUnsafeSegment(segments: readonly PathSegment[]): boolean {
  return segments.some(
    (segment) => typeof segment === 'string' && UNSAFE_SEGMENTS.has(segment),
  );
}

export function canonicalTranslationPath(path: string): string {
  return parsePath(path).join('.');
}

export function getValueAtPath(root: unknown, path: string): unknown {
  const segments = parsePath(path);
  if (hasUnsafeSegment(segments)) return undefined;
  let current: unknown = root;
  for (const segment of segments) {
    if (typeof segment === 'number') {
      if (!Array.isArray(current)) return undefined;
      current = current[segment];
    } else {
      if (typeof current !== 'object' || current === null || Array.isArray(current)) {
        return undefined;
      }
      current = (current as Record<string, unknown>)[segment];
    }
  }
  return current;
}

export function setValueAtPath(
  root: unknown,
  path: string,
  value: unknown,
): boolean {
  const segments = parsePath(path);
  if (segments.length === 0 || hasUnsafeSegment(segments)) return false;
  let current: unknown = root;
  for (let index = 0; index < segments.length - 1; index += 1) {
    const segment = segments[index]!;
    if (typeof segment === 'number') {
      if (!Array.isArray(current)) return false;
      current = current[segment];
    } else {
      if (typeof current !== 'object' || current === null || Array.isArray(current)) {
        return false;
      }
      current = (current as Record<string, unknown>)[segment];
    }
  }
  const last = segments[segments.length - 1]!;
  if (typeof last === 'number') {
    if (!Array.isArray(current) || last < 0 || last >= current.length) return false;
    current[last] = value;
    return true;
  }
  if (typeof current !== 'object' || current === null || Array.isArray(current)) {
    return false;
  }
  (current as Record<string, unknown>)[last] = value;
  return true;
}

function isPlainNumberQuantity(value: unknown): boolean {
  if (typeof value === 'number') {
    return true;
  }
  if (typeof value !== 'string') {
    return false;
  }
  const normalized = normalizeDigits(value.normalize('NFKC')).trim();
  return /^[+-]?\d+(?:[.,]\d+)?$/.test(normalized);
}

export function collectTranslatableFields(
  content: GuideContent,
): TranslatableField[] {
  const fields: TranslatableField[] = [];
  const add = (
    path: string,
    value: unknown,
    group: TranslatableGroup,
    isWarning = false,
  ) => {
    if (typeof value === 'string' && value.length > 0) {
      fields.push({ path, value, group, isWarning });
    }
  };

  add('overview.goal', content.overview.goal, 'partA');
  add('overview.finalResult', content.overview.finalResult, 'partA');
  add('overview.howItWorks', content.overview.howItWorks, 'partA');
  add('overview.experience', content.overview.experience, 'partA');
  content.overview.limitations.forEach((item, index) => {
    add(`overview.limitations[${index}]`, item, 'partA', true);
  });

  content.tools.forEach((tool, index) => {
    const prefix = `tools[${index}]`;
    add(`${prefix}.name`, tool.name, 'tools');
    add(`${prefix}.purpose`, tool.purpose, 'tools');
    add(`${prefix}.why`, tool.why, 'tools');
    tool.alternatives.forEach((item, altIndex) => {
      add(`${prefix}.alternatives[${altIndex}]`, item, 'tools');
    });
    add(`${prefix}.buyingTips`, tool.buyingTips, 'tools');
  });

  content.materials.forEach((material, index) => {
    const prefix = `materials[${index}]`;
    add(`${prefix}.name`, material.name, 'materials');
    if (!isPlainNumberQuantity(material.quantity)) {
      add(`${prefix}.quantity`, material.quantity, 'materials');
    }
    add(`${prefix}.spec`, material.spec, 'materials');
    add(`${prefix}.compatibility`, material.compatibility, 'materials');
    add(`${prefix}.note`, material.note, 'materials');
  });

  const preparationArrays: Array<keyof GuideContent['preparation']> = [
    'workspace',
    'inspect',
    'isolate',
    'precautions',
    'checkBefore',
    'unsuitableIf',
  ];
  for (const key of preparationArrays) {
    const warning =
      key === 'isolate' || key === 'precautions' || key === 'unsuitableIf';
    content.preparation[key].forEach((item, index) => {
      add(`preparation.${key}[${index}]`, item, 'partA', warning);
    });
  }

  content.steps.forEach((step, stepIndex) => {
    const group: TranslatableGroup = `step:${stepIndex}`;
    const prefix = `steps[${stepIndex}]`;
    add(`${prefix}.title`, step.title, group);
    add(`${prefix}.goal`, step.goal, group);
    step.instructions.forEach((item, index) => {
      add(`${prefix}.instructions[${index}]`, item, group);
    });
    add(`${prefix}.observe`, step.observe, group);
    add(`${prefix}.doneWhen`, step.doneWhen, group);
    step.mistakes.forEach((item, index) => {
      add(`${prefix}.mistakes[${index}]`, item, group);
    });
    step.problems.forEach((problem, problemIndex) => {
      const problemPrefix = `${prefix}.problems[${problemIndex}]`;
      add(`${problemPrefix}.sign`, problem.sign, group, problem.stop === true);
      add(`${problemPrefix}.cause`, problem.cause, group, problem.stop === true);
      add(`${problemPrefix}.action`, problem.action, group, problem.stop === true);
    });
    step.warnings.forEach((item, index) => {
      add(`${prefix}.warnings[${index}]`, item, group, true);
    });
    add(`${prefix}.photoCheck`, step.photoCheck, group);
    add(`${prefix}.visualHint`, step.visualHint, group);
  });

  content.troubleshooting.forEach((item, index) => {
    const prefix = `troubleshooting[${index}]`;
    add(`${prefix}.problem`, item.problem, 'troubleshooting');
    add(`${prefix}.signs`, item.signs, 'troubleshooting');
    item.causes.forEach((entry, entryIndex) => {
      add(`${prefix}.causes[${entryIndex}]`, entry, 'troubleshooting');
    });
    item.diagnose.forEach((entry, entryIndex) => {
      add(`${prefix}.diagnose[${entryIndex}]`, entry, 'troubleshooting');
    });
    item.fix.forEach((entry, entryIndex) => {
      add(`${prefix}.fix[${entryIndex}]`, entry, 'troubleshooting');
    });
    add(`${prefix}.replaceWhen`, item.replaceWhen, 'troubleshooting');
    add(
      `${prefix}.professionalWhen`,
      item.professionalWhen,
      'troubleshooting',
      true,
    );
  });

  content.finalCheck.checklist.forEach((item, index) => {
    add(`finalCheck.checklist[${index}].text`, item.text, 'finalCheck');
  });
  const finalCheckArrays: Array<'tests' | 'expected' | 'wrongSigns' | 'maintenance'> = [
    'tests',
    'expected',
    'wrongSigns',
    'maintenance',
  ];
  for (const key of finalCheckArrays) {
    content.finalCheck[key].forEach((item, index) => {
      add(`finalCheck.${key}[${index}]`, item, 'finalCheck');
    });
  }
  add(
    'finalCheck.professionalInspection',
    content.finalCheck.professionalInspection,
    'finalCheck',
    true,
  );

  content.emergency.stopSigns.forEach((item, index) => {
    add(`emergency.stopSigns[${index}]`, item, 'partA', true);
  });
  content.emergency.actions.forEach((item, index) => {
    add(`emergency.actions[${index}]`, item, 'partA', true);
  });

  return fields;
}

export function groupTranslatableFields(
  fields: readonly TranslatableField[],
): Array<{ group: TranslatableGroup; fields: TranslatableField[] }> {
  const order: TranslatableGroup[] = [];
  const map = new Map<TranslatableGroup, TranslatableField[]>();
  for (const field of fields) {
    if (!map.has(field.group)) {
      map.set(field.group, []);
      order.push(field.group);
    }
    map.get(field.group)!.push(field);
  }
  return order.map((group) => ({ group, fields: map.get(group) ?? [] }));
}

export function isWarningPath(path: string, content?: GuideContent): boolean {
  const canonical = canonicalTranslationPath(path);
  if (content) {
    const field = collectTranslatableFields(content).find(
      (entry) => canonicalTranslationPath(entry.path) === canonical,
    );
    if (field) return field.isWarning;
  }
  const segments = parsePath(path);
  const [root, first, second] = segments;
  if (root === 'overview' && first === 'limitations') return true;
  if (
    root === 'preparation' &&
    (first === 'isolate' || first === 'precautions' || first === 'unsuitableIf')
  ) {
    return true;
  }
  if (root === 'emergency') return true;
  if (root === 'troubleshooting' && second === 'professionalWhen') return true;
  if (root === 'finalCheck' && first === 'professionalInspection') return true;
  if (root === 'steps') {
    const fieldName = segments[2];
    if (fieldName === 'warnings') return true;
    if (fieldName === 'problems') {
      const stepIndex = first;
      const problemIndex = segments[3];
      if (
        content &&
        typeof stepIndex === 'number' &&
        typeof problemIndex === 'number'
      ) {
        return content.steps[stepIndex]?.problems[problemIndex]?.stop === true;
      }
    }
  }
  return false;
}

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
  // A dash after a number or unit and before a number is a range separator, not a minus sign.
  normalized = normalized.replace(
    /(?<=[0-9A-Za-z\u0600-\u06FF°º²³%)])\s*-\s*(?=\d)/g,
    ' ',
  );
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
