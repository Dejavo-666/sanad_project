import 'server-only';
import { and, desc, eq, isNull } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { fixLibrary, identifications, projects } from '@/db/schema';
import { normalizeSearch } from '@/db/text';
import {
  extractConcepts,
  jaccardSimilarity,
  tokenizeMeaningWords,
} from '@/modules/records/similar';
import { getConfirmedProduct } from '@/modules/identification/service';
import type { GuideReuseContext, ReuseCandidate, ReuseProvider } from '@/modules/guides/reuse';
import { riskLevelRank } from '@/modules/safety/types';
import { logEvent } from '@/server/log';
import {
  FIX_LIBRARY_MAX_CANDIDATES,
  FIX_SAME_MODEL_SIMILARITY,
  FIX_SAME_TYPE_SIMILARITY,
  FIX_SEARCH_PURPOSE,
  normalizeFixManufacturer,
  normalizeFixProductType,
  normalizeModelKey,
} from './types';

const PRODUCT_CONCEPTS = new Set([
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

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function hasUnresolvedGuideChecks(checks: unknown): boolean {
  if (!isRecord(checks)) {
    return false;
  }
  if (
    checks.ok === false ||
    checks.valid === false ||
    checks.passed === false ||
    checks.failed === true ||
    typeof checks.failedStage === 'string' ||
    typeof checks.errorCode === 'string'
  ) {
    return true;
  }
  const unresolved = checks.unresolvedReferenceErrors;
  if (Array.isArray(unresolved) && unresolved.length > 0) {
    return true;
  }
  const referenceErrors = checks.referenceErrors;
  if (Array.isArray(referenceErrors) && referenceErrors.length > 0) {
    if (checks.ok === undefined) {
      return true;
    }
  }
  return false;
}

export function asNumberArray(value: unknown): number[] | null {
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

export function cosineSimilarity(
  left: unknown,
  right: unknown,
): number {
  const a = asNumberArray(left);
  const b = asNumberArray(right);
  if (!a || !b || a.length === 0 || a.length !== b.length) {
    return 0;
  }
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (let index = 0; index < a.length; index += 1) {
    const x = a[index] ?? 0;
    const y = b[index] ?? 0;
    dot += x * y;
    leftNorm += x * x;
    rightNorm += y * y;
  }
  if (leftNorm === 0 || rightNorm === 0) {
    return 0;
  }
  const score = dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
  if (!Number.isFinite(score)) {
    return 0;
  }
  return Math.max(0, Math.min(1, score));
}

const EXTRA_CONCEPT_PATTERNS: ReadonlyArray<{
  concept: string;
  patterns: readonly RegExp[];
}> = [
  {
    concept: 'tap',
    patterns: [
      /faucet/,
      /mixer\s*tap/,
      /spigot/,
      /\btap\b/,
      /حنف/,
      /صنبور/,
      /خلاط/,
    ],
  },
  {
    concept: 'leak',
    patterns: [
      /leak/,
      /drip/,
      /seep/,
      /سرب|تسرب|تسريب/,
      /نقط|تنقيط|تنقط|ينقط|تقطير/,
      /قطر|يقطر|تقطر|قطرات/,
      /رشح|يرشح|ترشح|ترشيح/,
      /نضح|ينضح/,
      /سيلان|يسيل|تسيل/,
      /ماء\s*(?:تحت|من\s*تحت|خارج)/,
      /تندي|يندي|نده/,
    ],
  },
  {
    concept: 'stiff',
    patterns: [/stiff/, /hard\s*to\s*turn/, /جاف|قاس|صعب|ثقيل/],
  },
  {
    concept: 'blocked',
    patterns: [/block/, /clog/, /مسدود|انسداد|محشور/],
  },
  {
    concept: 'drain',
    patterns: [/drain/, /empty/, /تصريف|صرف|تفريغ/],
  },
];

const INVISIBLE_FIX_MARKS_RE =
  /[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;

function stripInvisibleFixMarks(text: string): string {
  return text.normalize('NFKC').replace(INVISIBLE_FIX_MARKS_RE, '');
}

const FIX_CLAUSE_BREAK_RE =
  /[\r\n]+|[.!?؟۔;،؛,:]+|\s+(?:but|however|although|though|yet|لكن|ولكن|الا)\s+/iu;

const FIX_NEGATION_RE = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${[
    String.raw`(?:do|does|did|is|are|was|were|has|have|had|will|would|should|could|must)\s+not`,
    String.raw`(?:don|doesn|didn|isn|aren|wasn|weren|hasn|haven|hadn|won|wouldn|shouldn|couldn|mustn)['’]t`,
    String.raw`can(?:not|['’]t)`,
    String.raw`no\s+longer`,
    String.raw`free\s+(?:of|from)`,
    String.raw`not`,
    String.raw`no`,
    String.raw`never`,
    String.raw`without`,
    String.raw`nor`,
    String.raw`none`,
    String.raw`nothing`,
    String.raw`hardly`,
    String.raw`barely`,
    String.raw`ما\s+(?:في|فيه|فيها|من|منه|منها|به|بها|يوجد|يوجدش|فيش|فيهاش|بيسرب|بتسرب|يسرب|تسرب|تسريب|ينقط|تنقط|يقطر|تقطر)`,
    String.raw`(?:ول|فل|و|ف|ب)?(?:لا|لم|لن)`,
    String.raw`(?:ول|فل|و|ف|ب)?(?:ليس|ليست)`,
    String.raw`(?:ول|فل|و|ف|ب)?غير`,
    String.raw`(?:ول|فل|و|ف|ب)?بدون`,
    String.raw`(?:ول|فل|و|ف)?بلا`,
    String.raw`(?:ول|فل|و|ف)?دون`,
    String.raw`مش`,
  ].join('|')})(?![\\p{L}\\p{N}])`,
  'iu',
);

const FIX_NEGATION_SCOPE_END_RE = /\s+and\s+/iu;

/** Prefix for concepts and words that the text says are absent ("not draining"). */
const NEGATED_PREFIX = 'not:';

interface FixMeaningParts {
  /** Text said plainly, for concepts and words as they are. */
  positive: string;
  /** Text after a negation word, negation words included, for "not:" concepts. */
  negatedWithCue: string;
  /** Text after a negation word, without the negation words, for "not:" words. */
  negatedWords: string;
}

/**
 * Splits text into what it says plainly and what it says is absent. A negated
 * fault ("the sink is not draining") stays a fault, marked "not:", so it matches
 * the same negated fault and never the plain one ("leaking" against "not leaking").
 * The negation lasts to the end of its clause or to a standalone "and".
 */
function splitFixMeaning(text: string): FixMeaningParts {
  const normalized = normalizeSearch(stripInvisibleFixMarks(text));
  const positive: string[] = [];
  const negatedWithCue: string[] = [];
  const negatedWords: string[] = [];
  for (const clause of normalized.split(FIX_CLAUSE_BREAK_RE)) {
    for (const segment of clause.split(FIX_NEGATION_SCOPE_END_RE)) {
      const negation = FIX_NEGATION_RE.exec(segment);
      if (!negation) {
        if (segment.trim()) positive.push(segment.trim());
        continue;
      }
      const before = segment.slice(0, negation.index).trim();
      if (before) positive.push(before);
      const withCue = segment.slice(negation.index).trim();
      if (withCue) negatedWithCue.push(withCue);
      const after = segment
        .slice(negation.index + negation[0].length)
        .replace(new RegExp(FIX_NEGATION_RE.source, 'giu'), ' ')
        .trim();
      if (after) negatedWords.push(after);
    }
  }
  return {
    positive: positive.join(' \n '),
    negatedWithCue: negatedWithCue.join(' \n '),
    negatedWords: negatedWords.join(' \n '),
  };
}

function extractFixConcepts(cleaned: string): string[] {
  if (!cleaned.trim()) {
    return [];
  }
  const values = new Set<string>(extractConcepts(cleaned));
  for (const { concept, patterns } of EXTRA_CONCEPT_PATTERNS) {
    if (patterns.some((pattern) => pattern.test(cleaned))) {
      values.add(concept);
    }
  }
  return Array.from(values);
}

function fixMeaningConcepts(parts: FixMeaningParts): string[] {
  return [
    ...extractFixConcepts(parts.positive),
    ...extractFixConcepts(parts.negatedWithCue).map(
      (concept) => `${NEGATED_PREFIX}${concept}`,
    ),
  ];
}

function fixMeaningWords(parts: FixMeaningParts): string[] {
  return [
    ...tokenizeMeaningWords(parts.positive),
    ...tokenizeMeaningWords(parts.negatedWords).map(
      (word) => `${NEGATED_PREFIX}${word}`,
    ),
  ];
}

function isFaultConcept(concept: string): boolean {
  const base = concept.startsWith(NEGATED_PREFIX)
    ? concept.slice(NEGATED_PREFIX.length)
    : concept;
  return !PRODUCT_CONCEPTS.has(base) && base !== 'malfunction';
}

export function semanticFixSimilarity(leftText: string, rightText: string): number {
  const leftParts = splitFixMeaning(leftText);
  const rightParts = splitFixMeaning(rightText);
  const leftConcepts = fixMeaningConcepts(leftParts);
  const rightConcepts = fixMeaningConcepts(rightParts);
  let conceptScore = 0;
  if (leftConcepts.length > 0 && rightConcepts.length > 0) {
    const rightSet = new Set(rightConcepts);
    const shared = leftConcepts.filter((concept) => rightSet.has(concept));
    const coverage = shared.length / leftConcepts.length;
    const hasFaultMatch = shared.some(isFaultConcept);
    conceptScore = hasFaultMatch
      ? Math.min(1, coverage + 0.35)
      : coverage * 0.35;
  }
  const wordScore = jaccardSimilarity(
    fixMeaningWords(leftParts),
    fixMeaningWords(rightParts),
  );
  return Math.max(conceptScore, wordScore);
}

export function fixMeaningSimilarity(
  queryText: string,
  fixText: string,
  queryEmbedding?: number[] | null,
  fixEmbedding?: unknown,
): number {
  const semantic = semanticFixSimilarity(queryText, fixText);
  const cosine = cosineSimilarity(queryEmbedding ?? null, fixEmbedding);
  return Math.max(semantic, cosine);
}

function canonicalModelKey(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const key = value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u0660-\u0669]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x0660),
    )
    .replace(/[\u06f0-\u06f9]/g, (digit) =>
      String(digit.charCodeAt(0) - 0x06f0),
    )
    .replace(/[\s\u00a0\u200b-\u200f\u202a-\u202e\u2060\ufeff]+/g, '')
    .replace(/[\-–—_.]+/g, '');
  return key.length > 0 ? key : null;
}

function buildFixText(row: {
  productType?: string | null;
  manufacturer?: string | null;
  faultKey?: string | null;
  symptoms?: unknown;
}): string {
  const symptoms = Array.isArray(row.symptoms)
    ? row.symptoms.filter((item): item is string => typeof item === 'string')
    : [];
  return [
    row.productType ?? '',
    row.manufacturer ?? '',
    row.faultKey ?? '',
    ...symptoms,
  ]
    .filter((part) => part.trim().length > 0)
    .join('\n');
}

async function extractLatestIdentificationSymptoms(
  db: Db,
  projectId: string,
): Promise<string[]> {
  const [row] = await db
    .select({ result: identifications.result })
    .from(identifications)
    .where(eq(identifications.projectId, projectId))
    .orderBy(desc(identifications.version), desc(identifications.createdAt))
    .limit(1);
  if (!row || !isRecord(row.result)) {
    return [];
  }
  const faults = Array.isArray(row.result.possibleFaults)
    ? row.result.possibleFaults
    : [];
  const symptoms: string[] = [];
  const push = (value: unknown): void => {
    if (typeof value === 'string' && value.trim()) {
      symptoms.push(value.trim());
    }
  };
  for (const fault of faults) {
    if (!isRecord(fault)) continue;
    push(fault.fault);
    push(fault.description);
    if (Array.isArray(fault.signs)) {
      for (const sign of fault.signs) {
        push(sign);
      }
    }
  }
  if (Array.isArray(row.result.symptoms)) {
    for (const symptom of row.result.symptoms) {
      push(symptom);
    }
  } else {
    push(row.result.symptoms);
  }
  return Array.from(new Set(symptoms));
}

function projectQueryText(input: {
  description: string;
  product: {
    itemType?: string | null;
    manufacturer?: string | null;
    model?: string | null;
    searchTerms?: readonly string[];
  } | null;
  symptoms: readonly string[];
  categorySlug: string | null;
}): string {
  return stripInvisibleFixMarks(
    [
      input.description,
      input.product?.itemType ?? '',
      input.product?.manufacturer ?? '',
      input.product?.model ?? '',
      ...(input.product?.searchTerms ?? []),
      ...input.symptoms,
      input.categorySlug ?? '',
    ]
      .filter((part) => typeof part === 'string' && part.trim().length > 0)
      .join('\n'),
  ).slice(0, 6000);
}

export async function findReusableFix(
  ctx: GuideReuseContext,
  projectId: string,
): Promise<ReuseCandidate | null> {
  const db = ctx.db;
  const pid = (projectId || ctx.projectId || '').trim();
  if (!pid) {
    return null;
  }
  let project = ctx.project;
  if (!project) {
    const [row] = await db
      .select({
        id: projects.id,
        title: projects.title,
        goal: projects.goal,
        kind: projects.kind,
        categorySlug: projects.categorySlug,
      })
      .from(projects)
      .where(eq(projects.id, pid))
      .limit(1);
    if (!row) {
      return null;
    }
    project = row as unknown as GuideReuseContext['project'];
  }
  const categorySlug = project.categorySlug ?? null;
  const product =
    ctx.product ??
    (await getConfirmedProduct(ctx.userId, pid, { db }).catch(() => null));
  const riskLevel = ctx.risk?.level ?? ctx.riskLevel ?? 'low';
  const symptoms = await extractLatestIdentificationSymptoms(db, pid).catch(
    () => [],
  );
  const queryText = projectQueryText({
    description: [project.title ?? '', project.goal ?? ''].join('\n'),
    product: product
      ? {
          itemType: product.itemType,
          manufacturer: product.manufacturer,
          model: product.model,
          searchTerms: product.searchTerms,
        }
      : null,
    symptoms,
    categorySlug,
  });
  if (queryText.trim().length === 0) {
    return null;
  }

  let queryEmbedding: number[] | null = null;
  try {
    const vectors = await ctx.ai.embed(
      { userId: ctx.userId, purpose: FIX_SEARCH_PURPOSE, projectId: pid },
      [queryText],
      'query',
    );
    queryEmbedding = asNumberArray(vectors[0] ?? null);
  } catch (error) {
    logEvent('warn', 'fixes.find_embed_failed', {
      projectId: pid,
      reason: error instanceof Error ? error.name : 'unknown',
    });
  }

  const categoryCondition =
    categorySlug === null
      ? isNull(fixLibrary.categorySlug)
      : eq(fixLibrary.categorySlug, categorySlug);
  const rows = await db
    .select()
    .from(fixLibrary)
    .where(and(categoryCondition, eq(fixLibrary.status, 'active')))
    .orderBy(desc(fixLibrary.updatedAt), desc(fixLibrary.id))
    .limit(FIX_LIBRARY_MAX_CANDIDATES);

  const projectRiskRank = riskLevelRank(riskLevel);
  const projectModelKey = product
    ? normalizeModelKey(product.manufacturer, product.model)
    : null;
  const projectType = normalizeFixProductType(product?.itemType);
  const projectManufacturer = normalizeFixManufacturer(product?.manufacturer);
  let best: ReuseCandidate | null = null;

  for (const row of rows) {
    if (riskLevelRank(row.riskLevel) < projectRiskRank) {
      continue;
    }
    const fixText = buildFixText(row);
    const meaning = fixMeaningSimilarity(
      queryText,
      fixText,
      queryEmbedding,
      row.embedding,
    );
    const rowModelKey = canonicalModelKey(row.modelKey);
    let label: 'same_model' | 'same_type' | null = null;
    if (
      projectModelKey !== null &&
      rowModelKey !== null &&
      rowModelKey === canonicalModelKey(projectModelKey) &&
      meaning >= FIX_SAME_MODEL_SIMILARITY - 1e-9
    ) {
      label = 'same_model';
    } else if (meaning >= FIX_SAME_TYPE_SIMILARITY - 1e-9) {
      const fixType = normalizeFixProductType(row.productType);
      const fixManufacturer = normalizeFixManufacturer(row.manufacturer);
      const fixHasNoModel = rowModelKey === null;
      const typeMatch = projectType.length > 0 && projectType === fixType;
      const manufacturerMatch =
        projectManufacturer.length > 0 &&
        fixManufacturer.length > 0 &&
        projectManufacturer === fixManufacturer;
      if (
        (product &&
          typeMatch &&
          (manufacturerMatch || fixHasNoModel)) ||
        (!product && fixHasNoModel) ||
        (product && typeMatch && fixHasNoModel)
      ) {
        label = 'same_type';
      }
    }
    if (!label) {
      continue;
    }
    const boost = (0.05 * Math.min(Math.max(row.solved, 0), 5)) / 5;
    const penalty = row.notSolved > row.solved ? 0.1 : 0;
    const score = meaning + boost - penalty;
    if (
      !best ||
      score > best.score ||
      (Math.abs(score - best.score) < 1e-12 && row.id < best.fixId)
    ) {
      best = {
        fixId: row.id,
        score,
        label,
      };
    }
  }
  return best;
}

export const fixReuseProvider: ReuseProvider = {
  key: 'fix_library',
  async find(ctx, projectId) {
    return findReusableFix(ctx, projectId);
  },
  async adapt(ctx, projectId, candidate) {
    const { adaptFix } = await import('./adapt');
    return adaptFix(ctx, projectId, candidate);
  },
};
