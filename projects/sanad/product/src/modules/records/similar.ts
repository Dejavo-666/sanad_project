import 'server-only';
import { and, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { normalizeSearch } from '@/db/text';
import {
  projectRecords,
  projects,
  projectUploads,
  uploads,
  userProfiles,
  type LocaleCode,
} from '@/db/schema';
import { aiStatus, createAi, getAi, type Ai } from '@/server/ai';
import { logEvent } from '@/server/log';
import { getUserRateLimitKey, rateLimit } from '@/server/rate-limit';
import { getUploadThumbUrl, getUploadUrl } from '@/modules/uploads/types';
import { verifiedCommunitySimilarProvider } from '@/modules/community/similar-provider';
import { formatUserHistoryPrompt, formatVerifiedCommunityPrompt } from './prompts';
import {
  RECORDS_SEARCH_PURPOSE,
  type PhotoRole,
  type RecordOutcome,
  type RecordSummary,
  type SimilarMatch,
  type SimilarPhoto,
  type SimilarProductInput,
  type SimilarProvider,
  type SimilarProviderResult,
  type SimilarQuery,
  type SimilarSearchResult,
  type SummaryPart,
  type SummaryTool,
} from './types';

export const SIMILARITY_WEIGHTS = {
  meaning: 0.55,
  words: 0.25,
  product: 0.2,
} as const;

export const SIMILAR_THRESHOLD = 0.55;
export const SIMILAR_MAX_RESULTS = 3;

// Task 26: verified community solutions are searched as their own source kind.
export const similarProviders: SimilarProvider[] = [verifiedCommunitySimilarProvider];

export type SimilarServiceOptions = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: { available: boolean; reason?: string; testMode?: boolean };
  excludeProjectId?: string | null;
  limit?: number;
  skipEmbedding?: boolean;
};

// Over this limit records are still compared, by words and product only.
export const SIMILAR_RATE_LIMIT = 120;
const SIMILAR_RATE_WINDOW_SECONDS = 60 * 60;

export function getRecordsSimilarRateLimitKey(userId: string): string {
  return getUserRateLimitKey('records-similar', userId);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'been',
  'being',
  'by',
  'can',
  'could',
  'did',
  'do',
  'does',
  'for',
  'from',
  'had',
  'has',
  'have',
  'how',
  'i',
  'in',
  'into',
  'is',
  'it',
  'its',
  'my',
  'of',
  'on',
  'or',
  'our',
  'please',
  'should',
  'so',
  'some',
  'that',
  'the',
  'their',
  'them',
  'then',
  'there',
  'these',
  'they',
  'this',
  'those',
  'to',
  'too',
  'was',
  'we',
  'were',
  'what',
  'when',
  'where',
  'which',
  'who',
  'why',
  'will',
  'with',
  'would',
  'your',
  'problem',
  'problems',
  'issue',
  'issues',
  'trouble',
  'fault',
  'faults',
  'fix',
  'fixing',
  'repair',
  'repairing',
  'solution',
  'help',
  'need',
  'want',
  'work',
  'working',
  'not',
  'no',
  'won',
  'wont',
  'cannot',
  'cant',
  'doesnt',
  'dont',
  'whats',
  'ما',
  'ماذا',
  'كيف',
  'اين',
  'متي',
  'هل',
  'لماذا',
  'من',
  'في',
  'علي',
  'الي',
  'عن',
  'هو',
  'هي',
  'هذا',
  'هذه',
  'ذلك',
  'تلك',
  'مع',
  'او',
  'ان',
  'التي',
  'الذي',
  'كم',
  'عندي',
  'لدي',
  'مشكله',
  'مشكلة',
  'مشاكل',
  'عطل',
  'اصلاح',
  'تصليح',
  'حل',
  'اريد',
  'ابغي',
  'احتاج',
  'لا',
  'لم',
  'لن',
  'هناك',
  'ثم',
  'also',
  'just',
  'very',
  'really',
  'still',
  'again',
  'after',
  'before',
  'during',
  'near',
  'around',
]);

