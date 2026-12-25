// Pure types, schemas and helpers for manual search; usable in browser and server.
import { z } from '@/lib/zod';
import type { SearchAnswer, SearchCitation } from '@/server/ai/types';
import { normalizeDigits } from '@/modules/claims/units';
import type { DocumentView } from '@/modules/documents/types';
import { isHostUnderDomain } from '@/modules/documents/types';
import type { ConfirmedProduct } from '@/modules/identification/types';

export const MANUAL_SEARCH_JOB_TYPE = 'documents.manual-search';
export const MANUAL_SEARCH_CLEANUP_JOB_TYPE =
  'documents.manual-search-cleanup';
export const MANUAL_SEARCH_PURPOSE = 'manual.search';

export const MANUAL_SEARCH_MAX_QUERIES = 3;
// A safety net above the highest daily amount of any plan (content/plans.json).
export const MANUAL_SEARCH_RATE_LIMIT = 60;
export const MANUAL_SEARCH_RATE_WINDOW_SECONDS = 24 * 60 * 60;
export const MANUAL_SEARCH_TTL_DAYS = 90;
export const MANUAL_SEARCH_REUSE_DAYS = 7;
export const MANUAL_SEARCH_MAX_QUERY_CHARS = 300;
export const MANUAL_SEARCH_MAX_RESULTS = 50;
export const MANUAL_SEARCH_MAX_SUGGESTIONS = 10;

export const MANUAL_SEARCH_STAGE_KEYS = ['searching', 'saving'] as const;
export type ManualSearchStageKey = (typeof MANUAL_SEARCH_STAGE_KEYS)[number];

export const manualSearchJobPayloadSchema = z
  .object({
    projectId: z.string().trim().min(1).max(200),
  })
  .strict();

export type ManualSearchJobPayload = z.infer<
  typeof manualSearchJobPayloadSchema
>;

export const manualSearchJobResultSchema = z.object({
  searchId: z.string().min(1),
  projectId: z.string().min(1),
  expiresAt: z.string().min(1),
});

export type ManualSearchJobResult = z.infer<
  typeof manualSearchJobResultSchema
>;

export const manualSearchStartBodySchema = z
  .object({})
  .strict()
  .optional();

export type ManualSearchStartBody = z.infer<typeof manualSearchStartBodySchema>;

export const manualSearchCleanupJobPayloadSchema = z.object({}).strict();

export type ManualSearchCleanupJobPayload = z.infer<
  typeof manualSearchCleanupJobPayloadSchema
>;

export type ManualSearchAnswer = SearchAnswer;

export type ManualSearchLinkNote =
  | 'official_site'
  | 'not_confirmed_official'
  | 'source_known_after_opening';

export type ManualSearchLinkView = {
  index: number;
  url: string;
  title: string;
  start: number;
  end: number;
  host: string | null;
  note: ManualSearchLinkNote;
  isOfficial: boolean;
  isPdf: boolean;
  isGoogleRedirect: boolean;
  isSafeHttp: boolean;
};

export type ManualSearchView = {
  id: string;
  projectId: string;
  query: string;
  answer: ManualSearchAnswer;
  links: ManualSearchLinkView[];
  expiresAt: string;
  createdAt: string;
  hasOfficialLink: boolean;
  hasRedirectLink: boolean;
  nothingOfficial: boolean;
};

export type ManualSearchProductSummary = {
  itemType: string;
  manufacturer: string | null;
  model: string | null;
  doubt: boolean;
};

export type ManualSearchOwnDocument = Pick<
  DocumentView,
  | 'id'
  | 'title'
  | 'publisher'
  | 'sourceType'
  | 'models'
  | 'status'
  | 'pages'
  | 'fits'
>;

export type ManufacturerDomainEntry = {
  domain: string;
  manufacturer: string;
};

export type ManualFitAssessment =
  | 'exact'
  | 'same_family'
  | 'different'
  | 'unknown';

export type ManualSearchStartResult =
  | {
      jobId: string;
      cached: false;
      search?: undefined;
      result?: undefined;
      answer?: undefined;
    }
  | {
      jobId: null;
      cached: true;
      search: ManualSearchView;
      result: ManualSearchView;
      answer: ManualSearchAnswer;
    };

