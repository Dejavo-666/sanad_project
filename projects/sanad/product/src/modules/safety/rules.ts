// Pure safety rule engine and emergency data helper; intentionally omits 'server-only'.
import rulesJson from '../../../content/safety/rules.json';
import emergencyJson from '../../../content/safety/emergency.json';
import type {
  EmergencyAction,
  EmergencyActionKey,
  EmergencyFile,
  EmergencyInfo,
  EmergencySource,
  RiskLevel,
  RuleMatch,
  SafetyRule,
  SafetyRuleEvaluation,
  SafetyRulesFile,
} from './types';
import { maxRiskLevel, riskLevelRank } from './types';

export { maxRiskLevel, riskLevelRank } from './types';

const RULES_FILE = rulesJson as unknown as SafetyRulesFile;
const EMERGENCY_FILE = emergencyJson as unknown as EmergencyFile;

export const SAFETY_RULES: readonly SafetyRule[] = RULES_FILE.rules;
export const EMERGENCY_DATA: EmergencyFile = EMERGENCY_FILE;

const RULES_BY_ID = new Map<string, SafetyRule>(
  SAFETY_RULES.map((rule) => [rule.id, rule]),
);

export function getSafetyRule(ruleId: string): SafetyRule | null {
  return RULES_BY_ID.get(ruleId) ?? null;
}

const ARABIC_DIACRITICS_RE =
  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;

function mapDigits(value: string): string {
  let out = '';
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    if (code >= 0x0660 && code <= 0x0669) {
      out += String(code - 0x0660);
    } else if (code >= 0x06f0 && code <= 0x06f9) {
      out += String(code - 0x06f0);
    } else if (code === 0x066b) {
      out += '.';
    } else if (code === 0x066c) {
      out += ',';
    } else {
      out += ch;
    }
  }
  return out;
}

export function normalizeSafetyText(input: string): string {
  if (!input) {
    return '';
  }
  let text = mapDigits(input.normalize('NFKC').toLowerCase());
  text = text
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064a')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0624/g, '\u0648')
    .replace(/\u0626/g, '\u064a')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, ' ');
  return text.replace(/\s+/g, ' ').trim();
}

// Rule texts (triggers, exceptions, group words) are fixed, so their normalised
// form is computed once and reused for every message that is checked.
const RULE_TEXT_CACHE = new Map<string, string>();

function normalizeRuleText(raw: string): string {
  let normalized = RULE_TEXT_CACHE.get(raw);
  if (normalized === undefined) {
    normalized = normalizeSafetyText(raw);
    RULE_TEXT_CACHE.set(raw, normalized);
  }
  return normalized;
}

function isArabicLetter(ch: string): boolean {
  return /[\u0600-\u06ff]/u.test(ch);
}

const ARABIC_ATTACHED_PREFIXES = new Set([
  'و',
  'ف',
  'ب',
  'ك',
  'ل',
  'ال',
  'وال',
  'فال',
  'بال',
  'كال',
  'لل',
  'ولل',
  'وبال',
  'فبال',
  'وب',
  'ول',
  'فل',
  'ولل',
]);

function hasWordStartBoundary(text: string, index: number): boolean {
  if (index <= 0) {
    return true;
  }
  const prev = text[index - 1] ?? '';
  if (!/[\p{L}\p{N}]/u.test(prev)) {
    return true;
  }
  const current = text[index] ?? '';
  if (!isArabicLetter(current)) {
    return false;
  }
  let wordStart = index;
  while (wordStart > 0 && /[\p{L}\p{N}]/u.test(text[wordStart - 1] ?? '')) {
    wordStart -= 1;
  }
  const prefix = text.slice(wordStart, index);
  return ARABIC_ATTACHED_PREFIXES.has(prefix);
}

type ParsedException = {
  phrase: string;
  // [start, end) ranges inside `phrase` that are blanked when it occurs.
  maskRanges: [number, number][];
};

const EXCEPTION_CACHE = new Map<string, ParsedException>();