const CONCEPT_PATTERNS: ReadonlyArray<{
  concept: string;
  patterns: readonly RegExp[];
}> = [
  {
    concept: 'washing_machine',
    patterns: [/washing\s*machine/, /washer/, /laundry\s*machine/, /غساله/, /غسال/, /نشافه/],
  },
  {
    concept: 'dishwasher',
    patterns: [/dish\s*washing/, /dishwasher/, /غساله\s*صحون/, /جلايه/],
  },
  {
    concept: 'drain',
    patterns: [
      /drain/,
      /empty/,
      /pump\s*out/,
      /evacuat/,
      /puddle/,
      /standing\s*water/,
      /water\s*(?:is\s*)?(?:stuck|trapped)/,
      /(?:water\s*)?stays?\s*(?:in|inside)/,
      /leav(?:e|es|ing)\s*water/,
      /water\s*remains/,
      /not\s*(?:go|going)\s*down/,
      /تصريف/,
      /تصرف/,
      /صرف/,
      /تفريغ/,
      /تفرغ/,
      /افراغ/,
      /طرد/,
      /ينزل\s*الماء/,
      /نزول\s*الماء/,
      /تنزل\s*الماء/,
      /يتجمع\s*الماء/,
      /يترك\s*الماء/,
      /ماء\s*(?:محبوس|عالق|راكد)/,
      /تسحب\s*الماء/,
      /تشفط/,
    ],
  },
  {
    concept: 'water',
    patterns: [/water/, /ماء/, /مياه/, /مويه/],
  },
  {
    concept: 'leak',
    patterns: [/leak/, /drip/, /seep/, /تسريب/, /تسرب/, /تنقيط/, /تقطير/, /يقطر/, /تقطر/, /رشح/],
  },
  {
    concept: 'tap',
    patterns: [/\btap\b/, /faucet/, /spigot/, /mixer/, /حنفيه/, /صنبور/, /خلاط/, /محبس/],
  },
  {
    concept: 'filter',
    patterns: [/filter/, /strainer/, /mesh/, /فلتر/, /مصفاه/, /مرشح/, /شبكه/],
  },
  {
    concept: 'pipe',
    patterns: [/pipe/, /piping/, /tube/, /hose/, /plumb/, /انبوب/, /ماسوره/, /مواسير/, /خرطوم/, /سباكه/],
  },
  {
    concept: 'toilet',
    patterns: [/toilet/, /\bwc\b/, /flush/, /مرحاض/, /حمام/, /سيفون/],
  },
  {
    concept: 'sink',
    patterns: [/sink/, /basin/, /حوض/, /مغسله/],
  },
  {
    concept: 'car',
    patterns: [/\bcar\b/, /vehicle/, /automobile/, /سياره/, /مركبه/],
  },
  {
    concept: 'brake',
    patterns: [/brake/, /pads/, /فرامل/, /مكابح/, /فحمات/],
  },
  {
    concept: 'battery',
    patterns: [/battery/, /batteries/, /بطاريه/, /بطاريات/],
  },
  {
    concept: 'electrical',
    patterns: [
      /electric/,
      /wire/,
      /wiring/,
      /socket/,
      /plug/,
      /breaker/,
      /voltage/,
      /current/,
      /كهرباء/,
      /كهربائي/,
      /سلك/,
      /اسلاك/,
      /مقبس/,
      /قابس/,
      /قاطع/,
      /جهد/,
      /تيار/,
    ],
  },
  {
    concept: 'air_conditioner',
    patterns: [/air\s*condition/, /aircon/, /\bhvac\b/, /\bac\b/, /cooling/, /مكيف/, /تكييف/],
  },
  {
    concept: 'fridge',
    patterns: [/fridge/, /refrigerator/, /freezer/, /ثلاجه/, /براد/, /فريزر/],
  },
  {
    concept: 'water_heater',
    patterns: [/water\s*heater/, /boiler/, /geyser/, /سخان/, /بويلر/],
  },
  {
    concept: 'pump',
    patterns: [/\bpump\b/, /مضخه/, /طلمبه/],
  },
  {
    concept: 'malfunction',
    patterns: [
      /not\s*work/,
      /doesn'?t\s*work/,
      /stopped\s*working/,
      /broken/,
      /\bdead\b/,
      /fails?/,
      /failure/,
      /لا\s*(?:يعمل|تعمل|يشتغل|تشتغل)/,
      /معطل/,
      /عطل/,
    ],
  },
  {
    concept: 'spin',
    patterns: [/spin/, /rotate/, /agitat/, /دوران/, /يدور/, /عصر/, /نشف/, /تجفيف/],
  },
  {
    concept: 'heat',
    patterns: [/heat/, /hot/, /warm/, /cold/, /freez/, /حراره/, /ساخن/, /بارد/, /تجميد/, /تبريد/],
  },
  {
    concept: 'noise',
    patterns: [/noise/, /noisy/, /rattle/, /vibrat/, /squeal/, /squeak/, /sound/, /صوت/, /ضجيج/, /اهتزاز/, /صرير/, /خشخشه/],
  },
  {
    concept: 'smell',
    patterns: [/smell/, /odour/, /odor/, /stink/, /رائحه/, /ريحه/, /نتن/],
  },
  {
    concept: 'smoke',
    patterns: [/smoke/, /burning/, /\bburn/, /دخان/, /حرق/, /احتراق/, /يحترق/],
  },
  {
    concept: 'blocked',
    patterns: [/block/, /clog/, /stuck/, /jam/, /obstruct/, /مسدود/, /انسداد/, /عالق/, /محشور/],
  },
  {
    concept: 'clean',
    patterns: [/\bclean/, /\brinse/, /\bwash\b/, /تنظيف/, /غسل/, /شطف/, /نظافه/],
  },
  {
    concept: 'replace',
    patterns: [/replace/, /replacement/, /swap/, /\bfit\b/, /install/, /استبدال/, /تبديل/, /تغيير/, /تثبيت/, /تركيب/],
  },
  {
    concept: 'check',
    patterns: [/\btest/, /\bcheck/, /\binspect/, /\bverify/, /اختبار/, /فحص/, /تحقق/],
  },
  {
    concept: 'door',
    patterns: [/door/, /باب/],
  },
  {
    concept: 'seal',
    patterns: [/seal/, /gasket/, /rubber/, /سيل/, /حشوه/, /مطاط/],
  },
  {
    concept: 'belt',
    patterns: [/belt/, /سير/, /حزام/],
  },
  {
    concept: 'oil',
    patterns: [/\boil\b/, /زيت/],
  },
  {
    concept: 'coolant',
    patterns: [/coolant/, /antifreeze/, /ردياتير/, /رادياتير/],
  },
  {
    concept: 'tire',
    patterns: [/tyre/, /tire/, /wheel/, /اطار/, /كفر/, /عجل/],
  },
  {
    concept: 'light',
    patterns: [/light/, /lamp/, /bulb/, /مصباح/, /لمبه/, /ضوء/],
  },
  {
    concept: 'fan',
    patterns: [/\bfan\b/, /blade/, /مروحه/, /شفره/],
  },
  {
    concept: 'plant',
    patterns: [/plant/, /seedling/, /garden/, /نبات/, /شتله/, /حديقه/, /زرع/],
  },
  {
    concept: 'wood',
    patterns: [/\bwood/, /timber/, /خشب/],
  },
  {
    concept: 'irrigation',
    patterns: [/irrigation/, /sprinkler/, /\bري\b/, /تنقيط/, /شبكه\s*ري/],
  },
];

