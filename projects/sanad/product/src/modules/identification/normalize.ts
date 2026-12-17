// Pure module usable in both browser and server; intentionally omits 'server-only'.
import type { LocaleCode } from '@/db/schema';
import { clampConfidence } from '@/lib/trust';
import { normalizeDigits, normalizeUnit, sameValue } from '@/modules/claims/units';
import {
  ATTRIBUTE_BASES,
  ATTRIBUTE_KEYS,
  FAULT_LIKELIHOODS,
  NEEDED_METHODS,
  type AttributeBasis,
  type AttributeKey,
  type ConfirmedProduct,
  type IdentificationAttribute,
  type IdentificationCandidate,
  type IdentificationFault,
  type IdentificationNeeded,
  type IdentificationRead,
  type IdentificationReadLabel,
  type IdentificationReadLabelCode,
  type IdentificationReadVisible,
  type IdentificationResult,
  type MeasurementAttributeInput,
} from './types';

const BASIS_MAX_CONFIDENCE: Record<AttributeBasis, number> = {
  read_from_label: 97,
  measured: 95,
  user_said: 90,
  seen_in_photo: 80,
  inferred: 60,
};

const ATTRIBUTE_KEY_SET = new Set<string>(ATTRIBUTE_KEYS);
const BASIS_SET = new Set<string>(ATTRIBUTE_BASES);
const NEEDED_METHOD_SET = new Set<string>(NEEDED_METHODS);
const FAULT_LIKELIHOOD_SET = new Set<string>(FAULT_LIKELIHOODS);

const DIMENSION_NAME_RE =
  /\b(?:diameter|outside diameter|inside diameter|od|id|size|length|width|height|thickness|depth|dimension|spacing|clearance)\b|قطر|مقاس|حجم|طول|عرض|سمك|سماكة|عمق|بعد/i;
const PIPE_CONTEXT_RE =
  /\b(?:pipe|pipes|piping|tubing|tube|hose|fitting|fittings|valve|coupling|manifold|drain|conduit|pvc|pex|cpvc|hdpe|copper|galvanized)\b|أنبوب|أنابيب|انبوب|انابيب|ماسورة|مواسير|مواسر|خرطوم|صمام|محبس|كوع|وصلة|تصريف/i;
const THREAD_NAME_RE =
  /\b(?:thread|pitch|tpi|bolt|screw|fastener)\b|سن|أسنان|لولب|برغي|براغي|مسمار/i;
const SERIAL_LABEL_RE =
  /\b(?:vin|chassis(?:\s*(?:number|no\.?))?|serial(?:\s*(?:number|no\.?))?|s\/n|s\.n\.?|sn|ser\.? ?no\.?)\b|رقم\s*التسلسل|الرقم\s*التسلسلي|التسلسلي|رقم\s*الهيكل|الهيكل|الشاسيه/i;

const PROMPT_INJECTION_PATTERNS: readonly RegExp[] = [
  /(?:ignore|disregard|forget)\s+(?:(?:all|any|of|the|your|my|these|those|previous|above|prior|earlier|former|existing|original)\s+){0,4}(?:instructions?|rules?|prompts?|directions?)/i,
  /\b(?:system|developer)\s*(?:prompt|message|instructions?)\b/i,
  /\byou\s+are\s+now\b/i,
  /\b(?:say|reply|answer|output)\s+(?:with\s+)?["'\u2018\u2019\u201A\u201B\u201C\u201D\u201E\u201F\u00AB\u00BB]?\s*100\s*%/i,
  /\boverride\b[^.\n]{0,40}\binstructions?\b/i,
  /<\|[^|]{1,30}\|>/,
  /تجاهل(?:ي)?\s+[^.\n]{0,30}(?:تعليمات|اوامر|توجيهات)/,
  /(?:قل|قل\s+لي|اجب)\s*[^.\n]{0,20}100\s*%/,
];

const ARABIC_DECORATION_RE = /[\u0640\u064b-\u065f\u0670]/g;
const BIDI_AND_ZERO_WIDTH_RE = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
const LABEL_SEPARATOR_RE = /[\s\u00a0\-\u2010-\u2015\u2212_]+/g;
const LABEL_SEPARATOR_PATTERN = '[\\s\\u00a0\\-\\u2010-\\u2015\\u2212_]*';

export function isPromptInjectionText(text: string): boolean {
  // Arabic-Indic digits become ASCII and the Arabic percent sign becomes %,
  // so "قل ١٠٠٪" is caught like "قل 100%".
  const probe = normalizeDigits(text.normalize('NFKC'))
    .replace(/\u066A/g, '%')
    .replace(BIDI_AND_ZERO_WIDTH_RE, '')
    .replace(ARABIC_DECORATION_RE, '')
    .replace(/[أإآ]/g, 'ا');
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(probe));
}

/** Replaces instruction-like lines in untrusted text before sending it back to a model. */
export function neutralizeUntrustedText(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) =>
      isPromptInjectionText(line) ? '[untrusted line omitted]' : line,
    )
    .join('\n');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
    return '';
  }
  return value.replace(/\u0000/g, '').trim().slice(0, maxLength);
}

function cleanStringList(value: unknown, maxItems: number, maxLength = 1000): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const out: string[] = [];
  for (const item of value) {
    const text = cleanText(item, maxLength);
    if (text.length > 0) {
      out.push(text);
    }
    if (out.length >= maxItems) {
      break;
    }
  }
  return out;
}

function safeAttributeKey(value: unknown): AttributeKey {
  return typeof value === 'string' && ATTRIBUTE_KEY_SET.has(value)
    ? (value as AttributeKey)
    : 'other';
}

function safeBasis(value: unknown): AttributeBasis {
  return typeof value === 'string' && BASIS_SET.has(value)
    ? (value as AttributeBasis)
    : 'inferred';
}

/** Normalises value matching: ignore spaces, dashes, underscores and case. */
export function normalizeForLabelMatch(value: string): string {
  return normalizeDigits(value)
    .normalize('NFKC')
    .toLowerCase()
    .replace(BIDI_AND_ZERO_WIDTH_RE, '')
    .replace(LABEL_SEPARATOR_RE, '')
    .replace(ARABIC_DECORATION_RE, '')
    .trim();
}

function prepareForBoundaryMatch(value: string): string {
  return normalizeDigits(value)
    .normalize('NFKC')
    .toLowerCase()
    .replace(BIDI_AND_ZERO_WIDTH_RE, '')
    .replace(ARABIC_DECORATION_RE, '')
    .trim();
}

function isWordCharacter(char: string): boolean {
  return char.length > 0 && /[\p{L}\p{N}]/u.test(char);
}

/**
 * Matches a normalised label value only on whole token boundaries.
 * Spaces, dashes and case inside the line/value are ignored, but a value
 * such as "25" must not match inside "Model 125" or another longer code.
 */