const ARABIC_MARKS =
  /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g;

function stripArabicMarks(value: string): string {
  return value.replace(ARABIC_MARKS, '');
}

export function normalizeModelCode(value: string): string {
  return normalizeDigits(value.normalize('NFKC'))
    .normalize('NFKC')
    .toUpperCase()
    .replace(/[^A-Z0-9\u0600-\u06FF]+/g, '');
}

function baseModelBeforeSuffix(value: string): string {
  const normalized = normalizeDigits(value.normalize('NFKC'))
    .normalize('NFKC')
    .toUpperCase()
    .trim();
  const base = normalized.split(/[\/\\]/)[0] ?? normalized;
  return base.replace(/[^A-Z0-9\u0600-\u06FF]+/g, '');
}

function commonPrefixLength(a: string, b: string): number {
  const limit = Math.min(a.length, b.length);
  let i = 0;
  while (i < limit && a[i] === b[i]) {
    i += 1;
  }
  return i;
}

/**
 * Compares the models covered by a document with the confirmed product model.
 * Exact match, same model family (for example a suffix after "/" or a close
 * prefix), different model, or unknown when either side has no model code.
 */
export function assessManualFit(
  product: Pick<ConfirmedProduct, 'model'> | { model?: string | null } | null,
  documentModels: readonly string[],
): ManualFitAssessment {
  const productModel = product?.model?.trim() ?? '';
  const targetExact = normalizeModelCode(productModel);
  const targetFamily = baseModelBeforeSuffix(productModel);
  const candidates = documentModels
    .map((model) => model.trim())
    .filter((model) => model.length > 0);

  if (targetExact.length === 0 || candidates.length === 0) {
    return 'unknown';
  }

  let sameFamily = false;
  for (const candidate of candidates) {
    const candidateExact = normalizeModelCode(candidate);
    if (candidateExact.length === 0) {
      continue;
    }
    if (candidateExact === targetExact) {
      return 'exact';
    }
    const candidateFamily = baseModelBeforeSuffix(candidate);
    if (candidateFamily.length < 4 || targetFamily.length < 4) {
      continue;
    }
    if (candidateFamily === targetFamily) {
      sameFamily = true;
      continue;
    }
    const prefix = commonPrefixLength(candidateFamily, targetFamily);
    const minLength = Math.min(candidateFamily.length, targetFamily.length);
    if (prefix >= Math.min(6, minLength)) {
      sameFamily = true;
    }
  }

  return sameFamily ? 'same_family' : 'different';
}

export function documentModelList(document: {
  models?: readonly string[] | null;
  suggestedMeta?: { models?: readonly string[] | null } | null;
}): string[] {
  const seen = new Set<string>();
  const models: string[] = [];
  for (const raw of [
    ...(document.models ?? []),
    ...(document.suggestedMeta?.models ?? []),
  ]) {
    const value = raw.trim();
    if (value.length === 0) {
      continue;
    }
    const key = value.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      models.push(value);
    }
  }
  return models;
}

function normalizeMatchText(value: string): string {
  return stripArabicMarks(
    normalizeDigits(value.normalize('NFKC')).normalize('NFKC'),
  )
    // Invisible characters go first, so a zero-width space inside a word
    // does not become a space and split the word.
    .replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/g, '')
    // Common Arabic spelling variants: alef forms, alef maqsura, taa marbuta.
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064a')
    .replace(/\u0629/g, '\u0647')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function textMentionsManufacturer(text: string, manufacturer: string): boolean {
  const haystack = normalizeMatchText(text);
  const needle = normalizeMatchText(manufacturer);
  if (haystack.length === 0 || needle.length === 0) {
    return false;
  }
  if (haystack === needle) {
    return true;
  }
  return ` ${haystack} `.includes(` ${needle} `);
}