const PRODUCT_OBJECT_CONCEPTS = new Set([
  'washing_machine',
  'dishwasher',
  'tap',
  'filter',
  'pipe',
  'toilet',
  'sink',
  'car',
  'battery',
  'air_conditioner',
  'fridge',
  'water_heater',
  'door',
  'seal',
  'belt',
  'tire',
  'light',
  'fan',
  'plant',
  'wood',
  'irrigation',
  'water',
  'clean',
  'replace',
  'check',
]);

const ARABIC_ALEF_PREFIX = /^ال(?=[\u0621-\u064A]{2,})/;

function stemEnglishToken(token: string): string {
  if (!/^[a-z]+$/.test(token) || token.length <= 4) {
    return token;
  }
  if (token.endsWith('ies') && token.length > 5) {
    return `${token.slice(0, -3)}y`;
  }
  if (token.endsWith('ing') && token.length > 5) {
    const base = token.slice(0, -3);
    if (base.length >= 3 && base.at(-1) === base.at(-2)) {
      return base.slice(0, -1);
    }
    return base;
  }
  if (token.endsWith('ed') && token.length > 4) {
    const base = token.slice(0, -2);
    if (base.length >= 3 && base.at(-1) === base.at(-2)) {
      return base.slice(0, -1);
    }
    return base;
  }
  if (token.endsWith('es') && token.length > 4) {
    return token.slice(0, -2);
  }
  if (token.endsWith('s') && !token.endsWith('ss') && token.length > 3) {
    return token.slice(0, -1);
  }
  return token;
}

export function extractConcepts(text: string): string[] {
  const normalized = normalizeSearch(text);
  const concepts = new Set<string>();
  for (const { concept, patterns } of CONCEPT_PATTERNS) {
    if (patterns.some((pattern) => pattern.test(normalized))) {
      concepts.add(concept);
    }
  }
  return Array.from(concepts);
}

export function tokenizeMeaningWords(text: string): string[] {
  const normalized = normalizeSearch(text);
  const rawTokens = normalized.match(/[\p{L}\p{N}]+/gu) ?? [];
  const out = new Set<string>();
  for (const raw of rawTokens) {
    let token = raw;
    if (/[\u0600-\u06FF]/.test(token)) {
      token = token.replace(ARABIC_ALEF_PREFIX, '');
    } else {
      token = stemEnglishToken(token);
    }
    if (token.length < 2 || STOP_WORDS.has(token) || STOP_WORDS.has(raw)) {
      continue;
    }
    out.add(token);
  }
  return Array.from(out);
}

export function jaccardSimilarity(
  left: readonly string[],
  right: readonly string[],
): number {
  if (left.length === 0 || right.length === 0) {
    return 0;
  }
  const leftSet = new Set(left);
  const rightSet = new Set(right);
  let intersection = 0;
  for (const item of leftSet) {
    if (rightSet.has(item)) {
      intersection += 1;
    }
  }
  if (intersection === 0) {
    return 0;
  }
  const union = leftSet.size + rightSet.size - intersection;
  return union > 0 ? intersection / union : 0;
}

const GENERIC_FAULT_CONCEPTS = new Set(['malfunction']);

function semanticTextScore(
  queryText: string,
  recordText: string,
  queryWordsText: string = queryText,
  recordWordsText: string = recordText,
): {
  meaning: number;
  words: number;
} {
  const queryConcepts = extractConcepts(queryText);
  const recordConcepts = extractConcepts(recordText);
  let conceptScore = 0;
  if (queryConcepts.length > 0) {
    const recordSet = new Set(recordConcepts);
    const shared = queryConcepts.filter((concept) => recordSet.has(concept));
    const coverage = shared.length / queryConcepts.length;
    const hasFaultMatch = shared.some(
      (concept) =>
        !PRODUCT_OBJECT_CONCEPTS.has(concept) &&
        !GENERIC_FAULT_CONCEPTS.has(concept),
    );
    conceptScore = hasFaultMatch
      ? Math.min(1, coverage + 0.35)
      : coverage * 0.35;
  }
  const queryWords = tokenizeMeaningWords(queryWordsText);
  const recordWords = tokenizeMeaningWords(recordWordsText);
  const wordScore = jaccardSimilarity(queryWords, recordWords);
  return {
    meaning: Math.max(conceptScore, wordScore),
    words: wordScore,
  };
}