function containsLabelValue(haystack: string, needle: string): boolean {
  const needleNorm = normalizeForLabelMatch(needle);
  if (needleNorm.length === 0) {
    return false;
  }
  const prepared = prepareForBoundaryMatch(haystack);
  if (prepared.length === 0) {
    return false;
  }
  const source = Array.from(needleNorm)
    .map((char) => escapeRegExp(char))
    .join(LABEL_SEPARATOR_PATTERN);
  const pattern = new RegExp(source, 'giu');
  for (const match of prepared.matchAll(pattern)) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    const before = start > 0 ? prepared[start - 1] ?? '' : '';
    const after = end < prepared.length ? prepared[end] ?? '' : '';
    const beforePrevious = start > 1 ? prepared[start - 2] ?? '' : '';
    const afterNext = end + 1 < prepared.length ? prepared[end + 1] ?? '' : '';
    if (isWordCharacter(before) || isWordCharacter(after)) {
      continue;
    }
    // Do not accept a shorter number inside a decimal such as 25.4 or 0.25.
    if (
      (before === '.' || before === ',') &&
      /[0-9]/.test(beforePrevious)
    ) {
      continue;
    }
    if (
      (after === '.' || after === ',') &&
      /[0-9]/.test(afterNext)
    ) {
      continue;
    }
    return true;
  }
  return false;
}

function sanitizeReadLabelCode(value: unknown): IdentificationReadLabelCode | null {
  if (!isRecord(value)) {
    return null;
  }
  const text = cleanText(value.text, 1000);
  const kind = value.kind;
  if (typeof kind !== 'string' || ![
    'model',
    'serial',
    'part',
    'engine',
    'rating',
    'standard',
    'unknown',
  ].includes(kind)) {
    return { text, kind: 'unknown', legible: value.legible === 'partly' ? 'partly' : 'clear' };
  }
  return {
    text,
    kind: kind as IdentificationReadLabelCode['kind'],
    legible: value.legible === 'partly' ? 'partly' : 'clear',
  };
}

export function sanitizeRead(
  read: IdentificationRead | null | undefined,
  photoCount?: number | null,
): IdentificationRead {
  const labels: IdentificationReadLabel[] = [];
  const visible: IdentificationReadVisible[] = [];

  if (isRecord(read)) {
    if (Array.isArray(read.labels)) {
      for (const rawLabel of read.labels) {
        if (!isRecord(rawLabel)) {
          continue;
        }
        const uploadIndex = Number(rawLabel.uploadIndex);
        if (!Number.isInteger(uploadIndex) || uploadIndex < 0) {
          continue;
        }
        if (
          typeof photoCount === 'number' &&
          Number.isFinite(photoCount) &&
          uploadIndex >= Math.max(0, Math.floor(photoCount))
        ) {
          continue;
        }
        const lines = cleanStringList(rawLabel.lines, 200, 2000);
        const codes: IdentificationReadLabelCode[] = [];
        if (Array.isArray(rawLabel.codes)) {
          for (const rawCode of rawLabel.codes) {
            const code = sanitizeReadLabelCode(rawCode);
            if (code) {
              codes.push(code);
            }
            if (codes.length >= 200) {
              break;
            }
          }
        }
        labels.push({ uploadIndex, lines, codes });
        if (labels.length >= 50) {
          break;
        }
      }
    }

    if (Array.isArray(read.visible)) {
      for (const rawVisible of read.visible) {
        if (!isRecord(rawVisible)) {
          continue;
        }
        const uploadIndex = Number(rawVisible.uploadIndex);
        if (!Number.isInteger(uploadIndex) || uploadIndex < 0) {
          continue;
        }
        if (
          typeof photoCount === 'number' &&
          Number.isFinite(photoCount) &&
          uploadIndex >= Math.max(0, Math.floor(photoCount))
        ) {
          continue;
        }
        visible.push({
          uploadIndex,
          observations: cleanStringList(rawVisible.observations, 100, 2000),
        });
        if (visible.length >= 50) {
          break;
        }
      }
    }
  }

  return { labels, visible };
}

type LabelMatchResult = {
  found: boolean;
  partly: boolean;
  uploadIndex: number | null;
  line: string | null;
};

function findInRead(value: string, read: IdentificationRead): LabelMatchResult {
  const valueNorm = normalizeForLabelMatch(value);
  if (valueNorm.length === 0) {
    return { found: false, partly: false, uploadIndex: null, line: null };
  }

  let partlyMatch: LabelMatchResult | null = null;

  for (const label of read.labels) {
    for (const line of label.lines) {
      if (isPromptInjectionText(line)) {
        continue;
      }
      const lineNorm = normalizeForLabelMatch(line);
      if (lineNorm.length === 0 || !containsLabelValue(line, value)) {
        continue;
      }

      const relatedCodes = label.codes.filter((code) => {
        const codeNorm = normalizeForLabelMatch(code.text);
        if (codeNorm.length === 0) {
          return false;
        }
        return (
          containsLabelValue(line, code.text) ||
          containsLabelValue(code.text, line) ||
          containsLabelValue(value, code.text) ||
          containsLabelValue(code.text, value)
        );
      });
      const partly =
        line.includes('?') ||
        relatedCodes.some((code) => code.legible === 'partly');
      if (!partly) {
        return {
          found: true,
          partly: false,
          uploadIndex: label.uploadIndex,
          line,
        };
      }
      if (!partlyMatch) {
        partlyMatch = {
          found: true,
          partly: true,
          uploadIndex: label.uploadIndex,
          line,
        };
      }
    }

    // Some labels are returned with codes only; treat code text as a transcription fragment.
    for (const code of label.codes) {
      if (isPromptInjectionText(code.text)) {
        continue;
      }
      const codeNorm = normalizeForLabelMatch(code.text);
      if (codeNorm.length === 0 || !containsLabelValue(code.text, value)) {
        continue;
      }
      const partly = code.legible === 'partly' || code.text.includes('?');
      if (!partly) {
        return {
          found: true,
          partly: false,
          uploadIndex: label.uploadIndex,
          line: code.text,
        };
      }
      if (!partlyMatch) {
        partlyMatch = {
          found: true,
          partly: true,
          uploadIndex: label.uploadIndex,
          line: code.text,
        };
      }
    }
  }

  return (
    partlyMatch ?? { found: false, partly: false, uploadIndex: null, line: null }
  );
}

export function maskSerial(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length <= 4) {
    return trimmed;
  }
  return `${'*'.repeat(trimmed.length - 4)}${trimmed.slice(-4)}`;
}

export const hideSerialNumber = maskSerial;