export function documentMatchesConfirmedProduct(
  product: Pick<ConfirmedProduct, 'manufacturer' | 'model'> | null,
  document: {
    models?: readonly string[] | null;
    publisher?: string | null;
    title?: string | null;
    suggestedMeta?: { models?: readonly string[] | null } | null;
  },
): boolean {
  if (!product) {
    return false;
  }
  const models = documentModelList(document);
  if (product.model && models.length > 0) {
    const fit = assessManualFit(product, models);
    if (fit === 'exact' || fit === 'same_family') {
      return true;
    }
    if (fit === 'different') {
      return false;
    }
  }
  if (product.manufacturer) {
    if (
      document.publisher &&
      textMentionsManufacturer(document.publisher, product.manufacturer)
    ) {
      return true;
    }
    if (
      document.title &&
      textMentionsManufacturer(document.title, product.manufacturer)
    ) {
      return true;
    }
  }
  return false;
}

export function buildManualSearchQueries(
  product: Pick<
    ConfirmedProduct,
    | 'itemType'
    | 'manufacturer'
    | 'model'
    | 'engineCode'
    | 'attributes'
    | 'searchTerms'
  >,
): string[] {
  const serialValues = new Set<string>();
  const maskedSerialTails = new Set<string>();
  for (const attribute of product.attributes ?? []) {
    const key = attribute.key;
    const label = `${attribute.label ?? ''} ${attribute.value ?? ''}`;
    const looksSerial =
      key === 'serial' ||
      /\b(?:vin|chassis|serial(?:\s*(?:number|no\.?))?|s\/n)\b/i.test(label) ||
      /رقم\s*التسلسل|الرقم\s*التسلسلي|رقم\s*الهيكل|الشاسيه/i.test(
        attribute.label ?? '',
      );
    if (looksSerial) {
      const rawValue = attribute.value ?? '';
      if (rawValue.includes('*')) {
        const tail = normalizeModelCode(rawValue.replace(/\*/g, ''));
        if (tail.length >= 4) {
          maskedSerialTails.add(tail);
        }
      } else {
        const normalized = normalizeModelCode(rawValue);
        if (normalized.length >= 3) {
          serialValues.add(normalized);
        }
      }
    }
  }

  const normalizeSafetyText = (term: string): string =>
    stripArabicMarks(
      normalizeDigits(term.normalize('NFKC')).normalize('NFKC'),
    ).replace(/[\u200b-\u200f]/g, '');

  const sensitivePatterns: readonly RegExp[] = [
    /@/,
    /\b(?:vin|serial|chassis|s\/n|sn)\s*[:#-]?\s*[a-z0-9-]{4,}/i,
    /(?:^|[^a-z0-9])(?:street|st\.|road|rd\.|avenue|ave\.|boulevard|blvd\.|lane|ln\.|building|apartment|flat|postcode|zip)(?![a-z0-9])/i,
    // House number + 1 to 3 words + street suffix, with or without a period.
    /(?:^|[^a-z0-9])\d{1,5}[a-z]?\s+(?:[a-z\u00c0-\u024f'.-]+\s+){1,3}(?:st|street|rd|road|ave|avenue|dr|drive|ln|lane|blvd|boulevard|way|ct|court|pl|place|sq|square|hwy|highway)\.?(?![a-z0-9])/i,
    // Postal box.
    /(?:^|[^a-z0-9])(?:p\.?\s*o\.?\s*box|post\s*office\s*box)(?![a-z0-9])/i,
    /شارع|(?:^|[^\u0600-\u06FF])(?:ال)?حي(?![\u0600-\u06FF])|مدينة|بناية|عمارة|شقة|(?:^|[^\u0600-\u06FF])ص\.\s*ب(?![\u0600-\u06FF])|صندوق\s*بريد|رمز\s*بريدي/,
  ];
  // Phone numbers: three or more digit groups separated by spaces, dots,
  // dashes or brackets, with an optional leading +.
  const phonePattern =
    /(?:^|[^a-z0-9])\+?\d{1,4}(?:[\s().-]+\d{2,5}){2,}(?![a-z0-9])/i;

  // A product model can be printed as capital letters plus spaced digit
  // groups ("HW 12 345 678"), which the phone pattern also matches. Only for
  // the product model, such a value is kept when it cannot be a phone number
  // written next to a label or a name: no "+", no phone label word, every
  // word is a capital code (so no "Tel", "Omar"), a word of letters only has
  // at most 4 letters, at least one word has letters, no word is a short
  // serial or phone label (SN, VIN, NO, PH ...), no digit group starts with 0
  // (local phone numbers do), and the digit groups hold at most 8 digits in
  // total (national phone numbers without a leading 0 have 9 or more, as in
  // "79 123 4567"; real spaced codes such as "HW 12 345 678" have fewer).
  const spacedCodeLabelWords: ReadonlySet<string> = new Set([
    'SN',
    'VIN',
    'SER',
    'NO',
    'NR',
    'NUM',
    'PH',
    'TLF',
    'IMEI',
  ]);
  const looksLikeSpacedModelCode = (text: string): boolean => {
    if (text.includes('+')) {
      return false;
    }
    if (
      /\b(?:tel|tele|phone|telephone|mobile|mob|cell|fax|call|whatsapp|contact)\b/i.test(
        text,
      ) ||
      /هاتف|جوال|موبايل|تلفون|تليفون|واتس|فاكس|اتصال|رقم/.test(text)
    ) {
      return false;
    }
    const words = text.split(/[\s().-]+/).filter((word) => word.length > 0);
    let hasLetterWord = false;
    let groupDigits = 0;
    for (const word of words) {
      if (/^\d+$/.test(word)) {
        if (word.startsWith('0')) {
          return false;
        }
        groupDigits += word.length;
        if (groupDigits >= 9) {
          return false;
        }
        continue;
      }
      if (spacedCodeLabelWords.has(word.toUpperCase())) {
        return false;
      }
      if (!/^[A-Z0-9]+$/.test(word)) {
        return false;
      }
      if (/^[A-Z]+$/.test(word) && word.length > 4) {
        return false;
      }
      hasLetterWord = true;
    }
    return hasLetterWord;
  };

  const containsVin = (term: string): boolean => {
    const compact = normalizeSafetyText(term)
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    return /[A-HJ-NPR-Z0-9]{17}/i.test(compact);
  };

  const containsSerial = (term: string): boolean => {
    const normalized = normalizeModelCode(term);
    if (normalized.length === 0) {
      return false;
    }
    for (const serial of serialValues) {
      if (normalized.includes(serial) || serial.includes(normalized)) {
        return true;
      }
    }
    for (const tail of maskedSerialTails) {
      if (normalized === tail) {
        return true;
      }
      if (term.includes('*') && normalized.endsWith(tail)) {
        return true;
      }
    }
    if (containsVin(term)) {
      return true;
    }
    return false;
  };

  const cleanTerm = (
    raw: string | null | undefined,
    options: { productModel?: boolean } = {},
  ): string | null => {
    if (typeof raw !== 'string') {
      return null;
    }
    const cleaned = raw
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80);
    if (cleaned.length === 0) {
      return null;
    }
    if (containsSerial(cleaned)) {
      return null;
    }
    const safetyText = normalizeSafetyText(cleaned);
    if (sensitivePatterns.some((pattern) => pattern.test(safetyText))) {
      return null;
    }
    if (
      phonePattern.test(safetyText) &&
      !(options.productModel && looksLikeSpacedModelCode(safetyText))
    ) {
      return null;
    }
    return cleaned;
  };

  const brandLabel = /\b(?:manufacturer|brand)(?:'s)?\b/i;

  // Strips the label word from a labelled term ("brand Bosch",
  // "Manufacturer: Bosch") so only the brand itself is sent.
  const stripBrandLabel = (term: string): string | null => {
    const stripped = term
      .replace(/\b(?:manufacturer|brand)(?:'s)?\b\s*[:=\-]?/gi, ' ')
      .replace(/\s+/g, ' ')
      .replace(/^[\s:=,\-]+|[\s:=,\-]+$/g, '')
      .trim();
    return /\p{L}/u.test(stripped) ? stripped : null;
  };

  const hasDigit = (text: string): boolean => /\d/.test(normalizeDigits(text));

  // Rule for one word of a fallback term, split on "-", "_", "." and "/":
  // - a segment with a digit is a model-code part ("WAN2828", "55X85J");
  // - a capital-letter segment of 1 or 2 letters is a code part ("KD",
  //   "GB", "EU");
  // - a capital-letter segment of 3 or 4 letters is kept only in the known
  //   code shape where the next segment starts with a digit ("WAN-2828",
  //   "KDL-40W600B"). Joined before a segment that starts with a letter
  //   ("ALI-WAN2828", "JOHN_WAN2828") or after the code ("WAN2828/OMAR"),
  //   it is treated as a name and dropped;
  // - every other segment (longer, lower or mixed case, other scripts) is
  //   dropped.
  // Kept neighbouring segments keep their original separator; a dropped
  // segment in between splits the word into separate parts.
  // Known limit: a 3-4 letter capital name joined to digits only
  // ("OMAR-2828") has the same shape as "WAN-2828" and is kept.
  const extractCodeSegments = (word: string): string[] => {
    const pieces = word.split(/([\-_./]+)/);
    const segments: { text: string; separatorBefore: string }[] = [];
    let pendingSeparator = '';
    for (let i = 0; i < pieces.length; i += 1) {
      const piece = pieces[i] ?? '';
      if (i % 2 === 1) {
        pendingSeparator = piece;
        continue;
      }
      if (piece.length > 0) {
        segments.push({ text: piece, separatorBefore: pendingSeparator });
      }
      pendingSeparator = '';
    }
    const keep = segments.map((segment, index) => {
      if (hasDigit(segment.text)) {
        return true;
      }
      if (/^[A-Z]{1,2}$/.test(segment.text)) {
        return true;
      }
      if (/^[A-Z]{3,4}$/.test(segment.text)) {
        const next = segments[index + 1];
        return next !== undefined && /^\d/.test(normalizeDigits(next.text));
      }
      return false;
    });
    if (segments.length > 0 && keep.every(Boolean)) {
      return [word];
    }
    const parts: string[] = [];
    let current = '';
    segments.forEach((segment, index) => {
      if (!keep[index]) {
        if (current) {
          parts.push(current);
        }
        current = '';
        return;
      }
      current = current
        ? `${current}${segment.separatorBefore}${segment.text}`
        : segment.text;
    });
    if (current) {
      parts.push(current);
    }
    return parts;
  };

  const extractFallbackProductTerm = (term: string): string | null => {
    // With several words separated by spaces, keep only the words that
    // contain a digit, so a name printed in capitals ("OMAR WAN2828") is
    // never sent. Then keep only the code segments of each kept word (see
    // extractCodeSegments), so a name joined to a model code
    // ("Layla-Ali-WAN2828", "ALI-WAN2828") cannot pass as one product token.
    const words = term.split(/\s+/).filter((word) => word.length > 0);
    const keptWords = words.length > 1 ? words.filter(hasDigit) : words;
    const parts: string[] = [];
    for (const word of keptWords) {
      parts.push(...extractCodeSegments(word));
    }
    return parts.length > 0 ? parts.join(' ') : null;
  };

  const manufacturer = cleanTerm(product.manufacturer);
  const model = cleanTerm(product.model, { productModel: true });
  const itemType = cleanTerm(product.itemType);

  // Labelled brand terms and model-like terms are kept apart, so a brand is
  // used as the manufacturer without its label word.
  const brandTerms: string[] = [];
  const safeSearchTerms: string[] = [];
  const addUnique = (list: string[], value: string) => {
    if (!list.some((existing) => existing.toLowerCase() === value.toLowerCase())) {
      list.push(value);
    }
  };
  for (const raw of product.searchTerms ?? []) {
    if (brandTerms.length + safeSearchTerms.length >= 4) {
      break;
    }
    const cleaned = cleanTerm(raw);
    if (!cleaned) {
      continue;
    }
    if (brandLabel.test(cleaned)) {
      // Explicitly labelled manufacturer/brand terms are kept without the
      // label word.
      const stripped = stripBrandLabel(cleaned);
      const brand = stripped ? cleanTerm(stripped) : null;
      if (brand && brand.split(' ').length <= 6) {
        addUnique(brandTerms, brand);
      }
      continue;
    }
    const extracted = extractFallbackProductTerm(cleaned);
    if (!extracted) {
      continue;
    }
    const term = extracted === cleaned ? cleaned : cleanTerm(extracted);
    if (!term) {
      continue;
    }
    if (term.length > 80 || term.split(' ').length > 6) {
      continue;
    }
    // Fallback search terms must look like product details, never a person's
    // name or free text, so a model-like term must contain a digit (Arabic
    // and Persian digits count).
    if (!hasDigit(term)) {
      continue;
    }
    addUnique(safeSearchTerms, term);
  }

  const chosenManufacturer = manufacturer ?? brandTerms[0] ?? null;
  // Digits are normalised first, so a code written with Arabic or Persian
  // digits ("٢٨٢٨WAN") is chosen and sent as "2828WAN".
  const fallbackModel = safeSearchTerms
    .map((term) => normalizeDigits(term))
    .find((term) => /[a-zA-Z]/.test(term) && /\d/.test(term));
  const chosenModel = model ?? fallbackModel ?? product.engineCode ?? null;
  const chosenKind = itemType;

  const baseParts: string[] = [];
  const seenParts = new Set<string>();
  const addPart = (value: string | null | undefined, productModel = false) => {
    const cleaned = cleanTerm(value, { productModel });
    if (!cleaned) {
      return;
    }
    const key = cleaned.toLowerCase();
    if (!seenParts.has(key)) {
      seenParts.add(key);
      baseParts.push(cleaned);
    }
  };
  addPart(chosenManufacturer);
  addPart(chosenModel, true);
  addPart(chosenKind);
  if (baseParts.length === 0) {
    for (const term of [...brandTerms, ...safeSearchTerms]) {
      addPart(term);
      if (baseParts.length >= 2) {
        break;
      }
    }
  }
  if (baseParts.length === 0) {
    return [];
  }

  const base = baseParts.join(' ').slice(0, 180).trim();
  const suffixes = [
    'service manual',
    'installation manual',
    'parts catalogue service bulletin',
  ];
  const queries: string[] = [];
  const seenQueries = new Set<string>();
  for (const suffix of suffixes) {
    const query = `${base} ${suffix}`
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MANUAL_SEARCH_MAX_QUERY_CHARS);
    const key = query.toLowerCase();
    if (query.length > 0 && !seenQueries.has(key)) {
      seenQueries.add(key);
      queries.push(query);
    }
    if (queries.length >= MANUAL_SEARCH_MAX_QUERIES) {
      break;
    }
  }
  return queries;
}

export function formatManualSearchQuery(queries: readonly string[]): string {
  return queries.join(' | ').slice(0, 2000);
}

export function buildManualSearchProductKey(
  product: Pick<ConfirmedProduct, 'manufacturer' | 'model' | 'itemType'>,
  queries: readonly string[],
): string {
  const direct = [
    product.manufacturer ?? '',
    product.model ?? '',
    product.itemType ?? '',
  ]
    .map((part) => normalizeMatchText(part))
    .join('|');
  if (direct.replace(/\|/g, '').length > 0) {
    return direct;
  }
  return queries
    .map((query) => normalizeMatchText(query))
    .join('|')
    .slice(0, 500);
}

export function parseHttpUrl(raw: string): URL | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }
    if (url.username || url.password) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

export function isGoogleRedirectUrl(
  raw: string,
  parsed: URL | null = parseHttpUrl(raw),
): boolean {
  if (!parsed) {
    return false;
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  const path = parsed.pathname.toLowerCase();
  const isGoogleHost =
    /(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(host) ||
    host === 'google.com' ||
    host.endsWith('.google.com');
  if (!isGoogleHost) {
    return false;
  }
  return (
    path === '/url' ||
    path.startsWith('/url/') ||
    path.startsWith('/grounding-api-redirect') ||
    parsed.searchParams.has('q') ||
    parsed.searchParams.has('url')
  );
}

export function looksLikePdfUrl(
  raw: string,
  parsed: URL | null = parseHttpUrl(raw),
): boolean {
  if (!parsed) {
    return false;
  }
  const path = parsed.pathname.toLowerCase();
  if (path.endsWith('.pdf')) {
    return true;
  }
  if (isGoogleRedirectUrl(raw, parsed)) {
    for (const key of ['url', 'q', 'u']) {
      const target = parsed.searchParams.get(key);
      if (target) {
        const decoded = parseHttpUrl(target);
        if (decoded && decoded.pathname.toLowerCase().endsWith('.pdf')) {
          return true;
        }
      }
    }
  }
  return false;
}

export function matchesManufacturerDomain(
  host: string,
  entries: readonly ManufacturerDomainEntry[],
): boolean {
  return entries.some((entry) => isHostUnderDomain(host, entry.domain));
}

export function classifyManualLink(
  url: string,
  domains: readonly ManufacturerDomainEntry[],
): Omit<ManualSearchLinkView, 'index' | 'url' | 'title' | 'start' | 'end'> {
  const parsed = parseHttpUrl(url);
  if (!parsed) {
    return {
      host: null,
      note: 'not_confirmed_official',
      isOfficial: false,
      isPdf: false,
      isGoogleRedirect: false,
      isSafeHttp: false,
    };
  }
  const host = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  const redirect = isGoogleRedirectUrl(url, parsed);
  const isPdf = looksLikePdfUrl(url, parsed);
  if (redirect) {
    return {
      host,
      note: 'source_known_after_opening',
      isOfficial: false,
      isPdf,
      isGoogleRedirect: true,
      isSafeHttp: true,
    };
  }
  const official = matchesManufacturerDomain(host, domains);
  return {
    host,
    note: official ? 'official_site' : 'not_confirmed_official',
    isOfficial: official,
    isPdf,
    isGoogleRedirect: false,
    isSafeHttp: true,
  };
}

export function sanitizeStoredAnswer(raw: unknown): ManualSearchAnswer {
  const record =
    typeof raw === 'object' && raw !== null
      ? (raw as Record<string, unknown>)
      : {};
  const text = typeof record.text === 'string' ? record.text : '';
  const citations: SearchCitation[] = [];
  if (Array.isArray(record.citations)) {
    for (const item of record.citations) {
      if (typeof item !== 'object' || item === null) {
        continue;
      }
      const citation = item as Record<string, unknown>;
      if (typeof citation.url !== 'string') {
        continue;
      }
      citations.push({
        url: citation.url,
        title: typeof citation.title === 'string' ? citation.title : '',
        start:
          typeof citation.start === 'number' && Number.isFinite(citation.start)
            ? citation.start
            : 0,
        end:
          typeof citation.end === 'number' && Number.isFinite(citation.end)
            ? citation.end
            : 0,
      });
    }
  }
  const suggestionsHtml: string[] = [];
  if (Array.isArray(record.suggestionsHtml)) {
    for (const item of record.suggestionsHtml) {
      if (typeof item === 'string') {
        suggestionsHtml.push(item);
      }
    }
  }
  const queries: string[] = [];
  if (Array.isArray(record.queries)) {
    for (const item of record.queries) {
      if (typeof item === 'string') {
        queries.push(item);
      }
    }
  }
  return { text, citations, suggestionsHtml, queries };
}

export function annotateManualSearchAnswer(
  answer: ManualSearchAnswer,
  domains: readonly ManufacturerDomainEntry[],
): {
  links: ManualSearchLinkView[];
  hasOfficialLink: boolean;
  hasRedirectLink: boolean;
  nothingOfficial: boolean;
} {
  const links: ManualSearchLinkView[] = answer.citations.map((citation, index) => {
    const classified = classifyManualLink(citation.url, domains);
    return {
      index,
      url: citation.url,
      title: citation.title,
      start: citation.start,
      end: citation.end,
      ...classified,
    };
  });
  const hasOfficialLink = links.some((link) => link.isOfficial);
  const hasRedirectLink = links.some(
    (link) => link.isGoogleRedirect && link.isSafeHttp,
  );
  return {
    links,
    hasOfficialLink,
    hasRedirectLink,
    nothingOfficial:
      links.length === 0 || (!hasOfficialLink && !hasRedirectLink),
  };
}