function summaryToSearchText(summary: RecordSummary): string {
  const parts: string[] = [
    summary.title,
    summary.goal ?? '',
    summary.category ?? '',
    summary.itemType ?? '',
    summary.manufacturer ?? '',
    summary.model ?? '',
    summary.engineCode ?? '',
    ...summary.components,
    ...summary.symptoms,
    ...summary.sentences,
    summary.cause ?? '',
    summary.solution ?? '',
    ...summary.problems,
    ...summary.parts.flatMap((part) => [
      part.name,
      part.spec ?? '',
      part.compatibility ?? '',
      part.note ?? '',
    ]),
    ...summary.tools.flatMap((tool) => [
      tool.name,
      tool.purpose ?? '',
      tool.size ?? '',
    ]),
    ...summary.stepsDone.flatMap((step) => [
      step.title,
      step.note ?? '',
    ]),
    summary.notes ?? '',
  ];
  return parts.filter((part) => typeof part === 'string' && part.trim().length > 0).join('\n');
}

function summaryToFaultText(summary: RecordSummary): string {
  const parts: string[] = [
    summary.title,
    summary.goal ?? '',
    ...summary.components,
    ...summary.symptoms,
    ...summary.sentences,
    summary.cause ?? '',
    summary.solution ?? '',
    ...summary.problems,
    ...summary.parts.flatMap((part) => [
      part.name,
      part.spec ?? '',
      part.compatibility ?? '',
      part.note ?? '',
    ]),
    ...summary.tools.flatMap((tool) => [
      tool.name,
      tool.purpose ?? '',
      tool.size ?? '',
    ]),
    ...summary.stepsDone.flatMap((step) => [
      step.title,
      step.note ?? '',
    ]),
    summary.notes ?? '',
  ];
  return parts.filter((part) => typeof part === 'string' && part.trim().length > 0).join('\n');
}

export function buildRecordEmbeddingText(summary: RecordSummary): string {
  const searchText = summaryToSearchText(summary);
  const concepts = extractConcepts(searchText);
  return [
    searchText,
    concepts.map((concept) => `concept${concept.replace(/_/g, '')}`).join(' '),
  ]
    .filter((part) => part.trim().length > 0)
    .join('\n');
}

function queryToText(query: SimilarQuery): string {
  const product = query.product ?? {};
  return [
    query.text,
    product.itemType ?? '',
    product.type ?? '',
    product.manufacturer ?? '',
    product.model ?? '',
    product.engineCode ?? '',
    query.categorySlug ?? '',
  ]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .join('\n');
}

function normalizeCode(value: string | null | undefined): string {
  if (typeof value !== 'string') {
    return '';
  }
  return normalizeSearch(value).replace(/[^\p{L}\p{N}]/gu, '');
}

function normalizeWordPhrase(value: string | null | undefined): string {
  if (typeof value !== 'string') {
    return '';
  }
  return normalizeSearch(value)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function sameType(
  queryProduct: SimilarProductInput | null | undefined,
  summary: RecordSummary,
  queryCategory: string | null | undefined,
): boolean {
  if (!queryProduct) {
    return false;
  }
  const queryType = normalizeWordPhrase(
    queryProduct.itemType ?? queryProduct.type ?? null,
  );
  const recordType = normalizeWordPhrase(summary.itemType);
  if (queryType && recordType) {
    return (
      queryType === recordType ||
      queryType.includes(recordType) ||
      recordType.includes(queryType)
    );
  }
  const queryCategoryNorm = normalizeWordPhrase(queryCategory ?? null);
  const recordCategoryNorm = normalizeWordPhrase(summary.categorySlug);
  return Boolean(
    queryCategoryNorm &&
      recordCategoryNorm &&
      queryCategoryNorm === recordCategoryNorm,
  );
}

export function productMatchScore(
  product: SimilarProductInput | null | undefined,
  summary: RecordSummary,
  queryCategory?: string | null,
): number {
  if (!product) {
    return 0;
  }
  const queryModel = normalizeCode(product.model);
  const recordModel = normalizeCode(summary.model);
  if (queryModel && recordModel && queryModel === recordModel) {
    return 1;
  }
  const queryManufacturer = normalizeWordPhrase(product.manufacturer);
  const recordManufacturer = normalizeWordPhrase(summary.manufacturer);
  if (
    queryManufacturer &&
    recordManufacturer &&
    queryManufacturer === recordManufacturer &&
    sameType(product, summary, queryCategory)
  ) {
    return 0.5;
  }
  return 0;
}

function clampScore(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(1, value));
}

function asNumberArray(value: unknown): number[] | null {
  if (Array.isArray(value)) {
    if (value.every((item) => typeof item === 'number' && Number.isFinite(item))) {
      return value as number[];
    }
    return null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) {
      return null;
    }
    try {
      const parsed: unknown = JSON.parse(trimmed);
      return asNumberArray(parsed);
    } catch {
      return null;
    }
  }
  return null;
}