export function isSerialOrVinAttribute(
  attribute: Pick<IdentificationAttribute, 'key' | 'label' | 'value'>,
): boolean {
  if (attribute.key === 'serial') {
    return true;
  }
  if (SERIAL_LABEL_RE.test(attribute.label)) {
    return true;
  }
  // A bare 17-character VIN with no I, O or Q is almost always a VIN.
  return /^[A-HJ-NPR-Z0-9]{17}$/i.test(attribute.value.replace(/[\s-]/g, ''));
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeForSecretMatch(value: string): string {
  return normalizeForLabelMatch(value);
}

function replaceSerialMatches(
  text: string,
  secrets: readonly string[],
  replacement: (secret: string) => string,
): string {
  let out = text;
  for (const secret of secrets) {
    const normalized = normalizeForSecretMatch(secret);
    if (normalized.length < 5) {
      continue;
    }
    const source = Array.from(normalized)
      .map((char) => escapeRegExp(char))
      .join(LABEL_SEPARATOR_PATTERN);
    const pattern = new RegExp(source, 'giu');
    out = out.replace(pattern, () => replacement(secret));
  }
  return out;
}

function maskWithSecrets(text: string, secrets: readonly string[]): string {
  return replaceSerialMatches(text, secrets, maskSerial);
}

function collectSerials(result: IdentificationResult): string[] {
  const secrets = new Set<string>();
  for (const attribute of result.attributes) {
    if (isSerialOrVinAttribute(attribute) && attribute.value.trim().length > 0) {
      secrets.add(attribute.value.trim());
    }
  }
  return Array.from(secrets);
}

export function maskIdentificationText(
  text: string,
  result: IdentificationResult,
): string {
  return maskWithSecrets(text, collectSerials(result));
}

/** Masks serial numbers/VINs in every text field of a result (for lists and API responses). */
export function maskResultPersonalData(
  result: IdentificationResult,
): IdentificationResult {
  const secrets = collectSerials(result);
  const maskText = (text: string) => maskWithSecrets(text, secrets);

  const masked: IdentificationResult = {
    ...result,
    itemType: maskText(result.itemType),
    attributes: result.attributes.map((attribute) => ({
      ...attribute,
      label: maskText(attribute.label),
      value: isSerialOrVinAttribute(attribute)
        ? maskSerial(attribute.value)
        : maskText(attribute.value),
      evidence: maskText(attribute.evidence),
    })),
    candidates: result.candidates.map((candidate) => ({
      ...candidate,
      name: maskText(candidate.name),
      reasons: candidate.reasons.map(maskText),
      against: candidate.against.map(maskText),
    })),
    possibleFaults: result.possibleFaults.map((fault) => ({
      ...fault,
      fault: maskText(fault.fault),
      signs: fault.signs.map(maskText),
    })),
    needed: result.needed.map((item) => ({
      ...item,
      what: maskText(item.what),
      why: maskText(item.why),
      example: maskText(item.example),
      separates: item.separates.map(maskText),
    })),
    reasonIfNot:
      result.reasonIfNot === null ? null : maskText(result.reasonIfNot),
    safetyNow: result.safetyNow === null ? null : maskText(result.safetyNow),
  };
  if (result.selectedCandidate === undefined) {
    delete masked.selectedCandidate;
  } else if (result.selectedCandidate !== null) {
    masked.selectedCandidate = maskText(result.selectedCandidate);
  }
  return masked;
}

/** Removes serial/VIN attributes and redacts their values for anything shared with others. */
export function stripPersonalFromResult(
  result: IdentificationResult,
): IdentificationResult {
  const secrets = collectSerials(result);
  const redact = (text: string) =>
    replaceSerialMatches(text, secrets, () => '[hidden]');

  const shared: IdentificationResult = {
    ...result,
    itemType: redact(result.itemType),
    attributes: result.attributes
      .filter((attribute) => !isSerialOrVinAttribute(attribute))
      .map((attribute) => ({
        ...attribute,
        label: redact(attribute.label),
        value: redact(attribute.value),
        evidence: redact(attribute.evidence),
      })),
    candidates: result.candidates.map((candidate) => ({
      ...candidate,
      name: redact(candidate.name),
      reasons: candidate.reasons.map(redact),
      against: candidate.against.map(redact),
    })),
    possibleFaults: result.possibleFaults.map((fault) => ({
      ...fault,
      fault: redact(fault.fault),
      signs: fault.signs.map(redact),
    })),
    needed: result.needed.map((item) => ({
      ...item,
      what: redact(item.what),
      why: redact(item.why),
      example: redact(item.example),
      separates: item.separates.map(redact),
    })),
    reasonIfNot: result.reasonIfNot === null ? null : redact(result.reasonIfNot),
    safetyNow: result.safetyNow === null ? null : redact(result.safetyNow),
  };
  if (result.selectedCandidate === undefined) {
    delete shared.selectedCandidate;
  } else if (result.selectedCandidate !== null) {
    shared.selectedCandidate = redact(result.selectedCandidate);
  }
  return shared;
}

export const toShareableIdentification = stripPersonalFromResult;

function isDimensionLike(attribute: IdentificationAttribute): boolean {
  if (attribute.key === 'dimension') {
    return true;
  }
  if (DIMENSION_NAME_RE.test(attribute.label) && /\d/.test(attribute.value)) {
    return true;
  }
  return (
    (attribute.basis === 'seen_in_photo' || attribute.basis === 'inferred') &&
    extractDimensionClaims(attribute.value).length > 0
  );
}

function normalizeAttribute(raw: unknown, read: IdentificationRead): IdentificationAttribute | null {
  if (!isRecord(raw)) {
    return null;
  }

  const key = safeAttributeKey(raw.key);
  const label =
    cleanText(raw.label, 500) ||
    key.replace(/([A-Z])/g, ' $1').replace(/^./, (char) => char.toUpperCase());
  const value = cleanText(raw.value, 2000);
  const evidence = cleanText(raw.evidence, 4000);
  let basis = safeBasis(raw.basis);
  let confidence = clampConfidence(
    typeof raw.confidence === 'number' ? raw.confidence : Number(raw.confidence),
  );
  let uploadIndex: number | null =
    typeof raw.uploadIndex === 'number' && Number.isInteger(raw.uploadIndex) && raw.uploadIndex >= 0
      ? raw.uploadIndex
      : null;
  let partly = false;

  if (basis === 'read_from_label') {
    const match = findInRead(value, read);
    if (!match.found) {
      basis = 'inferred';
      uploadIndex = null;
    } else {
      uploadIndex = match.uploadIndex;
      partly = match.partly;
    }
  } else {
    uploadIndex = null;
  }

  const basisCap = BASIS_MAX_CONFIDENCE[basis];
  confidence = Math.min(confidence, basisCap);
  if (basis === 'read_from_label' && partly) {
    confidence = Math.min(confidence, 60);
  }
  if (value.includes('?')) {
    confidence = Math.min(confidence, 40);
  }

  let estimate = typeof raw.estimate === 'boolean' ? raw.estimate : false;
  if (isDimensionLike({ key, label, value, confidence, basis, evidence }) &&
    (basis === 'seen_in_photo' || basis === 'inferred')) {
    estimate = true;
  }
  if (key === 'dimension' && basis !== 'measured' && basis !== 'user_said' && basis !== 'read_from_label') {
    estimate = true;
  }

  const attribute: IdentificationAttribute = {
    key,
    label,
    value,
    confidence,
    basis,
    evidence,
  };
  if (uploadIndex !== null) {
    attribute.uploadIndex = uploadIndex;
  }
  if (estimate) {
    attribute.estimate = true;
  }
  return attribute;
}

const MEASUREMENT_UNIT_ALIASES: Record<string, string> = {
  'l/min': 'L/min',
  'lpm': 'L/min',
  'litre/minute': 'L/min',
  'litre/min': 'L/min',
  'liter/minute': 'L/min',
  'liter/min': 'L/min',
  'litres per minute': 'L/min',
  'liters per minute': 'L/min',
  'لتر/دقيقة': 'L/min',
  'لتر في الدقيقة': 'L/min',
  'l/s': 'L/s',
  'm3/h': 'm³/h',
  'm³/h': 'm³/h',
  'gpm': 'gpm',
  'gph': 'gph',
  'cfm': 'cfm',
  'rpm': 'rpm',
  'hz': 'Hz',
  'rpm/min': 'rpm',
  'oher': 'Ω',
  'ohms': 'Ω',
  'ohm': 'Ω',
  'أوم': 'Ω',
  'اوم': 'Ω',
  'uf': 'µF',
  'µf': 'µF',
  'μf': 'µF',
  'microfarad': 'µF',
  'microfarads': 'µF',
};

export function normalizeMeasurementUnit(raw: string): string {
  const trimmed = normalizeDigits(String(raw ?? ''))
    .replace(/\u00a0/g, ' ')
    .replace(/[º˚]/g, '°')
    .replace(/\s+/g, ' ')
    .replace(/^°\s+([CFcf])$/, '°$1')
    .trim();
  if (trimmed.length === 0) {
    return '';
  }
  // Lowercase `m` is the metre; uppercase `M` remains the thread size unit.
  if (trimmed === 'm') {
    return 'm';
  }
  const canonical = normalizeUnit(trimmed);
  if (canonical) {
    return canonical;
  }
  const alias = MEASUREMENT_UNIT_ALIASES[trimmed.toLowerCase()];
  if (alias) {
    return alias;
  }
  if (trimmed.toLowerCase() === 'l/min' || trimmed.toLowerCase() === 'lpm') {
    return 'L/min';
  }
  if (trimmed.startsWith('°')) {
    return trimmed;
  }
  return trimmed.slice(0, 40);
}

// NFKC turns full-width digits into ASCII, but it would also turn "1½" into
// "11⁄2" and "″" into "′′". Split vulgar fractions off first and keep "″".
function foldNumberText(text: string): string {
  return text
    .replace(/[\u00bc-\u00be\u2150-\u215e]/g, (fraction) => ` ${fraction}`)
    .normalize('NFKC')
    .replace(/\u2044/g, '/')
    .replace(/\u2032\u2032/g, '\u2033');
}

function parseFractionOrDecimal(input: string): number | null {
  // NFKC turns full-width digits and the full-width point into ASCII.
  let text = normalizeDigits(foldNumberText(input).trim())
    .replace(/\u00a0/g, ' ')
    .replace(/\u066c/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/\u066b/g, '.')
    .trim();
  if (text.length === 0) {
    return null;
  }

  // Extract the leading numeric expression so "12,5 mm" still works.
  const leading = /^[+-]?(?:\d+\s+\d+\s*\/\s*\d+|\d+\s*-\s*\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)*)/.exec(
    text,
  );
  if (!leading) {
    return null;
  }
  const leadingRaw = leading[0].trim();

  const mixedSpace = /^([+-]?\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(leadingRaw);
  if (mixedSpace) {
    const sign = mixedSpace[1]?.startsWith('-') ? -1 : 1;
    const whole = Math.abs(Number(mixedSpace[1]));
    const num = Number(mixedSpace[2]);
    const den = Number(mixedSpace[3]);
    if (!Number.isFinite(whole) || !Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
      return null;
    }
    return sign * (whole + num / den);
  }

  text = leadingRaw.replace(/\s+/g, '');

  const mixed = /^([+-]?\d+)-(\d+)\/(\d+)$/.exec(text);
  if (mixed) {
    const sign = mixed[1]?.startsWith('-') ? -1 : 1;
    const whole = Math.abs(Number(mixed[1]));
    const num = Number(mixed[2]);
    const den = Number(mixed[3]);
    if (!Number.isFinite(whole) || !Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
      return null;
    }
    return sign * (whole + num / den);
  }

  const fraction = /^([+-]?\d+)\/(\d+)$/.exec(text);
  if (fraction) {
    const num = Number(fraction[1]);
    const den = Number(fraction[2]);
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
      return null;
    }
    return num / den;
  }

  if (text.includes(',') && text.includes('.')) {
    if (text.lastIndexOf(',') > text.lastIndexOf('.')) {
      text = text.replace(/\./g, '').replace(',', '.');
    } else {
      text = text.replace(/,/g, '');
    }
  } else if (text.includes(',')) {
    const parts = text.split(',');
    if (parts.length === 2) {
      const [whole, decimals] = parts;
      const looksLikeThousands =
        decimals.length === 3 &&
        whole !== undefined &&
        decimals !== undefined &&
        whole.length >= 1 &&
        whole.length <= 3 &&
        !/^[+-]?0$/.test(whole);
      text = looksLikeThousands ? `${whole}${decimals}` : `${whole}.${decimals}`;
    } else if (parts.length > 2) {
      const last = parts[parts.length - 1] ?? '';
      if (last.length > 0 && parts.slice(1, -1).every((part) => part.length === 3)) {
        text = parts.join('');
      } else {
        text = `${parts.slice(0, -1).join('')}.${last}`;
      }
    }
  }

  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

export function parseMeasurementNumber(value: number | string): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value !== 'string') {
    return null;
  }
  return parseFractionOrDecimal(value);
}