// An exception phrase is blanked out before rules are matched. When part of it
// is written in square brackets, only that part is blanked, and only where the
// whole phrase occurs: "[open] the microwave door" removes "open" so the
// trigger "open the microwave" no longer fits, while the word "microwave" stays
// visible to the rule's other word groups ("Open the microwave door switch"
// still counts as inside repair). Brackets must surround whole words.
function parseException(raw: string): ParsedException {
  const cached = EXCEPTION_CACHE.get(raw);
  if (cached) {
    return cached;
  }
  let parsed: ParsedException;
  if (!raw.includes('[')) {
    const phrase = normalizeRuleText(raw);
    parsed = { phrase, maskRanges: phrase ? [[0, phrase.length]] : [] };
  } else {
    const parts: string[] = [];
    const maskRanges: [number, number][] = [];
    let length = 0;
    for (const piece of raw.split(/(\[[^\]]*\])/)) {
      const masked = piece.startsWith('[') && piece.endsWith(']');
      const text = normalizeRuleText(masked ? piece.slice(1, -1) : piece);
      if (!text) {
        continue;
      }
      if (parts.length > 0) {
        length += 1;
      }
      if (masked) {
        maskRanges.push([length, length + text.length]);
      }
      parts.push(text);
      length += text.length;
    }
    parsed = { phrase: parts.join(' '), maskRanges };
  }
  EXCEPTION_CACHE.set(raw, parsed);
  return parsed;
}

function maskExceptions(text: string, exceptions: readonly string[]): string {
  if (exceptions.length === 0) {
    return text;
  }
  const chars = text.split('');
  for (const rawException of exceptions) {
    const { phrase, maskRanges } = parseException(rawException);
    if (!phrase || maskRanges.length === 0) {
      continue;
    }
    let from = 0;
    while (from <= text.length - phrase.length) {
      const found = text.indexOf(phrase, from);
      if (found < 0) {
        break;
      }
      for (const [start, end] of maskRanges) {
        for (let i = found + start; i < found + end; i += 1) {
          chars[i] = ' ';
        }
      }
      from = found + phrase.length;
    }
  }
  return chars.join('');
}

function findTriggerMatches(
  text: string,
  triggers: readonly string[],
): string[] {
  const matched: string[] = [];
  const seen = new Set<string>();
  for (const rawTrigger of triggers) {
    const trigger = normalizeRuleText(rawTrigger);
    if (!trigger) {
      continue;
    }
    let from = 0;
    while (from <= text.length - trigger.length) {
      const found = text.indexOf(trigger, from);
      if (found < 0) {
        break;
      }
      if (hasWordStartBoundary(text, found)) {
        const key = trigger;
        if (!seen.has(key)) {
          seen.add(key);
          matched.push(rawTrigger);
        }
        break;
      }
      from = found + 1;
    }
  }
  return matched;
}

// Short words (three letters or fewer, such as "ev", "hv", "car") match only as
// whole words, so "ev" never matches "every". A short Latin word may still take
// an English plural ending, so "car" matches "cars" and "ev" matches "evs".
const SHORT_WORD_PLURAL_ENDINGS = new Set(['', 's', 'es']);

function tokenContainsWord(token: string, word: string): boolean {
  if (!token || !word) {
    return false;
  }
  const wholeWord = Array.from(word).length <= 3;
  const latinWord = /^[a-z0-9]+$/.test(word);
  let from = 0;
  while (from <= token.length - word.length) {
    const found = token.indexOf(word, from);
    if (found < 0) {
      return false;
    }
    if (hasWordStartBoundary(token, found)) {
      if (!wholeWord) {
        return true;
      }
      const rest =
        /^[\p{L}\p{N}]*/u.exec(token.slice(found + word.length))?.[0] ?? '';
      if (rest === '' || (latinWord && SHORT_WORD_PLURAL_ENDINGS.has(rest))) {
        return true;
      }
    }
    from = found + 1;
  }
  return false;
}

function hasArabicLetters(value: string): boolean {
  return /[\u0600-\u06ff]/u.test(value);
}

function matchesTriggerInTokens(
  tokens: readonly string[],
  rawTrigger: string,
): boolean {
  const trigger = normalizeRuleText(rawTrigger);
  if (!trigger) {
    return false;
  }
  const words = trigger.split(' ').filter(Boolean);
  if (words.length === 0) {
    return false;
  }
  for (let i = 0; i + words.length <= tokens.length; i += 1) {
    let matches = true;
    for (let j = 0; j < words.length; j += 1) {
      if (!tokenContainsWord(tokens[i + j] ?? '', words[j] ?? '')) {
        matches = false;
        break;
      }
    }
    if (matches) {
      return true;
    }
  }
  return false;
}