function cosineScore(left: number[] | null, right: number[] | null): number {
  if (!left || !right || left.length === 0 || left.length !== right.length) {
    return 0;
  }
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let index = 0; index < left.length; index += 1) {
    const a = left[index] ?? 0;
    const b = right[index] ?? 0;
    dot += a * b;
    leftNorm += a * a;
    rightNorm += b * b;
  }
  if (leftNorm === 0 || rightNorm === 0) {
    return 0;
  }
  return clampScore(dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm)));
}

function asRecordSummary(value: unknown): RecordSummary | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }
  const record = value as Partial<RecordSummary>;
  if (typeof record.title !== 'string') {
    return null;
  }
  const strings = (input: unknown): string[] =>
    Array.isArray(input)
      ? input.filter((item): item is string => typeof item === 'string')
      : [];
  const parts = Array.isArray(record.parts) ? record.parts : [];
  const tools = Array.isArray(record.tools) ? record.tools : [];
  const outcome =
    typeof record.outcome === 'string' && record.outcome.trim().length > 0
      ? record.outcome
      : 'not_solved';
  const createdAt = record.createdAt ?? record.dates?.createdAt ?? null;
  const updatedAt = record.updatedAt ?? record.dates?.updatedAt ?? null;
  const completedAt = record.completedAt ?? record.dates?.completedAt ?? null;
  const finalCheckRaw: Record<string, unknown> = isRecord(record.finalCheck)
    ? (record.finalCheck as Record<string, unknown>)
    : {};
  const professionalRaw: Record<string, unknown> = isRecord(
    record.professionalInspection,
  )
    ? (record.professionalInspection as Record<string, unknown>)
    : {};
  const sourcesRaw: Record<string, unknown> = isRecord(record.sources)
    ? (record.sources as Record<string, unknown>)
    : {};
  return {
    version: 1,
    title: record.title,
    goal: typeof record.goal === 'string' ? record.goal : null,
    kind: (record.kind ?? 'repair') as RecordSummary['kind'],
    category:
      typeof record.category === 'string' ? record.category : null,
    categorySlug:
      typeof record.categorySlug === 'string'
        ? record.categorySlug
        : typeof record.category === 'string'
          ? record.category
          : null,
    itemType:
      typeof record.itemType === 'string' ? record.itemType : null,
    manufacturer:
      typeof record.manufacturer === 'string' ? record.manufacturer : null,
    model: typeof record.model === 'string' ? record.model : null,
    engineCode:
      typeof record.engineCode === 'string' ? record.engineCode : null,
    components: strings(record.components),
    symptoms: strings(record.symptoms),
    sentences: strings(record.sentences),
    cause: typeof record.cause === 'string' ? record.cause : null,
    solution: typeof record.solution === 'string' ? record.solution : null,
    problems: strings(record.problems),
    partsUsed: strings(record.partsUsed),
    toolsUsed: strings(record.toolsUsed),
    parts,
    tools,
    stepsDone: Array.isArray(record.stepsDone) ? record.stepsDone : [],
    outcome: outcome as RecordSummary['outcome'],
    rating: typeof record.rating === 'number' ? record.rating : null,
    notes: typeof record.notes === 'string' ? record.notes : null,
    dates: {
      createdAt,
      updatedAt,
      completedAt,
    },
    createdAt,
    updatedAt,
    completedAt,
    finalCheck: {
      checklist: Array.isArray(finalCheckRaw.checklist)
        ? (finalCheckRaw.checklist as RecordSummary['finalCheck']['checklist'])
        : [],
      tests: Array.isArray(finalCheckRaw.tests)
        ? (finalCheckRaw.tests as RecordSummary['finalCheck']['tests'])
        : [],
      wrongSigns: strings(finalCheckRaw.wrongSigns),
      wrongSignsChecked:
        typeof finalCheckRaw.wrongSignsChecked === 'boolean'
          ? finalCheckRaw.wrongSignsChecked
          : null,
      maintenance: strings(finalCheckRaw.maintenance),
      failedTests: strings(finalCheckRaw.failedTests),
      allAnswered: finalCheckRaw.allAnswered === true,
    },
    professionalInspection: {
      text:
        typeof professionalRaw.text === 'string'
          ? professionalRaw.text
          : null,
      status:
        professionalRaw.status === 'done' ? 'done' : 'not_yet',
      doneBy:
        typeof professionalRaw.doneBy === 'string'
          ? professionalRaw.doneBy
          : null,
      date:
        typeof professionalRaw.date === 'string' ? professionalRaw.date : null,
    },
    maintenanceReminders: Array.isArray(record.maintenanceReminders)
      ? record.maintenanceReminders
      : [],
    photoRoles: isRecord(record.photoRoles)
      ? (record.photoRoles as RecordSummary['photoRoles'])
      : {},
    photos: {
      before: strings(record.photos?.before),
      during: strings(record.photos?.during),
      after: strings(record.photos?.after),
    },
    sources: {
      yourRecords: strings(sourcesRaw.yourRecords),
      verifiedCommunity: strings(sourcesRaw.verifiedCommunity),
      generalKnowledge: strings(sourcesRaw.generalKnowledge),
      manufacturerDocuments: Array.isArray(sourcesRaw.manufacturerDocuments)
        ? (sourcesRaw.manufacturerDocuments as RecordSummary['sources']['manufacturerDocuments'])
        : [],
    },
    ...(record.edited === true ? { edited: true } : {}),
    ...(Array.isArray(record.editedFields)
      ? { editedFields: strings(record.editedFields) }
      : {}),
    ...(record.hidden === true ? { hidden: true } : {}),
  };
}