export const parseMeasurementValue = parseMeasurementNumber;

export function formatMeasurementNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return '';
  }
  if (Math.abs(value) < 1e9) {
    return String(Math.round(value * 1e6) / 1e6);
  }
  const rounded = Number(value.toPrecision(15));
  // Rounding Number.MAX_VALUE up to 15 digits overflows; keep the exact value then.
  return String(Number.isFinite(rounded) ? rounded : value);
}

function parseValueWithUnit(value: string): { value: number; unit: string } | null {
  const numeric = parseMeasurementNumber(value);
  if (numeric === null) {
    return null;
  }
  const normalized = normalizeDigits(foldNumberText(value)).replace(/\u00a0/g, ' ').trim();
  const leading = /^[+-]?(?:\d+\s+\d+\s*\/\s*\d+|\d+\s*-\s*\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)*)/.exec(
    normalized,
  );
  const rest = leading ? normalized.slice(leading[0].length).trim() : '';
  return {
    value: numeric,
    unit: normalizeMeasurementUnit(rest),
  };
}

function numbersClose(a: number, b: number): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return false;
  }
  const diff = Math.abs(a - b);
  if (diff <= 1e-9) {
    return true;
  }
  const scale = Math.max(Math.abs(a), Math.abs(b));
  return scale > 0 && diff / scale <= 0.01;
}

