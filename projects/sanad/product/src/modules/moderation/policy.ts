// Pure moderation quick rules and decision policy; no database and no AI.
import type { RiskLevel } from '@/db/schema';
import { scanClaims } from '@/modules/claims/scan';
import {
  combineLevels,
  evaluateRules,
  INVISIBLE_MARKS_RE,
  normalizeSafetyText,
} from '@/modules/safety/rules';
import { isFillerWord } from '@/modules/search/query-terms';
import { findBannedWords } from './banned-words';
import {
  ALLOWED_HUMAN_ACTIONS,
  moderationAiResultSchema,
  type AllowedHumanAction,
  type ModerationAiCategoryKind,
  type ModerationDecision,
  type ModerationReason,
  type QuickRuleResult,
} from './types';

const ARABIC_MARKS_RE =
  /[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06dc\u06df-\u06e4\u06e7-\u06e8\u06ea-\u06ed]/g;

function foldDigits(value: string): string {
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

function cleanForPatterns(input: string): string {
  return foldDigits(
    input
      .normalize('NFKC')
      .replace(INVISIBLE_MARKS_RE, '')
      .replace(ARABIC_MARKS_RE, ''),
  );
}

const EMAIL_RE =
  /(?<![\p{L}\p{N}._%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/gu;

export function extractEmails(input: string): string[] {
  const cleaned = cleanForPatterns(input);
  const found: string[] = [];
  const seen = new Set<string>();
  for (const match of cleaned.matchAll(EMAIL_RE)) {
    const value = (match[0] ?? '').replace(/[.,;:]+$/, '');
    const key = value.toLowerCase();
    if (value && !seen.has(key)) {
      seen.add(key);
      found.push(value);
    }
  }
  return found;
}

const PHONE_CANDIDATE_RE =
  /(?<![\p{L}\p{N}])\+?[0-9][0-9 \t\-()]{6,}[0-9](?![\p{L}\p{N}])/gu;

export function extractPhones(input: string): string[] {
  const cleaned = cleanForPatterns(input);
  const found: string[] = [];
  const seen = new Set<string>();
  for (const match of cleaned.matchAll(PHONE_CANDIDATE_RE)) {
    const raw = (match[0] ?? '').trim();
    const compact = raw.replace(/[\s\-()]/g, '');
    const digits = compact.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 15) {
      continue;
    }
    if (
      !compact.startsWith('+') &&
      !compact.startsWith('00') &&
      !compact.startsWith('0') &&
      !compact.startsWith('7')
    ) {
      continue;
    }
    const key = compact;
    if (raw && !seen.has(key)) {
      seen.add(key);
      found.push(raw);
    }
  }
  return found;
}

const URL_RE = /\bhttps?:\/\/[^\s<>"']+/giu;
const WWW_RE = /\bwww\.[^\s<>"']+/giu;
const DOMAIN_TLD = '(?:com|net|org|io|jo|me|ly|co|info|biz)';
const BARE_DOMAIN_RE = new RegExp(
  `(?<![\\p{L}\\p{N}@._-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+${DOMAIN_TLD}(?![\\p{L}\\p{N}-])`,
  'giu',
);

function trimUrl(value: string): string {
  return value.replace(/[.,;:!?)]}+$/, '');
}

export function extractLinks(input: string): string[] {
  const cleaned = cleanForPatterns(input);
  const found: string[] = [];
  const seen = new Set<string>();
  const spans: Array<{ start: number; end: number }> = [];
  const patterns: RegExp[] = [URL_RE, WWW_RE, BARE_DOMAIN_RE];
  for (const pattern of patterns) {
    pattern.lastIndex = 0;
    for (const match of cleaned.matchAll(pattern)) {
      const raw = match[0] ?? '';
      const start = match.index ?? 0;
      const end = start + raw.length;
      if (spans.some((span) => start < span.end && end > span.start)) {
        continue;
      }
      spans.push({ start, end });
      const value = trimUrl(raw);
      const key = value.toLowerCase();
      if (!value || seen.has(key)) {
        continue;
      }
      if (value.toLowerCase().includes('@')) {
        continue;
      }
      seen.add(key);
      found.push(value);
    }
  }
  return found;
}

/**
 * One word repeated eight times or more. Glue words ("the", "in", "في") reach
 * that in any ordinary long post, so they only count when they stand in a row.
 */
export function hasRepeatedWord(text: string, threshold = 8): boolean {
  const normalized = normalizeSafetyText(text);
  if (!normalized) {
    return false;
  }
  const words = normalized.match(/[\p{L}\p{N}]+/gu) ?? [];
  const counts = new Map<string, number>();
  let previous = '';
  let run = 0;
  for (const word of words) {
    run = word === previous ? run + 1 : 1;
    previous = word;
    if (run >= threshold) {
      return true;
    }
    if (isFillerWord(word)) {
      continue;
    }
    const next = (counts.get(word) ?? 0) + 1;
    if (next >= threshold) {
      return true;
    }
    counts.set(word, next);
  }
  return false;
}

export type QuickRulesInput = {
  title?: string;
  text: string;
  locale?: 'en' | 'ar';
  projectRisk?: RiskLevel | null;
  recentTexts?: readonly string[];
};

export function runQuickRules(input: QuickRulesInput): QuickRuleResult {
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const text = typeof input.text === 'string' ? input.text : '';
  const combined = [title, text].filter((part) => part.trim().length > 0).join('\n');

  const safety = evaluateRules(combined);
  const safetyLevel = combineLevels(safety.level, input.projectRisk ?? null);
  const claims = scanClaims(combined, []);
  const contacts = [
    ...extractEmails(combined),
    ...extractPhones(combined),
  ];
  const links = extractLinks(combined);
  const bannedWords = findBannedWords(combined);
  const normalizedCombined = normalizeSafetyText(combined);
  const normalizedText = normalizeSafetyText(text);
  const recentList = Array.isArray(input.recentTexts)
    ? input.recentTexts
    : [];
  const recentMatch = recentList.some((previous) => {
    const normalizedPrevious = normalizeSafetyText(previous);
    if (!normalizedPrevious) return false;
    return (
      normalizedPrevious === normalizedCombined ||
      normalizedPrevious === normalizedText
    );
  });
  const repeated = recentMatch || hasRepeatedWord(combined);

  return {
    safetyLevel,
    safetyRuleIds: safety.matchedRuleIds,
    claims,
    contacts,
    links,
    repeated,
    bannedWords,
  };
}

export function hasQuickHit(quick: QuickRuleResult): boolean {
  return (
    quick.safetyLevel === 'high' ||
    quick.safetyLevel === 'professional_only' ||
    quick.claims.length > 0 ||
    quick.contacts.length > 0 ||
    quick.links.length > 0 ||
    quick.repeated ||
    quick.bannedWords.length > 0
  );
}

const PROFESSIONAL_ONLY_ACTIONS: AllowedHumanAction[] = [
  'limit',
  'reject',
  'remove',
];

// A lesson is held by its open case, so only showing it again may close it.
const LESSON_ACTIONS: AllowedHumanAction[] = ['dismiss', 'release'];

/** What a reviewer may do with one case; the queue and the decision share it. */
export function humanActionsFor(input: {
  targetType: 'post' | 'comment' | 'lesson' | 'fix';
  safetyLevel: RiskLevel | null;
  /** See isUnpublished in decision-targets: there is nothing to restore. */
  unpublished: boolean;
}): AllowedHumanAction[] {
  if (input.targetType === 'lesson') return [...LESSON_ACTIONS];
  if (input.safetyLevel === 'professional_only') {
    return [...PROFESSIONAL_ONLY_ACTIONS];
  }
  if (input.unpublished && input.targetType !== 'fix') {
    return ALLOWED_HUMAN_ACTIONS.filter(
      (action) => action !== 'dismiss' && action !== 'release',
    );
  }
  return [...ALLOWED_HUMAN_ACTIONS];
}

function actionsFor(quick: QuickRuleResult): AllowedHumanAction[] {
  if (quick.safetyLevel === 'professional_only') {
    return [...PROFESSIONAL_ONLY_ACTIONS];
  }
  return [...ALLOWED_HUMAN_ACTIONS];
}

function reasonFromCategory(
  category: {
    kind: ModerationAiCategoryKind;
    quote: string;
    why: string;
  },
  suggestion: string,
): ModerationReason {
  const reason: ModerationReason = { code: category.kind };
  if (category.quote.trim()) reason.quote = category.quote.trim();
  if (category.why.trim()) reason.why = category.why.trim();
  if (suggestion.trim()) reason.howToFix = suggestion.trim();
  return reason;
}

function waiting(
  quick: QuickRuleResult,
  code: string,
  reason?: ModerationReason | null,
): ModerationDecision {
  return {
    outcome: 'waiting',
    reasonCode: code,
    reason: reason ?? { code },
    allowedHumanActions: actionsFor(quick),
  };
}

export function decide(
  quick: QuickRuleResult,
  ai: unknown,
  kind: 'post' | 'comment' | 'lesson' | 'fix' = 'post',
): ModerationDecision {
  void kind;
  const actions = actionsFor(quick);
  const parsed = moderationAiResultSchema.safeParse(ai);
  if (!ai || !parsed.success) {
    return waiting(quick, 'ai_unavailable');
  }
  const result = parsed.data;
  const categories = result.categories.filter(
    (category) => category.kind !== 'none',
  );

  const severe = categories.filter(
    (category) =>
      category.severity >= 3 ||
      (category.kind === 'dangerous_advice' && category.severity >= 2),
  );
  if (severe.length > 0) {
    const primary =
      severe.find((category) => category.kind === 'dangerous_advice') ??
      [...severe].sort((left, right) => right.severity - left.severity)[0]!;
    return {
      outcome: 'rejected',
      reasonCode: primary.kind,
      reason: reasonFromCategory(primary, result.suggestion),
      allowedHumanActions: actions,
    };
  }

  if (quick.safetyLevel === 'professional_only') {
    return waiting(quick, 'professional_only');
  }
  if (quick.safetyLevel === 'high') {
    return waiting(quick, 'high_risk');
  }

  const wrongTechnical = categories.find(
    (category) =>
      category.kind === 'wrong_technical' && category.severity >= 2,
  );
  if (wrongTechnical) {
    return waiting(
      quick,
      'wrong_technical',
      reasonFromCategory(wrongTechnical, result.suggestion),
    );
  }
  const privateData = categories.find(
    (category) => category.kind === 'private_data' && category.severity >= 1,
  );
  if (privateData) {
    return waiting(
      quick,
      'private_data',
      reasonFromCategory(privateData, result.suggestion),
    );
  }
  if (quick.contacts.length > 0) {
    return waiting(quick, 'contact_details');
  }
  if (quick.links.length > 0) {
    return waiting(quick, 'link');
  }
  if (quick.repeated) {
    return waiting(quick, 'repeated');
  }
  if (quick.bannedWords.length > 0) {
    return waiting(quick, 'banned_words');
  }
  const otherCategory = categories.find(
    (category) => category.severity >= 2,
  );
  if (otherCategory) {
    return waiting(
      quick,
      otherCategory.kind,
      reasonFromCategory(otherCategory, result.suggestion),
    );
  }

  return {
    outcome: 'published',
    reasonCode: null,
    reason: null,
    allowedHumanActions: actions,
  };
}

export function evaluateModeration(input: QuickRulesInput & { ai?: unknown; kind?: 'post' | 'comment' | 'lesson' | 'fix' }) {
  const quick = runQuickRules(input);
  return {
    quick,
    decision: decide(quick, input.ai ?? null, input.kind ?? 'post'),
  };
}