function normalizePhotoRole(value: unknown): PhotoRole | null {
  return value === 'before' || value === 'during' || value === 'after'
    ? value
    : null;
}

function resolveAiClient(
  opts: SimilarServiceOptions,
  db: Db,
): Ai | null {
  if (opts.ai) {
    return opts.ai;
  }
  const status = opts.aiStatusOverride ?? aiStatus();
  if (!status.available) {
    return null;
  }
  return opts.db ? createAi({ db }) : getAi();
}

function normalizeSimilarOptions(
  value: SimilarServiceOptions | Db | undefined,
): SimilarServiceOptions {
  if (
    typeof value === 'object' &&
    value !== null &&
    'select' in value &&
    typeof (value as { select?: unknown }).select === 'function'
  ) {
    return { db: value as Db };
  }
  return (value as SimilarServiceOptions | undefined) ?? {};
}

function defaultFault(summary: RecordSummary): string {
  const fromProblems = summary.problems.find((item) => item.trim().length > 0);
  if (fromProblems) {
    return fromProblems;
  }
  const fromSymptoms = summary.symptoms.find((item) => item.trim().length > 0);
  if (fromSymptoms) {
    return fromSymptoms;
  }
  if (summary.goal && summary.goal.trim().length > 0) {
    return summary.goal.trim().slice(0, 300);
  }
  return summary.title;
}

async function loadPhotosForProjects(
  db: Db,
  userId: string,
  projectIds: readonly string[],
): Promise<Map<string, SimilarPhoto[]>> {
  const photosByProject = new Map<string, SimilarPhoto[]>();
  if (projectIds.length === 0) {
    return photosByProject;
  }
  const rows = await db
    .select({
      projectId: projectUploads.projectId,
      role: projectUploads.role,
      upload: uploads,
    })
    .from(projectUploads)
    .innerJoin(uploads, eq(projectUploads.uploadId, uploads.id))
    .where(eq(uploads.userId, userId));
  const wanted = new Set(projectIds);
  for (const row of rows) {
    if (!wanted.has(row.projectId) || row.upload.kind !== 'image') {
      continue;
    }
    const hasThumb =
      row.upload.thumbKey !== null && row.upload.thumbKey.length > 0;
    const photo: SimilarPhoto = {
      id: row.upload.id,
      name: row.upload.originalName,
      url: getUploadUrl(row.upload.id),
      thumbUrl: hasThumb ? getUploadThumbUrl(row.upload.id) : null,
      role: normalizePhotoRole(row.role),
    };
    const list = photosByProject.get(row.projectId) ?? [];
    list.push(photo);
    photosByProject.set(row.projectId, list);
  }
  return photosByProject;
}

function buildOwnMatch(input: {
  recordId: string;
  projectId: string;
  summary: RecordSummary;
  score: number;
  meaningScore: number;
  wordsScore: number;
  productScore: number;
  youRepairedBefore: boolean;
  photos: SimilarPhoto[];
}): SimilarMatch {
  const summary = input.summary;
  const outcome = summary.outcome;
  const didNotWork =
    outcome === 'not_solved' || outcome === 'handed_to_professional';
  const youRepairedBefore = !didNotWork && input.youRepairedBefore;
  const fault = defaultFault(summary);
  const date =
    summary.completedAt ??
    summary.dates?.completedAt ??
    summary.updatedAt ??
    summary.dates?.updatedAt ??
    summary.createdAt ??
    summary.dates?.createdAt ??
    new Date(0).toISOString();
  return {
    source: 'own',
    id: input.recordId,
    recordId: input.recordId,
    projectId: input.projectId,
    title: summary.title,
    fault,
    cause: summary.cause,
    solution: summary.solution,
    symptoms: Array.isArray(summary.symptoms) ? summary.symptoms : [],
    parts: Array.isArray(summary.parts) ? summary.parts : [],
    tools: Array.isArray(summary.tools) ? summary.tools : [],
    problems: Array.isArray(summary.problems) ? summary.problems : [],
    outcome,
    rating: typeof summary.rating === 'number' ? summary.rating : null,
    date,
    completedAt: summary.completedAt ?? summary.dates?.completedAt ?? null,
    score: clampScore(input.score),
    meaningScore: clampScore(input.meaningScore),
    wordsScore: clampScore(input.wordsScore),
    productScore: clampScore(input.productScore),
    manufacturer: summary.manufacturer ?? null,
    model: summary.model ?? null,
    itemType: summary.itemType ?? null,
    categorySlug: summary.categorySlug ?? null,
    youRepairedBefore,
    didNotWork,
    label: didNotWork
      ? 'did_not_help_last_time'
      : youRepairedBefore
        ? 'you_repaired_before'
        : null,
    photos: input.photos,
    sentences: Array.isArray(summary.sentences) ? summary.sentences : [],
    summary,
  };
}