function depthMeters(value: number, unitRaw: string): number {
  const unit = unitRaw.toLowerCase();
  if (
    unit === 'cm' ||
    unit === 'centimeter' ||
    unit === 'centimeters' ||
    unit === 'centimetre' ||
    unit === 'centimetres' ||
    unit === 'سم' ||
    unit === 'سنتمتر' ||
    unit === 'سنتيمتر'
  ) {
    return value / 100;
  }
  if (
    unit === 'mm' ||
    unit === 'millimeter' ||
    unit === 'millimeters' ||
    unit === 'millimetre' ||
    unit === 'millimetres' ||
    unit === 'مم' ||
    unit === 'مليمتر' ||
    unit === 'ملليمتر'
  ) {
    return value / 1000;
  }
  if (
    unit === 'ft' ||
    unit === 'foot' ||
    unit === 'feet' ||
    unit === 'قدم' ||
    unit === 'اقدام'
  ) {
    return value * 0.3048;
  }
  return value;
}

const DEPTH_UNIT_PATTERN =
  'centimet(?:er|re)s?|millimet(?:er|re)s?|met(?:er|re)s?|cm|mm|feet|foot|ft|m|سم|سنتيمتر|سنتمتر|مليمتر|ملليمتر|مم|امتار|مترا|متر|اقدام|قدم';

const ENGLISH_DEPTH_NUMBERS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

const ARABIC_DEPTH_NUMBERS: Record<string, number> = {
  واحد: 1,
  اثنان: 2,
  اثنين: 2,
  ثلاثه: 3,
  ثلاث: 3,
  اربعه: 4,
  اربع: 4,
  خمسه: 5,
  خمس: 5,
  سته: 6,
  ست: 6,
  سبعه: 7,
  سبع: 7,
  ثمانيه: 8,
  ثماني: 8,
  تسعه: 9,
  تسع: 9,
  عشره: 10,
  عشر: 10,
};

function extractDepthMeters(text: string): number[] {
  const depths: number[] = [];
  const regex = new RegExp(
    `(\\d+(?:[.,]\\d+)?)\\s*(${DEPTH_UNIT_PATTERN})(?=[^\\p{L}]|$)`,
    'gu',
  );
  for (const match of text.matchAll(regex)) {
    const rawNumber = (match[1] ?? '').replace(',', '.');
    const value = Number(rawNumber);
    if (Number.isFinite(value)) {
      depths.push(depthMeters(value, match[2] ?? ''));
    }
  }

  const englishWordRegex = new RegExp(
    `(?<![\\p{L}\\p{N}])(${Object.keys(ENGLISH_DEPTH_NUMBERS).join('|')})\\s+(${DEPTH_UNIT_PATTERN})(?![\\p{L}\\p{N}])`,
    'gu',
  );
  for (const match of text.matchAll(englishWordRegex)) {
    const value = ENGLISH_DEPTH_NUMBERS[match[1] ?? ''];
    if (value !== undefined) {
      depths.push(depthMeters(value, match[2] ?? ''));
    }
  }

  const arabicDualRegex = /(مترين|متران)(?![\p{L}\p{N}])/gu;
  for (const match of text.matchAll(arabicDualRegex)) {
    const index = match.index ?? 0;
    if (hasWordStartBoundary(text, index)) {
      depths.push(2);
    }
  }

  const arabicWordRegex = new RegExp(
    `(?<![\\p{L}\\p{N}])(${Object.keys(ARABIC_DEPTH_NUMBERS).join('|')})\\s+(${DEPTH_UNIT_PATTERN})(?![\\p{L}\\p{N}])`,
    'gu',
  );
  for (const match of text.matchAll(arabicWordRegex)) {
    const value = ARABIC_DEPTH_NUMBERS[match[1] ?? ''];
    if (value !== undefined) {
      depths.push(depthMeters(value, match[2] ?? ''));
    }
  }

  const arabicOneRegex = /(مترا|متر)(?![\p{L}\p{N}])/gu;
  for (const match of text.matchAll(arabicOneRegex)) {
    const index = match.index ?? 0;
    if (hasWordStartBoundary(text, index)) {
      depths.push(1);
    }
  }

  return depths;
}

function satisfiesDepthThreshold(text: string, thresholdMeters: number): boolean {
  const depths = extractDepthMeters(text);
  return depths.some((depth) => depth > thresholdMeters);
}

function toRuleMatch(rule: SafetyRule, matchedTriggers: string[]): RuleMatch {
  return {
    ruleId: rule.id,
    level: rule.minLevel,
    matchedTriggers,
    title: rule.title,
    why: rule.why,
    requirements: rule.requirements,
    professional: rule.professional,
  };
}