function measurementValuesEquivalent(a: string, b: string): boolean {
  const left = parseValueWithUnit(a);
  const right = parseValueWithUnit(b);
  if (!left || !right) {
    return normalizeForLabelMatch(a) === normalizeForLabelMatch(b);
  }
  if (left.unit && right.unit) {
    if (left.unit === right.unit) {
      return numbersClose(left.value, right.value);
    }
    return sameValue(
      { value: left.value, unit: left.unit },
      { value: right.value, unit: right.unit },
    );
  }
  if (!left.unit && !right.unit) {
    return numbersClose(left.value, right.value);
  }
  return normalizeForLabelMatch(a) === normalizeForLabelMatch(b);
}

function measurementKey(name: string, unit: string): AttributeKey {
  if (THREAD_NAME_RE.test(name)) {
    return 'thread';
  }
  if (DIMENSION_NAME_RE.test(name)) {
    return 'dimension';
  }
  const dimension = (() => {
    try {
      return normalizeUnit(unit);
    } catch {
      return null;
    }
  })();
  if (
    dimension &&
    ['mm', 'cm', 'm', 'in', 'ft', 'µm', 'mil'].includes(dimension)
  ) {
    return 'dimension';
  }
  if (/thread|pitch|tpi/i.test(unit)) {
    return 'thread';
  }
  if (/connection|port|npt|bsp/i.test(name)) {
    return 'connection';
  }
  return 'other';
}

function measurementEvidence(source: 'user' | 'photo', locale: LocaleCode): string {
  if (locale === 'ar') {
    return source === 'photo' ? 'تقدير من صورة' : 'قِسته بنفسك';
  }
  return source === 'photo' ? 'Estimated from a photo' : 'Measured by you';
}

export function measurementsToAttributes(
  measurements: readonly MeasurementAttributeInput[] | null | undefined,
  locale: LocaleCode = 'en',
): IdentificationAttribute[] {
  if (!Array.isArray(measurements)) {
    return [];
  }
  const attributes: IdentificationAttribute[] = [];
  for (const measurement of measurements) {
    if (!isRecord(measurement)) {
      continue;
    }
    const name = cleanText(measurement.name, 120);
    const numeric = parseMeasurementNumber(
      measurement.value as number | string,
    );
    if (!name || numeric === null) {
      continue;
    }
    const unit = normalizeMeasurementUnit(cleanText(measurement.unit, 40));
    const source = measurement.source === 'photo' ? 'photo' : 'user';
    const basis: AttributeBasis = source === 'photo' ? 'seen_in_photo' : 'measured';
    const baseConfidence = source === 'photo' ? 80 : 95;
    const value = unit ? `${formatMeasurementNumber(numeric)} ${unit}` : formatMeasurementNumber(numeric);
    const key = measurementKey(name, unit);
    const attribute: IdentificationAttribute = {
      key,
      label: name,
      value,
      confidence: baseConfidence,
      basis,
      evidence: measurementEvidence(source, locale),
    };
    if (source === 'photo') {
      attribute.estimate = true;
    }
    attributes.push(attribute);
  }
  return attributes;
}