function normalizeProviderMatches(
  raw: readonly SimilarProviderResult[],
  providerKey: string,
  indexOffset: number,
): SimilarMatch[] {
  const matches: SimilarMatch[] = [];
  raw.forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      return;
    }
    const title =
      typeof item.title === 'string' && item.title.trim().length > 0
        ? item.title.trim()
        : 'Community solution';
    const fault =
      typeof item.fault === 'string' && item.fault.trim().length > 0
        ? item.fault.trim()
        : typeof item.description === 'string'
          ? item.description.trim()
          : title;
    const outcome =
      typeof item.outcome === 'string' && item.outcome.trim().length > 0
        ? item.outcome.trim()
        : 'solved';
    const score = clampScore(
      typeof item.score === 'number' && Number.isFinite(item.score)
        ? item.score
        : 0.75,
    );
    const date =
      typeof item.date === 'string' && item.date.trim().length > 0
        ? item.date
        : new Date(0).toISOString();
    const didNotWork =
      outcome === 'not_solved' || outcome === 'handed_to_professional';
    const resolvedProviderKey =
      typeof item.providerKey === 'string' && item.providerKey.trim().length > 0
        ? item.providerKey.trim()
        : providerKey;
    matches.push({
      source: 'community',
      id:
        typeof item.fixId === 'string'
          ? item.fixId
          : typeof item.id === 'string'
            ? item.id
            : `${resolvedProviderKey}-${indexOffset + index}`,
      recordId: null,
      projectId:
        typeof item.projectId === 'string' ? item.projectId : null,
      providerKey: resolvedProviderKey,
      fixId: typeof item.fixId === 'string' ? item.fixId : undefined,
      title,
      fault,
      cause: typeof item.cause === 'string' ? item.cause : null,
      solution: typeof item.solution === 'string' ? item.solution : null,
      symptoms: Array.isArray(item.symptoms) ? item.symptoms.filter((s): s is string => typeof s === 'string') : [],
      parts: Array.isArray(item.parts) ? (item.parts as SummaryPart[]) : [],
      tools: Array.isArray(item.tools) ? (item.tools as SummaryTool[]) : [],
      problems: Array.isArray(item.problems)
        ? item.problems.filter((p): p is string => typeof p === 'string')
        : [],
      outcome,
      rating: typeof item.rating === 'number' ? item.rating : null,
      date,
      completedAt:
        typeof item.completedAt === 'string' ? item.completedAt : null,
      score,
      meaningScore: score,
      wordsScore: 0,
      productScore: 0,
      manufacturer: typeof item.manufacturer === 'string' ? item.manufacturer : null,
      model: typeof item.model === 'string' ? item.model : null,
      itemType: typeof item.itemType === 'string' ? item.itemType : null,
      categorySlug:
        typeof item.categorySlug === 'string' ? item.categorySlug : null,
      youRepairedBefore: false,
      didNotWork,
      label: didNotWork ? 'did_not_help_last_time' : null,
      photos: Array.isArray(item.photos) ? item.photos : [],
      sentences: Array.isArray(item.sentences)
        ? item.sentences.filter((s): s is string => typeof s === 'string')
        : [],
      summary: null,
    });
  });
  return matches;
}