export function evaluateRules(
  input: string,
  options: { includeRuleIds?: readonly string[] } = {},
): SafetyRuleEvaluation {
  const normalized = normalizeSafetyText(input);
  const matches: RuleMatch[] = [];
  const seenRuleIds = new Set<string>();

  for (const rule of SAFETY_RULES) {
    if (rule.depthThresholdMeters !== undefined) {
      if (!satisfiesDepthThreshold(normalized, rule.depthThresholdMeters)) {
        continue;
      }
    }
    const allTriggers = [...rule.triggers.en, ...rule.triggers.ar];
    const allExceptions = [...(rule.exceptions?.en ?? []), ...(rule.exceptions?.ar ?? [])];
    const masked = maskExceptions(normalized, allExceptions);
    const matched = findTriggerMatches(masked, allTriggers);
    const tokens = masked.split(/\s+/).filter(Boolean);
    // Arabic attaches the article and other prefixes to every word, so a
    // multi-word Arabic trigger such as "منشار جنزيري" must also match
    // "بالمنشار الجنزيري". This only adds matches; it never removes one.
    for (const trigger of rule.triggers.ar) {
      if (
        !matched.includes(trigger) &&
        hasArabicLetters(trigger) &&
        normalizeRuleText(trigger).includes(' ') &&
        matchesTriggerInTokens(tokens, trigger)
      ) {
        matched.push(trigger);
      }
    }
    if (rule.allOf && rule.allOf.length > 0) {
      const allOfMatched: string[] = [];
      let allGroupsMatch = true;
      for (const group of rule.allOf) {
        const groupEntries = [...group.en, ...group.ar];
        const groupHits = groupEntries.filter((entry) =>
          matchesTriggerInTokens(tokens, entry),
        );
        if (groupHits.length === 0) {
          allGroupsMatch = false;
          break;
        }
        allOfMatched.push(...groupHits);
      }
      if (allGroupsMatch) {
        matched.push(...allOfMatched);
      }
    }
    if (matched.length > 0) {
      matches.push(toRuleMatch(rule, Array.from(new Set(matched))));
      seenRuleIds.add(rule.id);
    }
  }

  for (const ruleId of options.includeRuleIds ?? []) {
    if (seenRuleIds.has(ruleId)) {
      continue;
    }
    const rule = getSafetyRule(ruleId);
    if (!rule) {
      continue;
    }
    if (rule.depthThresholdMeters !== undefined) {
      if (!satisfiesDepthThreshold(normalized, rule.depthThresholdMeters)) {
        continue;
      }
    }
    matches.push(toRuleMatch(rule, []));
    seenRuleIds.add(rule.id);
  }

  let level: RiskLevel = 'low';
  for (const match of matches) {
    if (riskLevelRank(match.level) > riskLevelRank(level)) {
      level = match.level;
    }
  }

  return {
    level,
    matches,
    matchedRuleIds: matches.map((match) => match.ruleId),
    text: normalized,
  };
}

export const matchRules = evaluateRules;
export const assessText = evaluateRules;

export function combineLevels(
  a: RiskLevel,
  b: RiskLevel | null | undefined,
): RiskLevel {
  return b ? maxRiskLevel(a, b) : a;
}

export function getEmergencyInfo(
  countryCode: string | null | undefined,
): EmergencyInfo {
  const code =
    typeof countryCode === 'string' && countryCode.trim().length > 0
      ? countryCode.trim().toUpperCase()
      : null;
  const entry = code ? EMERGENCY_FILE.countries[code] ?? null : null;
  const source: EmergencySource | null = entry
    ? EMERGENCY_FILE.sources.find((item) => item.id === entry.sourceId) ?? null
    : null;
  const actionOrder: readonly EmergencyActionKey[] = [
    'gasSmell',
    'electricShock',
    'fire',
    'flooding',
    'chemicalContact',
    'carbonMonoxide',
  ];
  const actions: EmergencyAction[] = actionOrder
    .map((key) => EMERGENCY_FILE.firstActions[key])
    .filter((item): item is EmergencyAction => Boolean(item));

  if (!entry) {
    return {
      countryCode: code,
      known: false,
      emergency: null,
      alternative: null,
      numbers: null,
      generalText: EMERGENCY_FILE.default.general,
      countryName: null,
      source: null,
      checkedAt: EMERGENCY_FILE.reviewedAt,
      actions,
    };
  }

  return {
    countryCode: code,
    known: true,
    emergency: entry.emergency,
    alternative: entry.alternative ?? null,
    numbers: entry.numbers,
    generalText: EMERGENCY_FILE.default.general,
    countryName: entry.name,
    source,
    checkedAt: entry.checkedAt,
    actions,
  };
}

export function emergencyLocalized(
  value: { en: string; ar: string },
  locale: 'en' | 'ar',
): string {
  return locale === 'ar' ? value.ar : value.en;
}