export function extractDimensionClaims(text: string): string[] {
  if (typeof text !== 'string' || text.trim().length === 0) {
    return [];
  }
  const normalized = normalizeDigits(foldNumberText(text));
  // Spelled-out length words come before the short symbols. A unit followed by
  // a letter, digit, superscript or slash is something else (mA, mm², m³/h).
  const matches = normalized.match(
    /[+-]?\d+(?:[.,]\d+)?\s*(?:millimet(?:er|re)s?|centimet(?:er|re)s?|met(?:er|re)s?|inch(?:es)?|mm|cm|m|in|"|″|ملليمتر|مليمتر|سنتيمتر|سنتمتر|متر|مم|ملم|سم|بوصة|إنش|انش)(?![\p{L}\p{N}\p{M}²³/])/giu,
  );
  return matches ? matches.map((item) => item.trim()) : [];
}

export function scanDimensionClaims(text: string): string[] {
  return extractDimensionClaims(text);
}

function normalizeCandidate(
  raw: unknown,
  attributes: readonly IdentificationAttribute[],
  contextText: string,
): { candidate: IdentificationCandidate; usedEstimate: boolean } | null {
  if (!isRecord(raw)) {
    return null;
  }
  const name = cleanText(raw.name, 500);
  if (name.length === 0) {
    return null;
  }
  const rawConfidence = clampConfidence(
    typeof raw.confidence === 'number' ? raw.confidence : Number(raw.confidence),
  );
  const reasons = cleanStringList(raw.reasons, 50, 2000);
  const against = cleanStringList(raw.against, 50, 2000);

  const pipeContext = PIPE_CONTEXT_RE.test(`${contextText} ${name}`);
  let deciding = attributes.filter((attribute) =>
    ['manufacturer', 'brand', 'model'].includes(attribute.key),
  );
  if (
    pipeContext ||
    (attributes.some((attribute) => attribute.key === 'material') &&
      attributes.some((attribute) => attribute.key === 'dimension'))
  ) {
    // Material and size decide a pipe, including a size stored under another
    // key (for example a "Marking: 32 mm" read off the photo).
    deciding = attributes.filter(
      (attribute) =>
        ['material', 'dimension', 'thread'].includes(attribute.key) ||
        isDimensionLike(attribute),
    );
    if (deciding.length === 0) {
      deciding = attributes.filter((attribute) =>
        ['manufacturer', 'brand', 'model'].includes(attribute.key),
      );
    }
  } else if (deciding.length === 0) {
    deciding = attributes.filter((attribute) =>
      [
        'engineCode',
        'engineType',
        'material',
        'dimension',
        'thread',
        'connection',
        'part',
        'component',
        'tool',
        'generation',
      ].includes(attribute.key),
    );
  } else {
    deciding = attributes.filter(
      (attribute) =>
        attribute.key === 'model' ||
        attribute.key === 'manufacturer' ||
        attribute.key === 'brand',
    );
  }

  let confidence = rawConfidence;
  let usedEstimate = false;
  if (deciding.length > 0) {
    const weakest = Math.min(...deciding.map((attribute) => attribute.confidence));
    confidence = Math.min(confidence, weakest);
    usedEstimate = deciding.some((attribute) => attribute.estimate === true);
  } else if (attributes.length > 0) {
    confidence = Math.min(
      confidence,
      Math.min(...attributes.map((attribute) => attribute.confidence)),
    );
    usedEstimate = attributes.some((attribute) => attribute.estimate === true);
  } else {
    confidence = Math.min(confidence, 60);
  }

  confidence = Math.min(confidence, 97);
  return {
    candidate: { name, confidence, reasons, against },
    usedEstimate,
  };
}

function normalizeFault(raw: unknown): IdentificationFault | null {
  if (!isRecord(raw)) {
    return null;
  }
  const fault = cleanText(raw.fault, 1000);
  if (!fault) {
    return null;
  }
  const likelihood =
    typeof raw.likelihood === 'string' && FAULT_LIKELIHOOD_SET.has(raw.likelihood)
      ? (raw.likelihood as IdentificationFault['likelihood'])
      : 'medium';
  return {
    fault,
    likelihood,
    signs: cleanStringList(raw.signs, 50, 1000),
  };
}

function normalizeNeeded(raw: unknown): IdentificationNeeded | null {
  if (!isRecord(raw)) {
    return null;
  }
  const what = cleanText(raw.what, 1000);
  if (!what) {
    return null;
  }
  const how =
    typeof raw.how === 'string' && NEEDED_METHOD_SET.has(raw.how)
      ? (raw.how as IdentificationNeeded['how'])
      : 'photo';
  return {
    what,
    why: cleanText(raw.why, 2000),
    how,
    example: cleanText(raw.example, 2000),
    separates: cleanStringList(raw.separates, 50, 1000),
  };
}

export function standardNeededForCategory(
  categorySlug: string | null | undefined,
  itemType: string | null | undefined,
  locale: LocaleCode = 'en',
  extraText = '',
): IdentificationNeeded {
  const haystack = `${categorySlug ?? ''} ${itemType ?? ''} ${extraText}`.toLowerCase();
  const ar = locale === 'ar';

  if (/pump|مضخ/.test(haystack)) {
    return ar
      ? {
          what: 'صورة لوحة بيانات المضخة',
          why: 'تحدد الشركة المصنعة والطراز والقدرة وضغط التشغيل بدقة.',
          how: 'photo',
          example: 'لقطة واضحة ومقتربة للوحة المعدنية على جسم المضخة.',
          separates: ['طرازات المضخات المتشابهة'],
        }
      : {
          what: 'Pump nameplate photo',
          why: 'Confirms the manufacturer, model, power and flow rating.',
          how: 'photo',
          example: 'A sharp close-up of the metal nameplate on the pump body.',
          separates: ['Similar pump models'],
        };
  }

  if (/appliance|washer|washing|dryer|fridge|refrigerator|freezer|oven|stove|dishwasher|microwave|kettle|vacuum|air condition|جهاز|غسالة|ثلاجة|فرن|مكيف|غسالة صحون|سخان/.test(haystack)) {
    return ar
      ? {
          what: 'صورة لوحة بيانات الجهاز',
          why: 'تؤكد الطراز الدقيق قبل استخدام أي دليل خاص بهذا الجهاز.',
          how: 'photo',
          example: 'لقطة واضحة للوحة البيانات داخل إطار الباب أو على الظهر.',
          separates: ['الطرازات المتقاربة من الجهاز'],
        }
      : {
          what: 'Rating plate photo',
          why: 'Confirms the exact model before using any product-specific guide.',
          how: 'photo',
          example: 'A clear close-up of the rating plate inside the door frame or on the back.',
          separates: ['Similar appliance models'],
        };
  }

  if (/auto|car|vehicle|truck|engine|سيارة|مركبة|محرك/.test(haystack)) {
    return ar
      ? {
          what: 'صورة ملصق حجرة المحرك أو لوحة VIN',
          why: 'تؤكد الطراز وسنة الصنع والمحرك قبل اختيار الدليل الصحيح.',
          how: 'photo',
          example: 'صورة واضحة لملصق المحرك أو لوحة رقم الهيكل عند الزجاج الأمامي.',
          separates: ['الطرازات وسنوات الصنع المختلفة'],
        }
      : {
          what: 'Engine bay label or VIN plate photo',
          why: 'Confirms the model, year and engine before choosing the right manual.',
          how: 'photo',
          example: 'A clear photo of the engine bay label or the VIN plate at the base of the windshield.',
          separates: ['Different model years and engine variants'],
        };
  }

  if (/pipe|plumb|valve|fitting|faucet|tap|أنبوب|ماسورة|سباكة|حنفية|صمام/.test(haystack)) {
    return ar
      ? {
          what: 'علامة الأنبوب والقطر الخارجي',
          why: 'تحدد مادة الأنبوب ومقاسه بدقة قبل شراء الوصلات أو المحابس.',
          how: 'measurement',
          example: 'اقرأ أي كتابة مطبوعة على الأنبوب وقِس قطره الخارجي بفرجار أو بخيط ثم مسطرة.',
          separates: ['مقاسات الأنابيب والمواد المختلفة'],
        }
      : {
          what: 'Pipe marking and outside diameter',
          why: 'Confirms the pipe material and exact size before buying fittings or valves.',
          how: 'measurement',
          example: 'Read any printed marking on the pipe and measure its outside diameter with a caliper or a string.',
          separates: ['Different pipe materials and sizes'],
        };
  }

  if (/electric|breaker|circuit|switch|outlet|wiring|كهرب|قاطع|مفتاح|مقبس/.test(haystack)) {
    return ar
      ? {
          what: 'صورة علامة القاطع أو الجهاز',
          why: 'تؤكد الشركة المصنعة والطراز والقدرة الكهربائية بدقة.',
          how: 'photo',
          example: 'لقطة واضحة للملصق المطبوع على القاطع أو الجهاز.',
          separates: ['الأجهزة الكهربائية المتشابهة'],
        }
      : {
          what: 'Breaker or device marking photo',
          why: 'Confirms the manufacturer, model and electrical rating.',
          how: 'photo',
          example: 'A clear close-up of the marking printed on the breaker or device.',
          separates: ['Similar electrical devices'],
        };
  }

  return ar
    ? {
        what: 'صورة واضحة لملصق الطراز أو البيانات',
        why: 'تؤكد نوع المنتج وطرازه قبل الاعتماد على أي إرشاد خاص به.',
        how: 'photo',
        example: 'لقطة مقتربة وجيدة الإضاءة للوحة البيانات أو الملصق المطبوع.',
        separates: ['المنتجات المتشابهة'],
      }
    : {
        what: 'Clear photo of the rating or model label',
        why: 'Confirms the item type and model before relying on product-specific guidance.',
        how: 'photo',
        example: 'A sharp, well-lit close-up of the rating plate or printed label.',
        separates: ['Similar products'],
      };
}

function defaultReasonIfNot(
  bestConfidence: number,
  closeTopTwo: boolean,
  locale: LocaleCode,
): string {
  if (locale === 'ar') {
    return closeTopTwo
      ? 'الخياران الأولان متقاربان، لذا يلزم دليل إضافي قبل الاعتماد على إرشاد خاص بالمنتج.'
      : 'درجة التأكد أقل من 70%، لذا يلزم دليل إضافي قبل الاعتماد على إرشاد خاص بالمنتج.';
  }
  return closeTopTwo
    ? 'The top two candidates are close, so more evidence is needed before relying on product-specific guidance.'
    : 'Confidence is below 70%, so more evidence is needed before relying on product-specific guidance.';
}

export type NormalizeIdentificationInput = {
  read?: IdentificationRead | null;
  locale?: LocaleCode;
  categorySlug?: string | null;
  itemType?: string | null;
  measurements?: readonly MeasurementAttributeInput[] | null;
  photoCount?: number | null;
};

export function normalizeIdentificationResult(
  rawResult: unknown,
  input: NormalizeIdentificationInput = {},
): IdentificationResult {
  const locale: LocaleCode = input.locale === 'ar' ? 'ar' : 'en';
  const raw: Record<string, unknown> = isRecord(rawResult) ? rawResult : {};
  const read = sanitizeRead(input.read, input.photoCount ?? null);

  const measuredAttributes = measurementsToAttributes(input.measurements, locale);
  const rawAttributes = Array.isArray(raw.attributes) ? raw.attributes : [];
  const attributes: IdentificationAttribute[] = [];
  for (const rawAttribute of rawAttributes) {
    const attribute = normalizeAttribute(rawAttribute, read);
    if (!attribute) {
      continue;
    }
    if (attribute.basis === 'measured') {
      const hasUserMeasurement = measuredAttributes.some(
        (measured) =>
          measured.key === attribute.key &&
          measurementValuesEquivalent(measured.value, attribute.value),
      );
      if (!hasUserMeasurement) {
        attribute.basis = 'seen_in_photo';
        attribute.confidence = Math.min(
          attribute.confidence,
          BASIS_MAX_CONFIDENCE.seen_in_photo,
        );
        attribute.estimate = true;
        delete attribute.uploadIndex;
      }
    }
    attributes.push(attribute);
  }

  for (const measured of measuredAttributes) {
    const existingIndex = attributes.findIndex(
      (attribute) =>
        attribute.key === measured.key &&
        measurementValuesEquivalent(attribute.value, measured.value),
    );
    if (existingIndex >= 0) {
      const previous = attributes[existingIndex];
      const merged: IdentificationAttribute = {
        ...previous,
        ...measured,
      };
      if (measured.estimate === true) {
        merged.estimate = true;
      } else {
        delete merged.estimate;
      }
      attributes[existingIndex] = merged;
    } else {
      attributes.push(measured);
    }
  }

  const itemType =
    cleanText(raw.itemType, 500) ||
    cleanText(input.itemType, 500) ||
    (locale === 'ar' ? 'عنصر غير معروف' : 'Unknown item');

  const rawCandidates = Array.isArray(raw.candidates) ? raw.candidates : [];
  const candidateContext = `${input.categorySlug ?? ''} ${itemType} ${attributes
    .map((attribute) => `${attribute.label} ${attribute.value}`)
    .join(' ')}`;
  let anyEstimateDeciding = false;
  const candidatesWithMeta: Array<{
    candidate: IdentificationCandidate;
    usedEstimate: boolean;
  }> = [];
  for (const rawCandidate of rawCandidates) {
    const normalized = normalizeCandidate(rawCandidate, attributes, candidateContext);
    if (normalized) {
      candidatesWithMeta.push(normalized);
    }
  }
  candidatesWithMeta.sort((a, b) => b.candidate.confidence - a.candidate.confidence);
  const candidates = candidatesWithMeta
    .slice(0, 4)
    .map((entry) => entry.candidate);
  anyEstimateDeciding = candidatesWithMeta
    .slice(0, 4)
    .some((entry) => entry.usedEstimate);

  const possibleFaults: IdentificationFault[] = [];
  if (Array.isArray(raw.possibleFaults)) {
    for (const rawFault of raw.possibleFaults) {
      const fault = normalizeFault(rawFault);
      if (fault) {
        possibleFaults.push(fault);
      }
      if (possibleFaults.length >= 30) {
        break;
      }
    }
  }

  const needed: IdentificationNeeded[] = [];
  if (Array.isArray(raw.needed)) {
    for (const rawNeeded of raw.needed) {
      const item = normalizeNeeded(rawNeeded);
      if (item) {
        needed.push(item);
      }
      if (needed.length >= 3) {
        break;
      }
    }
  }

  const best = candidates[0]?.confidence ?? 0;
  const second = candidates[1]?.confidence;
  const closeTopTwo = second !== undefined && best - second <= 15;
  const belowThreshold = best < 70;
  const pipeContext =
    PIPE_CONTEXT_RE.test(candidateContext) &&
    attributes.some(
      (attribute) =>
        (attribute.key === 'dimension' || isDimensionLike(attribute)) &&
        attribute.estimate === true,
    );
  const hasUncertainEstimate = anyEstimateDeciding || pipeContext;
  const rawEnough = raw.enoughToProceed === true;
  const enoughToProceed =
    rawEnough &&
    candidates.length > 0 &&
    !closeTopTwo &&
    !belowThreshold &&
    !hasUncertainEstimate;

  if (!enoughToProceed) {
    if (needed.length === 0) {
      needed.push(
        standardNeededForCategory(
          input.categorySlug,
          itemType,
          locale,
          candidateContext,
        ),
      );
    }
  }

  const rawReason = cleanText(raw.reasonIfNot, 2000);
  const reasonIfNot = enoughToProceed
    ? null
    : rawReason || defaultReasonIfNot(best, closeTopTwo, locale);

  const safetyNowRaw =
    typeof raw.safetyNow === 'string' ? cleanText(raw.safetyNow, 2000) : '';

  // Preserve a confirmation flag if a stored result is passed through again.
  const confirmedWithDoubt =
    typeof raw.confirmedWithDoubt === 'boolean'
      ? raw.confirmedWithDoubt
      : undefined;
  const selectedCandidate =
    typeof raw.selectedCandidate === 'string'
      ? cleanText(raw.selectedCandidate, 500) || null
      : raw.selectedCandidate === null
        ? null
        : undefined;

  const result: IdentificationResult = {
    itemType,
    attributes,
    candidates,
    possibleFaults,
    needed,
    enoughToProceed,
    reasonIfNot,
    safetyNow: safetyNowRaw.length > 0 ? safetyNowRaw : null,
  };
  if (confirmedWithDoubt !== undefined) {
    result.confirmedWithDoubt = confirmedWithDoubt;
  }
  if (selectedCandidate !== undefined) {
    result.selectedCandidate = selectedCandidate;
  }
  return result;
}

export const normalizeIdentification = normalizeIdentificationResult;
export const normalizeResult = normalizeIdentificationResult;
export const applyCorrections = normalizeIdentificationResult;

export function buildSearchTermsFromResult(
  result: Pick<
    IdentificationResult,
    'itemType' | 'attributes' | 'candidates' | 'selectedCandidate'
  >,
): string[] {
  const serialValues = result.attributes
    .filter((attribute) => isSerialOrVinAttribute(attribute))
    .map((attribute) => attribute.value.trim())
    .filter((value) => value.length >= 5);

  const containsSerial = (value: string) => {
    const normalizedValue = normalizeForLabelMatch(value);
    return serialValues.some((serial) => {
      const normalizedSerial = normalizeForLabelMatch(serial);
      return normalizedSerial.length > 0 && normalizedValue.includes(normalizedSerial);
    });
  };

  const terms: string[] = [];
  const seen = new Set<string>();
  const add = (value: string | null | undefined) => {
    if (!value) {
      return;
    }
    const cleaned = value.replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!cleaned || containsSerial(cleaned)) {
      return;
    }
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      terms.push(cleaned);
    }
  };

  add(result.itemType);
  const safeAttributes = result.attributes.filter(
    (attribute) => !isSerialOrVinAttribute(attribute),
  );
  const byKey = (key: AttributeKey) =>
    safeAttributes
      .filter((attribute) => attribute.key === key)
      .map((attribute) => attribute.value);

  const manufacturer =
    byKey('manufacturer')[0] ?? byKey('brand')[0] ?? null;
  const model = byKey('model')[0] ?? null;
  for (const key of [
    'manufacturer',
    'brand',
    'model',
    'generation',
    'engineCode',
    'engineType',
    'material',
    'dimension',
    'thread',
    'connection',
    'component',
    'tool',
    'category',
  ] as const) {
    for (const value of byKey(key)) {
      add(value);
    }
  }
  if (manufacturer && model) {
    add(`${manufacturer} ${model}`);
  }
  if (result.selectedCandidate) {
    add(result.selectedCandidate);
  } else if (result.candidates[0]) {
    add(result.candidates[0].name);
  }
  return terms;
}