export async function findSimilar(
  userId: string,
  query: SimilarQuery,
  options?: SimilarServiceOptions | Db,
): Promise<SimilarSearchResult> {
  const opts = normalizeSimilarOptions(options);
  const db = opts.db ?? (await getDb());
  const limit = Math.max(
    1,
    Math.min(
      SIMILAR_MAX_RESULTS,
      typeof opts.limit === 'number' && Number.isFinite(opts.limit)
        ? Math.floor(opts.limit)
        : SIMILAR_MAX_RESULTS,
    ),
  );
  const text = typeof query.text === 'string' ? query.text.trim() : '';
  const categorySlug =
    typeof query.categorySlug === 'string' && query.categorySlug.trim().length > 0
      ? query.categorySlug.trim()
      : null;
  const product = query.product ?? null;

  const empty = [] as unknown as SimilarSearchResult;
  empty.own = [];
  empty.community = [];
  empty.results = [];
  if (text.length === 0 && !product) {
    return empty;
  }

  const rows = await db
    .select({ record: projectRecords, project: projects })
    .from(projectRecords)
    .innerJoin(projects, eq(projectRecords.projectId, projects.id))
    .where(
      and(
        eq(projectRecords.userId, userId),
        eq(projects.userId, userId),
        eq(projectRecords.hidden, false),
      ),
    );

  const queryText = queryToText({ text, product, categorySlug });
  const queryConcepts = extractConcepts(queryText);

  let queryEmbedding: number[] | null = null;
  if (rows.length > 0 && !opts.skipEmbedding) {
    let ai = resolveAiClient(opts, db);
    if (ai) {
      const { allowed } = await rateLimit(
        getRecordsSimilarRateLimitKey(userId),
        SIMILAR_RATE_LIMIT,
        SIMILAR_RATE_WINDOW_SECONDS,
        { db },
      );
      if (!allowed) {
        ai = null;
      }
    }
    if (ai) {
      try {
        const embeddingText = [
          queryText,
          queryConcepts
            .map((concept) => `concept${concept.replace(/_/g, '')}`)
            .join(' '),
        ]
          .filter((part) => part.trim().length > 0)
          .join('\n');
        const vectors = await ai.embed(
          { userId, purpose: RECORDS_SEARCH_PURPOSE },
          [embeddingText],
          'query',
        );
        queryEmbedding = asNumberArray(vectors[0] ?? null);
      } catch (error) {
        logEvent('warn', 'records.similar_embed_failed', {
          reason: error instanceof Error ? error.name : 'unknown',
        });
        queryEmbedding = null;
      }
    }
  }

  const ownCandidates: SimilarMatch[] = [];
  const matchedProjectIds: string[] = [];
  const matchedMeta: Array<{
    recordId: string;
    projectId: string;
    summary: RecordSummary;
    score: number;
    meaningScore: number;
    wordsScore: number;
    productScore: number;
    youRepairedBefore: boolean;
  }> = [];

  for (const row of rows) {
    const record = row.record;
    const project = row.project;
    if (
      opts.excludeProjectId &&
      record.projectId === opts.excludeProjectId
    ) {
      continue;
    }
    if (
      categorySlug &&
      project.categorySlug !== categorySlug &&
      record.summary &&
      (record.summary as { categorySlug?: unknown }).categorySlug !== categorySlug
    ) {
      continue;
    }
    const summary = asRecordSummary(record.summary);
    if (!summary) {
      continue;
    }
    if (summary.hidden === true) {
      continue;
    }
    const recordText = summaryToSearchText(summary);
    const semantic = semanticTextScore(
      queryText,
      recordText,
      text,
      summaryToFaultText(summary),
    );
    const embeddingScore = cosineScore(
      queryEmbedding,
      asNumberArray(record.embedding),
    );
    const meaningScore = Math.max(semantic.meaning, embeddingScore);
    const wordsScore = semantic.words;
    const productScore = productMatchScore(product, summary, categorySlug);
    const score =
      SIMILARITY_WEIGHTS.meaning * meaningScore +
      SIMILARITY_WEIGHTS.words * wordsScore +
      SIMILARITY_WEIGHTS.product * productScore;
    if (score < SIMILAR_THRESHOLD - 1e-9) {
      continue;
    }
    matchedMeta.push({
      recordId: record.id,
      projectId: record.projectId,
      summary,
      score,
      meaningScore,
      wordsScore,
      productScore,
      youRepairedBefore:
        productScore === 1 || !product?.model || !summary.model,
    });
    matchedProjectIds.push(record.projectId);
  }

  const photosByProject = await loadPhotosForProjects(
    db,
    userId,
    matchedProjectIds,
  );
  for (const meta of matchedMeta) {
    ownCandidates.push(
      buildOwnMatch({
        recordId: meta.recordId,
        projectId: meta.projectId,
        summary: meta.summary,
        score: meta.score,
        meaningScore: meta.meaningScore,
        wordsScore: meta.wordsScore,
        productScore: meta.productScore,
        youRepairedBefore: meta.youRepairedBefore,
        photos: photosByProject.get(meta.projectId) ?? [],
      }),
    );
  }
  ownCandidates.sort(
    (left, right) =>
      right.score - left.score ||
      Date.parse(right.date) - Date.parse(left.date) ||
      left.id.localeCompare(right.id),
  );
  const own = ownCandidates.slice(0, limit);

  const communityCandidates: SimilarMatch[] = [];
  for (let providerIndex = 0; providerIndex < similarProviders.length; providerIndex += 1) {
    const provider = similarProviders[providerIndex];
    if (typeof provider !== 'function') {
      continue;
    }
    try {
      const raw = await provider(userId, { text, product, categorySlug }, {
        db,
        limit,
        excludeProjectId: opts.excludeProjectId,
      });
      if (Array.isArray(raw)) {
        communityCandidates.push(
          ...normalizeProviderMatches(
            raw as SimilarProviderResult[],
            `provider-${providerIndex}`,
            communityCandidates.length,
          ),
        );
      }
    } catch (error) {
      logEvent('warn', 'records.similar_provider_failed', {
        providerIndex,
        reason: error instanceof Error ? error.name : 'unknown',
      });
    }
  }
  const community = communityCandidates
    .filter((match) => match.score >= SIMILAR_THRESHOLD - 1e-9)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);

  const combined = [...own, ...community]
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
  const result = combined as unknown as SimilarSearchResult;
  result.own = own;
  result.community = community;
  result.results = combined;
  return result;
}

export async function getUserHistoryMatches(
  userId: string,
  query: SimilarQuery,
  options?: SimilarServiceOptions | Db,
): Promise<SimilarMatch[]> {
  const result = await findSimilar(userId, query, options);
  return result.own;
}

export async function getUserHistoryPrompt(
  userId: string,
  query: SimilarQuery,
  options?: SimilarServiceOptions | Db,
): Promise<string> {
  const opts = normalizeSimilarOptions(options);
  const result = await findSimilar(userId, query, {
    ...opts,
    skipEmbedding: true,
  });
  const db = opts.db ?? (await getDb());
  let locale: LocaleCode = 'en';
  try {
    const [profile] = await db
      .select({ locale: userProfiles.locale })
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId))
      .limit(1);
    locale = profile?.locale === 'ar' ? 'ar' : 'en';
  } catch {
    locale = 'en';
  }
  return [
    formatUserHistoryPrompt(result.own, locale),
    '',
    formatVerifiedCommunityPrompt(result.community, locale),
  ].join('\n');
}

export { formatUserHistoryPrompt, formatVerifiedCommunityPrompt };

export type SimilarOutcome = RecordOutcome;