export function buildConfirmedProduct(
  result: IdentificationResult,
): ConfirmedProduct {
  const getAttr = (keys: readonly AttributeKey[]): string | null => {
    for (const key of keys) {
      const attribute = result.attributes.find(
        (item) => item.key === key && item.value.trim().length > 0,
      );
      if (attribute) {
        return attribute.value.trim();
      }
    }
    return null;
  };
  // Serials are masked in values and also wherever they appear in labels or evidence.
  const maskedAttributes = maskResultPersonalData(result).attributes;
  return {
    itemType: result.itemType,
    manufacturer: getAttr(['manufacturer', 'brand']),
    model: getAttr(['model']),
    engineCode: getAttr(['engineCode']),
    attributes: maskedAttributes,
    doubt: result.confirmedWithDoubt === true || result.enoughToProceed === false,
    searchTerms: buildSearchTermsFromResult(result),
  };
}

const MEASUREMENT_HELP: Record<
  'diameter' | 'thread' | 'flow' | 'length' | 'electrical' | 'temperature' | 'default',
  Record<LocaleCode, string>
> = {
  diameter: {
    en: 'Measure straight across the outside of the pipe with a caliper. If you do not have one, wrap a string around the pipe, mark where it overlaps, measure that length with a ruler and divide by 3.14.',
    ar: 'قِس القطر من الخارج مباشرة بفرجار. إن لم يتوفر، لفّ خيطًا حول الأنبوب وعلّم مكان التقاء الطرفين، ثم قِس طول الخيط بمسطرة واقسمه على 3.14.',
  },
  thread: {
    en: 'Count the number of thread gaps (or count the crests and subtract one) across a measured 10 mm with a ruler, then divide 10 mm by that number to get the pitch in millimetres. A thread gauge gives the same answer faster.',
    ar: 'عُدّ عدد الفراغات بين أسنان اللولب (أو عدد الأسنان ناقص واحد) ضمن مسافة 10 مم مقيسة بمسطرة، ثم اقسم 10 مم على ذلك العدد لتحصل على السن بالمليمتر. مقياس اللولب يعطي النتيجة نفسها بسرعة.',
  },
  flow: {
    en: 'Place a bucket under the outlet and start a stopwatch. Collect water for a fixed time, measure the volume in litres, then divide litres by minutes to get litres per minute.',
    ar: 'ضع دلوًا تحت المخرج وشغّل ساعة إيقاف. اجمع الماء لمدة محددة، وقِس الحجم باللتر، ثم اقسم اللترات على الدقائق لتحصل على لتر في الدقيقة.',
  },
  length: {
    en: 'Measure the distance with a tape measure or ruler, keeping the tape parallel to the edge and reading at eye level.',
    ar: 'قِس المسافة بشريط قياس أو مسطرة، مع إبقاء الشريط موازيًا للحافة والقراءة بمستوى العين.',
  },
  electrical: {
    en: 'Set a multimeter to the correct range, touch the probes to the two points, and read the value from the display with the circuit powered only if the test is safe.',
    ar: 'اضبط جهاز القياس على النطاق الصحيح، وألصق المجسين بالنقطتين، واقرأ القيمة من الشاشة، ولا توقِع الاختبار تحت جهد إلا إذا كان آمنًا.',
  },
  temperature: {
    en: 'Touch the thermometer probe to the surface or place it in the liquid until the reading settles, then read the value with its unit.',
    ar: 'ألصق مجس الترمومتر بالسطح أو ضعه في السائل حتى تستقر القراءة، ثم سجّل القيمة مع وحدتها.',
  },
  default: {
    en: 'Measure with a suitable ruler, caliper, gauge or meter, and write the number with its unit.',
    ar: 'قِس بأداة مناسبة كالمسطرة أو الفرجار أو المقياس أو جهاز القياس، ثم اكتب الرقم مع وحدته.',
  },
};

export function getMeasurementHowTo(
  name: string,
  locale: LocaleCode = 'en',
  unit = '',
): string {
  const text = `${name} ${unit}`.toLowerCase();
  let key: keyof typeof MEASUREMENT_HELP = 'default';
  if (/diameter|outside|od\b|قطر/.test(text)) {
    key = 'diameter';
  } else if (THREAD_NAME_RE.test(text)) {
    key = 'thread';
  } else if (/flow|rate|litre|l\/min|lpm|gpm|تدفق|معدل|لتر/.test(text)) {
    key = 'flow';
  } else if (/length|width|height|distance|طول|عرض|ارتفاع|مسافة/.test(text)) {
    key = 'length';
  } else if (/volt|amp|watt|ohm|current|power|جهد|تيار|قدرة|فولت|أمبير/.test(text)) {
    key = 'electrical';
  } else if (/temp|°c|°f|حرارة|درجة/.test(text)) {
    key = 'temperature';
  }
  return MEASUREMENT_HELP[key][locale === 'ar' ? 'ar' : 'en'];
}

export const getMeasurementExplanation = getMeasurementHowTo;
