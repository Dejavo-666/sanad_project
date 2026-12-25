import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  checklistItems,
  documentPages,
  documents,
  farmDesigns,
  guideProgress,
  guides,
  projects,
  userProfiles,
  type LocaleCode,
  type RiskLevel,
} from '@/db/schema';
import { designAllowedNumbers, designGuideText } from '@/modules/farm/design';
import { AppError, isAppError } from '@/lib/errors';
import {
  extractAllowedNumbers,
  type AllowedNumber,
} from '@/modules/claims/scan';
import {
  extractFacts,
  factsToAllowed,
  listFacts,
} from '@/modules/claims/facts';
import type { FactRowView, FactView } from '@/modules/claims/types';
import { normalizeUnit } from '@/modules/claims/units';
import { searchPassages } from '@/modules/documents/service';
import { getUsableDocuments } from '@/modules/manual-search/service';
import type {
  DocumentView,
  Passage,
} from '@/modules/documents/types';
import {
  getConfirmedProduct,
  listMeasurements,
} from '@/modules/identification/service';
import type {
  ConfirmedProduct,
  MeasurementView,
} from '@/modules/identification/types';
import { getUserHistoryPrompt } from '@/modules/records/similar';
import {
  getProject,
  logEvent as logProjectEvent,
} from '@/modules/projects/service';
import type {
  ProjectDetailView,
  ProjectEventType,
} from '@/modules/projects/types';
import {
  ensureCurrentRisk,
  getCurrentRisk,
  getRiskLevelNow,
  isSafetyConfirmed,
} from '@/modules/safety/service';
import { riskLevelRank, type RiskAssessment } from '@/modules/safety/types';
import {
  aiStatus,
  createAi,
  getAi,
  type Ai,
  type AiStatus,
  type GenerateOptions,
} from '@/server/ai';
import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
import { enforceRateLimit, getUserRateLimitKey } from '@/server/rate-limit';
import { consume, refundJobCharges } from '@/modules/plans/service';
import { logEvent } from '@/server/log';
import {
  applyRepairPatches,
  buildGuideSources,
  canonicalGuidePath,
  checkGuideReferences,
  collectGuideTextFields,
  enforceGuideSafety,
  ensureUniqueGuideKeys,
  extractRepairPatches,
  findMissingTopics,
  findVagueInstructions,
  maskGuideClaimFindings,
  normalizeGuideClaimScanText,
  sanitizeGuideReferences,
  scanGuideClaims,
  type GuideClaimFinding,
  type GuideSourceDocument,
  type GuideSourceFact,
  type GuideTextField,
} from './checks';
import {
  getActiveGuide,
  parseStoredGuideContent,
  toGuideView,
} from './compose';
import {
  buildGuidePlanSystemPrompt,
  buildGuidePlanUserPrompt,
  buildGuideRepairSystemPrompt,
  buildGuideRepairUserPrompt,
  buildGuideWriteSystemPrompt,
  buildGuideWriteUserPrompt,
  type GuideRepairPromptIssue,
} from './prompts';
import {
  guideReadyListeners,
  guideReuseProviders,
} from './reuse';
import type {
  GuideChecksResult,
  GuideContent,
  GuideEmergency,
  GuideFinalCheck,
  GuideJobPayload,
  GuideMaterial,
  GuideOverview,
  GuidePlan,
  GuidePlanPassage,
  GuidePlanStep,
  GuidePlanTool,
  GuidePreparation,
  GuideResumeState,
  GuideState,
  GuideStep,
  GuideTool,
  GuideTroubleshooting,
  GuideView,
} from './types';
import {
  GUIDE_JOB_TYPE,
  GUIDE_MAX_PLAN_PASSAGES,
  GUIDE_MAX_STEPS,
  GUIDE_PLAN_PURPOSE,
  GUIDE_RATE_LIMIT,
  GUIDE_RATE_WINDOW_SECONDS,
  GUIDE_REPAIR_PURPOSE,
  GUIDE_STEPS_PER_WRITE_CALL,
  GUIDE_WRITE_PURPOSE,
  guideContentSchema,
  guideEmergencySchema,
  guideFinalCheckSchema,
  guideJobPayloadSchema,
  guideMaterialSchema,
  guideOverviewSchema,
  guidePlanSchema,
  guidePreparationSchema,
  guideRepairResponseSchema,
  guideStepSchema,
  guideToolSchema,
  guideTroubleshootingSchema,
  guideWriteResponseSchema,
} from './types';

export {
  getActiveGuide,
  parseStoredGuideContent,
  resolveTokens,
} from './compose';
export {
  getProgress,
  setStepStatus,
  getChecklist,
  setChecklistItem,
  getStepPhotos,
  recordStopped,
  GUIDE_STEP_STATUSES,
  WORKSPACE_CHECKLIST_KINDS,
  type GuideProgressView,
  type StepProgressView,
  type ChecklistItemView,
  type SetStepStatusInput,
  type SetStepStatusResult,
  type SetChecklistItemInput,
  type SetChecklistItemResult,
  type ProgressServiceOptions,
} from './progress';
export {
  guideReadyListeners,
  guideReuseProviders,
  type GuideReuseContext,
  type ReuseCandidate,
  type ReuseProvider,
} from './reuse';
export type {
  GuideContent,
  GuideChecksResult,
  GuideState,
  GuideView,
} from './types';

export type GuideServiceOptions = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  now?: Date;
  locale?: LocaleCode;
  riskLevel?: RiskLevel;
  checks?: Record<string, unknown>;
  /** Copy progress and checklist ticks for steps/tools/materials that did not change. */
  keepProgress?: boolean;
};

export type RequestGuideOptions = {
  fresh?: boolean;
  resumeGuideId?: string;
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  now?: Date;
};

export type GuideJobResult = {
  guideId: string;
  projectId: string;
  version: number;
  status: 'failed' | 'ready';
  checks?: Record<string, unknown>;
};

type GuideGlobalDeps = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
};

const GUIDE_JOB_DEPS_KEY = '__sanadGuideJobDeps__' as const;

type GlobalWithGuideDeps = typeof globalThis & {
  [GUIDE_JOB_DEPS_KEY]?: GuideGlobalDeps | null;
};

export function setGuideJobDepsForTests(
  deps: { db?: Db; ai?: Ai; aiStatusOverride?: AiStatus } | null,
): void {
  const store = globalThis as GlobalWithGuideDeps;
  store[GUIDE_JOB_DEPS_KEY] = deps;
}

function getGuideJobDeps(): GuideServiceOptions {
  const store = globalThis as GlobalWithGuideDeps;
  const deps = store[GUIDE_JOB_DEPS_KEY];
  return deps ?? {};
}

class StageFailure extends Error {
  readonly stage: string;
  readonly part: string;
  readonly causeError: unknown;

  constructor(stage: string, part: string, causeError: unknown) {
    super(`Guide stage ${stage} failed at ${part}`);
    this.name = 'StageFailure';
    this.stage = stage;
    this.part = part;
    this.causeError = causeError;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDbLike(value: unknown): value is Db {
  return isRecord(value) && typeof value.select === 'function';
}

function readString(value: unknown): string {
  if (typeof value === 'string') {
    return value.trim();
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  return '';
}

function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((item) => readString(item))
    .filter((item) => item.length > 0);
}

const GUIDE_VERSION_LOCKS_KEY = '__sanadGuideVersionLocks__' as const;

type GlobalWithGuideVersionLocks = typeof globalThis & {
  [GUIDE_VERSION_LOCKS_KEY]?: Map<string, Promise<void>>;
};

export async function withGuideVersionLock<T>(
  projectId: string,
  fn: () => Promise<T>,
): Promise<T> {
  const store = globalThis as GlobalWithGuideVersionLocks;
  let map = store[GUIDE_VERSION_LOCKS_KEY];
  if (!map) {
    map = new Map<string, Promise<void>>();
    store[GUIDE_VERSION_LOCKS_KEY] = map;
  }
  const previous = map.get(projectId) ?? Promise.resolve();
  let release: () => void = () => {};
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  const tail = previous.then(() => current);
  map.set(projectId, tail);
  await previous.catch(() => undefined);
  try {
    return await fn();
  } finally {
    release();
    if (map.get(projectId) === tail) {
      map.delete(projectId);
    }
  }
}

function resolveAiClient(opts: GuideServiceOptions, db: Db): Ai {
  if (opts.ai) {
    return opts.ai;
  }
  if (opts.db) {
    return createAi({ db });
  }
  return getAi();
}

function assertAiAvailable(opts: GuideServiceOptions): void {
  if (opts.ai) {
    return;
  }
  const status = opts.aiStatusOverride ?? aiStatus();
  if (!status.available) {
    if (status.reason === 'budget_reached') {
      throw new AppError('budget_reached', 429);
    }
    throw new AppError('ai_unavailable', 503);
  }
}

async function requireOwnedProjectRow(
  db: Db,
  userId: string,
  projectId: string,
): Promise<typeof projects.$inferSelect> {
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  if (!row) {
    throw new AppError('not_found', 404);
  }
  return row;
}

function enoughDescription(goal: string | null | undefined): boolean {
  const trimmed = (goal ?? '').trim();
  if (trimmed.length < 12) {
    return false;
  }
  const words = trimmed.match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.length >= 2;
}

function conflictMissing(code: string, extra: string): AppError {
  return new AppError('conflict', 409, {
    code,
    detail: code,
    missing: extra,
  });
}

function safetyNotConfirmed(): AppError {
  return conflictMissing('safety_confirmation_required', 'safety_confirmation');
}

/**
 * The guide job runs after the request, sometimes much later, so the job is
 * judged as it is now. High-risk work without its boxes ticked stops here, and
 * so does a guide that was written (`writtenFor`) for a safer job than the
 * project describes by now. A stopped job gives the used guide back.
 */
async function riskForGuideJob(
  projectId: string,
  jobId: string,
  opts: { db: Db; ai?: Ai },
  writtenFor?: RiskAssessment,
): Promise<RiskAssessment> {
  try {
    const risk = await ensureCurrentRisk(projectId, opts);
    if (writtenFor && risk.basis === writtenFor.basis) {
      return risk;
    }
    if (risk.level === 'high' && !(await isSafetyConfirmed(projectId, opts.db))) {
      throw safetyNotConfirmed();
    }
    if (writtenFor && riskLevelRank(risk.level) > riskLevelRank(writtenFor.level)) {
      throw conflictMissing('safety_level_changed', 'risk_assessment');
    }
    return risk;
  } catch (error) {
    await refundJobCharges(jobId, { db: opts.db });
    throw error;
  }
}

export async function documentsForGuide(
  projectId: string,
  optionsInput?: { db?: Db; userId?: string } | Db,
): Promise<DocumentView[]> {
  const options = isDbLike(optionsInput)
    ? { db: optionsInput }
    : (optionsInput ?? {});
  const db = options.db ?? (await getDb());
  const usable = await getUsableDocuments(projectId, { db });
  if (!options.userId) {
    return usable;
  }
  // getUsableDocuments is project-scoped (used by manual search); a guide
  // must only read documents owned by the signed-in user.
  const ids = usable.map((doc) => doc.id);
  if (ids.length === 0) {
    return [];
  }
  const ownedRows = await db
    .select({ id: documents.id })
    .from(documents)
    .where(
      and(eq(documents.ownerId, options.userId), inArray(documents.id, ids)),
    );
  const ownedIds = new Set(ownedRows.map((row) => row.id));
  return usable.filter((doc) => ownedIds.has(doc.id));
}

type ProfileContext = {
  locale: LocaleCode;
  country: string | null;
  units: 'metric' | 'imperial';
  experience: 'beginner' | 'intermediate' | 'advanced';
};

async function loadProfileContext(
  db: Db,
  userId: string,
): Promise<ProfileContext> {
  const [row] = await db
    .select({
      locale: userProfiles.locale,
      country: userProfiles.country,
      units: userProfiles.units,
      experience: userProfiles.experience,
    })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  return {
    locale: row?.locale === 'ar' ? 'ar' : 'en',
    country: row?.country ?? null,
    units: row?.units === 'imperial' ? 'imperial' : 'metric',
    experience:
      row?.experience === 'advanced'
        ? 'advanced'
        : row?.experience === 'intermediate'
          ? 'intermediate'
          : 'beginner',
  };
}

function buildPassageQuery(
  project: typeof projects.$inferSelect,
  product: ConfirmedProduct | null,
): string {
  return [
    product?.itemType,
    product?.manufacturer,
    product?.model,
    product?.searchTerms?.join(' '),
    project.title,
    project.goal,
  ]
    .filter((part): part is string => typeof part === 'string' && part.trim().length > 0)
    .join(' ')
    .slice(0, 500);
}

function scorePlainText(text: string, query: string): number {
  const normalizedText = text.toLowerCase();
  const tokens =
    query
      .toLowerCase()
      .match(/[\p{L}\p{N}]{2,}/gu)
      ?.filter(
        (token) =>
          !['the', 'and', 'for', 'with', 'from', 'this', 'that', 'في', 'من', 'على', 'إلى'].includes(
            token,
          ),
      ) ?? [];
  let score = 0;
  for (const token of tokens) {
    if (normalizedText.includes(token)) {
      score += token.length;
    }
  }
  return score;
}

async function loadGuidePassages(
  db: Db,
  ai: Ai,
  userId: string,
  projectId: string,
  docs: readonly DocumentView[],
  query: string,
  product: ConfirmedProduct | null,
): Promise<GuidePlanPassage[]> {
  if (docs.length === 0) {
    return [];
  }
  const docIds = docs.map((doc) => doc.id);
  const docById = new Map(docs.map((doc) => [doc.id, doc]));
  let passages: Passage[] = [];
  if (query.trim().length > 0) {
    try {
      passages = await searchPassages(
        userId,
        {
          query,
          documentIds: docIds,
          projectId,
          models: product?.model ? [product.model] : undefined,
          limit: GUIDE_MAX_PLAN_PASSAGES,
        },
        { db, ai },
      );
    } catch (error) {
      logEvent('warn', 'guide.passage_search_failed', {
        projectId,
        reason: error instanceof Error ? error.name : 'unknown',
      });
    }
  }

  if (passages.length < GUIDE_MAX_PLAN_PASSAGES) {
    const pageRows = await db
      .select({
        documentId: documentPages.documentId,
        page: documentPages.page,
        text: documentPages.text,
      })
      .from(documentPages)
      .where(inArray(documentPages.documentId, docIds))
      .orderBy(asc(documentPages.documentId), asc(documentPages.page))
      .limit(200);
    const existingKeys = new Set(
      passages.map(
        (passage) =>
          `${passage.documentId}|${passage.pageFrom}|${passage.pageTo}|${passage.text.slice(0, 80)}`,
      ),
    );
    const fallback: Passage[] = [];
    for (const row of pageRows) {
      if (row.text.trim().length === 0) {
        continue;
      }
      const doc = docById.get(row.documentId);
      if (!doc) {
        continue;
      }
      const text = row.text.slice(0, 4000);
      const passage: Passage = {
        documentId: row.documentId,
        title: doc.title,
        sourceType: doc.sourceType,
        pageFrom: row.page,
        pageTo: row.page,
        section: null,
        text,
        score: scorePlainText(text, query),
      };
      fallback.push(passage);
    }
    fallback.sort(
      (a, b) =>
        b.score - a.score ||
        a.documentId.localeCompare(b.documentId) ||
        a.pageFrom - b.pageFrom,
    );
    for (const passage of fallback) {
      if (passages.length >= GUIDE_MAX_PLAN_PASSAGES) {
        break;
      }
      const key = `${passage.documentId}|${passage.pageFrom}|${passage.pageTo}|${passage.text.slice(0, 80)}`;
      if (existingKeys.has(key)) {
        continue;
      }
      existingKeys.add(key);
      passages.push(passage);
    }
  }

  return passages.slice(0, GUIDE_MAX_PLAN_PASSAGES).map((passage) => ({
    documentId: passage.documentId,
    title: passage.title,
    sourceType: passage.sourceType,
    pageFrom: passage.pageFrom,
    pageTo: passage.pageTo,
    section: passage.section,
    text: passage.text,
    score: passage.score,
  }));
}

async function loadEffectiveFacts(
  db: Db,
  projectId: string,
  docs: readonly DocumentView[],
  doubt: boolean,
): Promise<FactView[]> {
  const verified = await listFacts(projectId, { verified: true, db });
  if (!doubt) {
    return verified;
  }
  const generalDocIds = new Set(
    docs.filter((doc) => doc.models.length === 0).map((doc) => doc.id),
  );
  return verified.filter(
    (fact) => Boolean(fact.documentId && generalDocIds.has(fact.documentId)),
  );
}

async function loadGuideMeasurements(
  db: Db,
  projectId: string,
): Promise<MeasurementView[]> {
  return listMeasurements(projectId, { db });
}

function allowedNumbersForGuide(
  facts: readonly FactRowView[],
  measurements: readonly MeasurementView[],
  project: typeof projects.$inferSelect,
  farmAllowed: readonly AllowedNumber[] = [],
): AllowedNumber[] {
  const allowed: AllowedNumber[] = [];
  const seen = new Set<string>();
  const add = (entry: AllowedNumber) => {
    if (!Number.isFinite(entry.value)) {
      return;
    }
    const normalizedUnit = normalizeUnit(entry.unit) ?? entry.unit;
    if (!normalizedUnit) {
      return;
    }
    const key = `${normalizedUnit}:${entry.value}`;
    if (!seen.has(key)) {
      seen.add(key);
      allowed.push({ value: entry.value, unit: normalizedUnit, source: entry.source });
    }
  };

  for (const entry of farmAllowed) {
    add(entry);
  }

  for (const entry of factsToAllowed(
    facts.map((fact) => ({
      ...fact,
      verified: true,
    })),
  )) {
    add(entry);
  }
  for (const measurement of measurements) {
    const unit = normalizeUnit(measurement.unit) ?? measurement.unit;
    if (unit) {
      add({
        value: Number(measurement.value),
        unit,
        source: 'user',
      });
    }
  }
  for (const entry of extractAllowedNumbers(
    normalizeGuideClaimScanText(`${project.title}\n${project.goal ?? ''}`),
    'user',
  )) {
    add(entry);
  }
  return allowed;
}

async function loadFarmDesignForGuide(
  db: Db,
  projectId: string,
): Promise<{ allowed: AllowedNumber[]; text: string }> {
  try {
    const [row] = await db
      .select({ result: farmDesigns.result })
      .from(farmDesigns)
      .where(eq(farmDesigns.projectId, projectId))
      .orderBy(desc(farmDesigns.version), desc(farmDesigns.updatedAt))
      .limit(1);
    if (!row) {
      return { allowed: [], text: '' };
    }
    // The guide writer sees the calculated design itself (pipe sizes, filter,
    // pump, zones, materials), not only the numbers it may use.
    return {
      allowed: designAllowedNumbers(row.result),
      text: designGuideText(row.result),
    };
  } catch (error) {
    logEvent('warn', 'guide.farm_allowed_numbers_failed', {
      projectId,
      reason: error instanceof Error ? error.name : 'unknown',
    });
    return { allowed: [], text: '' };
  }
}

function normalizePlan(raw: unknown): GuidePlan {
  const record = isRecord(raw) ? raw : {};
  const stepsRaw = Array.isArray(record.steps) ? record.steps : [];
  const steps: GuidePlanStep[] = [];
  for (let index = 0; index < stepsRaw.length && steps.length < GUIDE_MAX_STEPS; index += 1) {
    const item = stepsRaw[index];
    if (!isRecord(item)) {
      continue;
    }
    const title = readString(item.title) || `Step ${index + 1}`;
    const goal = readString(item.goal);
    const components = Array.from(
      new Set([
        ...readStringArray(item.componentsTouched),
        ...readStringArray(item.components_touched),
        ...readStringArray(item.components),
      ]),
    );
    steps.push({ title, goal, componentsTouched: components });
  }
  const topics = Array.from(
    new Set(
      readStringArray(record.topics).slice(0, 40),
    ),
  );
  const tools: GuidePlanTool[] = [];
  const rawTools = record.tools;
  if (Array.isArray(rawTools)) {
    for (const item of rawTools) {
      if (typeof item === 'string') {
        const name = item.trim();
        if (name) {
          tools.push({ name, purpose: name });
        }
      } else if (isRecord(item)) {
        const name = readString(item.name);
        if (name) {
          tools.push({ name, purpose: readString(item.purpose) || name });
        }
      }
    }
  } else if (isRecord(rawTools)) {
    for (const [purpose, value] of Object.entries(rawTools)) {
      if (typeof value === 'string') {
        const name = value.trim();
        if (name) {
          tools.push({ name, purpose });
        }
      } else if (Array.isArray(value)) {
        for (const entry of value) {
          if (typeof entry === 'string' && entry.trim()) {
            tools.push({ name: entry.trim(), purpose });
          }
        }
      }
    }
  }
  return { steps, topics, tools };
}

function normalizeToolMaterialKeys(
  tools: readonly GuideTool[],
  materials: readonly GuideMaterial[],
): { tools: GuideTool[]; materials: GuideMaterial[] } {
  const skeleton = guideContentSchema.parse({
    overview: {},
    preparation: {},
    finalCheck: {},
    emergency: {},
    tools: [...tools],
    materials: [...materials],
    steps: [],
  });
  const normalized = ensureUniqueGuideKeys(skeleton);
  return { tools: normalized.tools, materials: normalized.materials };
}

function applyDoubtLimitation(
  content: GuideContent,
  locale: LocaleCode,
): GuideContent {
  const text =
    locale === 'ar'
      ? 'هذا دليل عام لأن تحديد المنتج تم تأكيده مع وجود شك. لا تُستخدم قيم يدوية خاصة بطراز محدد؛ تحقق من ملصق منتجك ودليله قبل العمل.'
      : 'This is a general guide because the product identification was confirmed with doubt. No model-specific manual values are used; check your product label and manual before work.';
  const rest = content.overview.limitations.filter(
    (item) => item.trim().length > 0 && item.trim() !== text,
  );
  content.overview.limitations = [text, ...rest];
  return content;
}

async function callAiWithRetry<T>(
  ai: Ai,
  ctx: { userId: string; purpose: string; projectId?: string },
  options: GenerateOptions<T>,
  stage: string,
  part: string,
  projectId: string,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      return await ai.generate(ctx, options);
    } catch (error) {
      lastError = error;
      logEvent('warn', 'guide.ai_call_failed', {
        projectId,
        stage,
        part,
        attempt,
        reason: isAppError(error) ? error.code : error instanceof Error ? error.name : 'unknown',
      });
    }
  }
  throw new StageFailure(stage, part, lastError);
}

function partialContentFromResume(resume: GuideResumeState): Record<string, unknown> {
  const partial: Record<string, unknown> = {};
  if (resume.partA) {
    partial.overview = resume.partA.overview;
    partial.preparation = resume.partA.preparation;
    partial.emergency = resume.partA.emergency;
  }
  if (resume.partB) {
    partial.tools = resume.partB.tools;
    partial.materials = resume.partB.materials;
  }
  if (resume.stepBatches) {
    const keys = Object.keys(resume.stepBatches).sort(
      (a, b) => Number(a) - Number(b),
    );
    partial.steps = keys.flatMap((key) => resume.stepBatches?.[key] ?? []);
  }
  if (resume.partD) {
    partial.troubleshooting = resume.partD.troubleshooting;
    partial.finalCheck = resume.partD.finalCheck;
  }
  return partial;
}

async function findLatestFailedGuide(
  db: Db,
  projectId: string,
  resumeGuideId?: string,
): Promise<typeof guides.$inferSelect | null> {
  if (resumeGuideId) {
    const [row] = await db
      .select()
      .from(guides)
      .where(
        and(
          eq(guides.id, resumeGuideId),
          eq(guides.projectId, projectId),
          eq(guides.status, 'failed'),
        ),
      )
      .limit(1);
    return row ?? null;
  }
  const [row] = await db
    .select()
    .from(guides)
    .where(eq(guides.projectId, projectId))
    .orderBy(desc(guides.version), desc(guides.createdAt))
    .limit(1);
  if (!row || row.status !== 'failed') {
    return null;
  }
  return isRecord(row.checks) && isRecord(row.checks.resume) ? row : null;
}

function parseResumeState(
  row: typeof guides.$inferSelect | null,
): GuideResumeState {
  if (!row || !isRecord(row.checks) || !isRecord(row.checks.resume)) {
    return {};
  }
  return row.checks.resume as GuideResumeState;
}

async function persistFailedGuideUnlocked(input: {
  db: Db;
  projectId: string;
  locale: LocaleCode;
  riskLevel: RiskLevel;
  resume: GuideResumeState;
  failedStage: string;
  failedPart: string;
  errorCode: string;
  existingRowId: string | null;
}): Promise<string> {
  const now = new Date();
  const checks: Record<string, unknown> = {
    ok: false,
    valid: false,
    passed: false,
    failedStage: input.failedStage,
    stage: input.failedStage,
    failedPart: input.failedPart,
    errorCode: input.errorCode,
    resume: input.resume,
  };
  const partial = partialContentFromResume(input.resume);
  if (input.existingRowId) {
    await input.db
      .update(guides)
      .set({
        content: partial,
        riskLevel: input.riskLevel,
        status: 'failed',
        trust: 'general_ai',
        checks,
        updatedAt: now,
      })
      .where(eq(guides.id, input.existingRowId));
    return input.existingRowId;
  }
  const [latest] = await input.db
    .select({ version: guides.version })
    .from(guides)
    .where(eq(guides.projectId, input.projectId))
    .orderBy(desc(guides.version))
    .limit(1);
  const version = (latest?.version ?? 0) + 1;
  const id = crypto.randomUUID();
  await input.db.insert(guides).values({
    id,
    projectId: input.projectId,
    version,
    locale: input.locale,
    content: partial,
    riskLevel: input.riskLevel,
    status: 'failed',
    trust: 'general_ai',
    checks,
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

async function persistFailedGuide(input: {
  db: Db;
  projectId: string;
  locale: LocaleCode;
  riskLevel: RiskLevel;
  resume: GuideResumeState;
  failedStage: string;
  failedPart: string;
  errorCode: string;
  existingRowId: string | null;
}): Promise<string> {
  return withGuideVersionLock(input.projectId, () =>
    persistFailedGuideUnlocked(input),
  );
}

type CheckStageInput = {
  content: GuideContent;
  risk: RiskAssessment | null;
  riskLevel: RiskLevel;
  locale: LocaleCode;
  facts: readonly FactView[];
  measurements: readonly MeasurementView[];
  passages: readonly GuidePlanPassage[];
  documents: readonly DocumentView[];
  allowed: readonly AllowedNumber[];
  topics: readonly string[];
  ai: Ai;
  userId: string;
  projectId: string;
  doubt: boolean;
  extraChecks?: Record<string, unknown>;
};

type CheckStageOutput = {
  content: GuideContent;
  checks: GuideChecksResult;
  failed: boolean;
};

async function runCheckStage(input: CheckStageInput): Promise<CheckStageOutput> {
  let content = ensureUniqueGuideKeys(input.content);
  const safety = enforceGuideSafety(content, {
    risk: input.risk,
    riskLevel: input.riskLevel,
    locale: input.locale,
  });
  content = safety.content;

  const verifiedFactIds = new Set(input.facts.map((fact) => fact.id));
  const initialReferences = checkGuideReferences(content, {
    verifiedFactIds,
    riskLevel: input.riskLevel,
  });
  const claimFindings = scanGuideClaims(content, input.allowed);
  const vagueBefore = findVagueInstructions(content);

  const textFields = collectGuideTextFields(content);
  const fieldByPath = new Map<string, GuideTextField>(
    textFields.map((field) => [field.path, field]),
  );
  const issueMap = new Map<string, GuideRepairPromptIssue>();
  const ensureIssue = (path: string, text: string): GuideRepairPromptIssue => {
    let issue = issueMap.get(path);
    if (!issue) {
      issue = { path, text, problems: [] };
      issueMap.set(path, issue);
    }
    return issue;
  };
  for (const finding of claimFindings) {
    const field = fieldByPath.get(finding.path);
    if (!field) {
      continue;
    }
    const issue = ensureIssue(finding.path, field.value);
    for (const hit of finding.hits) {
      issue.problems.push(
        `Invented or unverified ${hit.kind} value "${hit.text}"; use a verified {{fact:ID}} token instead of the number or remove it and say what to look up and where.`,
      );
    }
  }
  for (const finding of vagueBefore) {
    const field = fieldByPath.get(finding.path);
    if (!field) {
      continue;
    }
    const issue = ensureIssue(finding.path, field.value);
    issue.problems.push(
      'Vague instruction; say where the part is, how to recognise it, what to check first, which way to turn or move it and what it should feel or look like.',
    );
  }
  for (const token of initialReferences.invalidFactTokens) {
    const field = fieldByPath.get(token.path);
    if (!field) {
      continue;
    }
    const issue = ensureIssue(token.path, field.value);
    issue.problems.push(
      `The token {{fact:${token.factId}}} is not a verified fact of this project; use a verified fact token or remove it.`,
    );
  }

  let repairAttempts = 0;
  let repairedFields: string[] = [];
  const issues = Array.from(issueMap.values());
  if (issues.length > 0) {
    const rawRepair = await callAiWithRetry(
      input.ai,
      {
        userId: input.userId,
        purpose: GUIDE_REPAIR_PURPOSE,
        projectId: input.projectId,
      },
      {
        schema: guideRepairResponseSchema,
        system: buildGuideRepairSystemPrompt({ locale: input.locale }),
        parts: [
          {
            kind: 'text',
            text: buildGuideRepairUserPrompt({
              locale: input.locale,
              issues,
              facts: input.facts,
            }),
          },
        ],
        tier: 'main',
        maxOutputTokens: 4096,
      },
      'check',
      'repair',
      input.projectId,
    );
    repairAttempts = 1;
    // Apply only patches for the fields that were sent for repair.
    const sentPaths = new Set(
      Array.from(issueMap.keys()).map((path) => canonicalGuidePath(path)),
    );
    const patches = extractRepairPatches(rawRepair).filter((patch) =>
      sentPaths.has(canonicalGuidePath(patch.path)),
    );
    const patched = applyRepairPatches(content, patches);
    content = patched.content;
    repairedFields = patched.appliedFields;

    const safetyAfterRepair = enforceGuideSafety(content, {
      risk: input.risk,
      riskLevel: input.riskLevel,
      locale: input.locale,
    });
    content = safetyAfterRepair.content;
    if (safetyAfterRepair.insertedIsolationStep) {
      safety.insertedIsolationStep = true;
    }
    if (safetyAfterRepair.removedHandsOnSteps.length > 0) {
      safety.removedHandsOnSteps.push(...safetyAfterRepair.removedHandsOnSteps);
    }
    if (safetyAfterRepair.professionalOnlyFallback) {
      safety.professionalOnlyFallback = true;
    }
  }

  const referencesAfterRepair = checkGuideReferences(content, {
    verifiedFactIds,
    riskLevel: input.riskLevel,
  });
  const remainingClaims: GuideClaimFinding[] = scanGuideClaims(
    content,
    input.allowed,
  );
  const masked = maskGuideClaimFindings(content, remainingClaims);
  content = masked.content;
  const vagueRemaining = findVagueInstructions(content);

  const verifiedSet = new Set(verifiedFactIds);
  const sanitized = sanitizeGuideReferences(content, verifiedSet);
  content = sanitized.content;

  content = {
    ...content,
    sources: buildGuideSources(content, {
      facts: input.facts.map(
        (fact): GuideSourceFact => ({
          id: fact.id,
          name: fact.name,
          value: fact.value,
          unit: fact.unit,
          trust: fact.trust,
          verified: fact.verified,
          documentId: fact.documentId,
          page: fact.page,
          documentTitle: fact.documentTitle ?? null,
        }),
      ),
      passages: input.passages,
      documents: input.documents.map(
        (doc): GuideSourceDocument => ({
          id: doc.id,
          title: doc.title,
          sourceType: doc.sourceType,
          models: doc.models,
        }),
      ),
      locale: input.locale,
    }),
  };

  const finalReferences = checkGuideReferences(content, {
    verifiedFactIds,
    riskLevel: input.riskLevel,
  });

  const sourceDocIds = Array.from(
    new Set(content.sources.map((source) => source.documentId)),
  );
  const sourceDocs = content.sources.map((source) => ({
    id: source.documentId,
    title: source.title,
    pages: source.pages,
    trust: source.trust,
  }));
  const missingValues = findMissingTopics(
    input.topics,
    input.facts,
    input.measurements,
  );
  const checkMarkerFields = collectGuideTextFields(content)
    .filter((field) => /\{\{\s*check\s*\}\}/i.test(field.value))
    .map((field) => `check:${field.path}`);
  const allMissingValues = Array.from(
    new Set([...missingValues, ...checkMarkerFields]),
  );
  const commonTroubleshooting = content.troubleshooting.filter(
    (item) => item.common,
  ).length;
  const uncommonTroubleshooting = content.troubleshooting.filter(
    (item) => !item.common,
  ).length;
  const counts = {
    steps: content.steps.length,
    tools: content.tools.length,
    materials: content.materials.length,
    troubleshooting: content.troubleshooting.length,
    commonTroubleshooting,
    uncommonTroubleshooting,
    checklist: content.finalCheck.checklist.length,
    finalTests: content.finalCheck.tests.length,
    sources: content.sources.length,
    documents: sourceDocIds.length,
    maskedFields: masked.maskedFields.length,
    missingValues: allMissingValues.length,
    repairs: repairedFields.length,
    vagueFields: vagueRemaining.length,
  };
  const combinedReferenceErrors = [
    ...initialReferences.issues,
    ...referencesAfterRepair.issues,
    ...finalReferences.issues,
  ];
  const seenErrorKeys = new Set<string>();
  const referenceErrors = combinedReferenceErrors.filter((issue) => {
    const key = `${issue.code}|${issue.path}|${issue.ref ?? ''}`;
    if (seenErrorKeys.has(key)) {
      return false;
    }
    seenErrorKeys.add(key);
    return true;
  });
  const ok = finalReferences.ok && referencesAfterRepair.ok;
  const checks: GuideChecksResult = {
    ...(input.extraChecks ?? {}),
    ok,
    valid: ok,
    passed: ok,
    counts,
    stepCount: content.steps.length,
    toolCount: content.tools.length,
    materialCount: content.materials.length,
    troubleshootingCount: content.troubleshooting.length,
    maskedFields: masked.maskedFields,
    masked: masked.masked,
    missingValues: allMissingValues,
    documentsUsed: sourceDocIds,
    documents: sourceDocs,
    repairAttempts,
    repairedFields,
    vagueFields: vagueRemaining.map((finding) => finding.path),
    vagueFieldsBefore: vagueBefore.map((finding) => finding.path),
    referenceErrors,
    unresolvedReferenceErrors: finalReferences.issues,
    safety: {
      insertedIsolationStep: safety.insertedIsolationStep,
      removedHandsOnSteps: safety.removedHandsOnSteps,
      professionalOnlyFallback: safety.professionalOnlyFallback,
    },
  };
  return {
    content,
    checks,
    failed: !finalReferences.ok || !referencesAfterRepair.ok,
  };
}

function normalizePartA(raw: {
  overview?: unknown;
  preparation?: unknown;
  emergency?: unknown;
}): {
  overview: GuideOverview;
  preparation: GuidePreparation;
  emergency: GuideEmergency;
} {
  return {
    overview: guideOverviewSchema.parse(raw.overview ?? {}),
    preparation: guidePreparationSchema.parse(raw.preparation ?? {}),
    emergency: guideEmergencySchema.parse(raw.emergency ?? {}),
  };
}

function normalizePartB(raw: {
  tools?: unknown;
  materials?: unknown;
}): { tools: GuideTool[]; materials: GuideMaterial[] } {
  const tools = Array.isArray(raw.tools)
    ? raw.tools.map((tool) => guideToolSchema.parse(tool))
    : [];
  const materials = Array.isArray(raw.materials)
    ? raw.materials.map((material) => guideMaterialSchema.parse(material))
    : [];
  return normalizeToolMaterialKeys(tools, materials);
}

function normalizePartD(raw: {
  troubleshooting?: unknown;
  finalCheck?: unknown;
}): {
  troubleshooting: GuideTroubleshooting[];
  finalCheck: GuideFinalCheck;
} {
  return {
    troubleshooting: Array.isArray(raw.troubleshooting)
      ? raw.troubleshooting.map((item) => guideTroubleshootingSchema.parse(item))
      : [],
    finalCheck: guideFinalCheckSchema.parse(raw.finalCheck ?? {}),
  };
}

function normalizeSteps(raw: {
  steps?: unknown;
}): GuideStep[] {
  return Array.isArray(raw.steps)
    ? raw.steps.map((step) => guideStepSchema.parse(step))
    : [];
}

async function executeGuideGeneration(
  userId: string,
  payload: GuideJobPayload,
  handle: JobHandle,
  opts: GuideServiceOptions = {},
): Promise<GuideJobResult> {
  const db = opts.db ?? (await getDb());
  const ai = resolveAiClient(opts, db);
  const projectRow = await requireOwnedProjectRow(db, userId, payload.projectId);
  const projectId = projectRow.id;
  const profile = await loadProfileContext(db, userId);
  const locale = profile.locale;
  const product = await getConfirmedProduct(userId, projectId, { db });
  const doubt = product?.doubt === true;
  const riskOpts = { db, ai: opts.ai };
  const risk = await riskForGuideJob(projectId, handle.jobId, riskOpts);
  const riskLevel: RiskLevel = risk.level;

  const failedRow = await findLatestFailedGuide(db, projectId, payload.resumeGuideId);
  // Parts written for an earlier description or product are not used again.
  const earlierParts = parseResumeState(failedRow);
  const resume: GuideResumeState =
    earlierParts.riskBasis === risk.basis
      ? earlierParts
      : { riskBasis: risk.basis };
  let resumeDirty = false;

  const docs = await documentsForGuide(projectId, { db, userId });
  const docsForFacts = doubt
    ? docs.filter((doc) => doc.models.length === 0)
    : docs;

  const projectDetail: ProjectDetailView = await getProject(userId, projectId, {
    db,
  });
  const existingFacts = await loadEffectiveFacts(db, projectId, docs, doubt);
  const existingMeasurements = await loadGuideMeasurements(db, projectId);
  const farmDesign = await loadFarmDesignForGuide(db, projectId);
  const farmAllowed = farmDesign.allowed;

  let userHistoryText = '';
  try {
    const queryText = [
      projectRow.title,
      projectRow.goal ?? '',
      product?.itemType ?? '',
      product?.manufacturer ?? '',
      product?.model ?? '',
      product?.searchTerms?.join(' ') ?? '',
    ]
      .filter((part) => part.trim().length > 0)
      .join('\n')
      .slice(0, 5000);
    if (queryText.length > 0) {
      userHistoryText = await getUserHistoryPrompt(
        userId,
        {
          text: queryText,
          product: product
            ? {
                itemType: product.itemType,
                manufacturer: product.manufacturer,
                model: product.model,
                engineCode: product.engineCode,
              }
            : null,
          categorySlug: projectRow.categorySlug,
        },
        { db, skipEmbedding: true, excludeProjectId: projectId },
      );
    }
  } catch {
    userHistoryText = '';
  }

  const passageQuery = buildPassageQuery(projectRow, product);
  const passages: GuidePlanPassage[] =
    resume.planPassages && resume.planPassages.length > 0
      ? resume.planPassages
      : await loadGuidePassages(
          db,
          ai,
          userId,
          projectId,
          docsForFacts,
          passageQuery,
          product,
        );

  await handle.setProgress(8, 'plan');

  const hasProgress =
    Boolean(resume.plan) ||
    Boolean(resume.partA) ||
    Boolean(resume.partB) ||
    Boolean(resume.partD) ||
    Boolean(resume.stepBatches && Object.keys(resume.stepBatches).length > 0);

  if (!payload.fresh && !resume.reuseAttempted && !hasProgress) {
    const ctx = {
      db,
      ai,
      userId,
      projectId,
      purpose: 'guides.generate' as const,
      locale,
      riskLevel,
      risk,
      country: profile.country,
      units: profile.units,
      experience: profile.experience,
      project: projectDetail,
      product,
      doubt,
      documents: docsForFacts,
      facts: existingFacts,
      measurements: existingMeasurements,
      passages,
      trust: 'general_ai' as const,
    };
    let candidate: Awaited<ReturnType<(typeof guideReuseProviders)[number]['find']>> = null;
    let ownerProvider: (typeof guideReuseProviders)[number] | null = null;
    for (const provider of [...guideReuseProviders]) {
      try {
        const found = await provider.find(ctx, projectId);
        if (found) {
          candidate = found;
          ownerProvider = provider;
          break;
        }
      } catch (error) {
        logEvent('warn', 'guide.reuse_find_failed', {
          projectId,
          provider: provider.key,
          reason: error instanceof Error ? error.name : 'unknown',
        });
      }
    }
    resume.reuseAttempted = true;
    resumeDirty = true;
    if (candidate && ownerProvider) {
      const owner = ownerProvider;
      let adaptedContent: GuideContent | null = null;
      try {
        const rawAdapted = await owner.adapt(ctx, projectId, candidate);
        adaptedContent = ensureUniqueGuideKeys(
          guideContentSchema.parse(rawAdapted),
        );
      } catch (error) {
        resume.reuseFailed = true;
        resume.reuseFailedReason =
          error instanceof Error ? error.name : 'adapt_failed';
        resumeDirty = true;
      }
      if (adaptedContent) {
        if (doubt) {
          adaptedContent = applyDoubtLimitation(adaptedContent, locale);
        }
        await handle.setProgress(84, 'check');
        let checkResult: CheckStageOutput;
        try {
          checkResult = await runCheckStage({
            content: adaptedContent,
            risk,
            riskLevel,
            locale,
            facts: existingFacts,
            measurements: existingMeasurements,
            passages,
            documents: docs,
            allowed: allowedNumbersForGuide(
              existingFacts,
              existingMeasurements,
              projectRow,
              farmAllowed,
            ),
            topics: [],
            ai,
            userId,
            projectId,
            doubt,
          });
        } catch (error) {
          if (error instanceof StageFailure) {
            const errorCode = isAppError(error.causeError)
              ? error.causeError.code
              : 'ai_failed';
            await persistFailedGuide({
              db,
              projectId,
              locale,
              riskLevel,
              resume,
              failedStage: error.stage,
              failedPart: error.part,
              errorCode,
              existingRowId: failedRow?.id ?? null,
            }).catch((persistError) => {
              logEvent('error', 'guide.failed_save_failed', {
                projectId,
                reason: persistError instanceof Error ? persistError.name : 'unknown',
              });
            });
            await refundJobCharges(handle.jobId, { db });
            logEvent('error', 'guide.failed', {
              projectId,
              stage: error.stage,
              part: error.part,
              errorCode,
            });
            if (isAppError(error.causeError)) {
              throw error.causeError;
            }
            throw new AppError('ai_failed', 502, {
              stage: error.stage,
              part: error.part,
            });
          }
          throw error;
        }
        if (!checkResult.failed) {
          const checks = {
            ...checkResult.checks,
            reusedFrom: {
              fixId: candidate.fixId,
              label: candidate.label,
            },
          };
          await handle.setProgress(93, 'save');
          await riskForGuideJob(projectId, handle.jobId, riskOpts, risk);
          const saved = await saveGuideVersionInternal(
            projectId,
            checkResult.content,
            'reused',
            {
              db,
              ai,
              locale,
              riskLevel,
              checks,
            },
          );
          await handle.setProgress(100, 'save');
          logEvent('info', 'guide.reused', {
            projectId,
            guideId: saved.id,
            fixId: candidate.fixId,
          });
          return {
            guideId: saved.id,
            projectId,
            version: saved.version,
            status: 'ready',
            checks: saved.checks,
          };
        }
        resume.reuseFailed = true;
        resume.reuseFailedReason = 'checks_failed_after_repair';
        resumeDirty = true;
      }
    }
  }

  let plan = resume.plan;
  try {
    if (!plan) {
      await handle.setProgress(15, 'plan');
      const rawPlan = await callAiWithRetry(
        ai,
        {
          userId,
          purpose: GUIDE_PLAN_PURPOSE,
          projectId,
        },
        {
          schema: guidePlanSchema,
          system: buildGuidePlanSystemPrompt({
            locale,
            experience: profile.experience,
          }),
          parts: [
            {
              kind: 'text',
              text: buildGuidePlanUserPrompt({
                locale,
                experience: profile.experience,
                userHistory: userHistoryText,
                farmDesign: farmDesign.text,
                product,
                project: {
                  title: projectRow.title,
                  goal: projectRow.goal,
                  kind: projectRow.kind,
                  categorySlug: projectRow.categorySlug,
                },
                measurements: existingMeasurements,
                risk,
                country: profile.country,
                units: profile.units,
                passages,
                doubt,
              }),
            },
          ],
          tier: 'main',
          maxOutputTokens: 4096,
        },
        'plan',
        'plan',
        projectId,
      );
      plan = normalizePlan(rawPlan);
      resume.plan = plan;
      resume.planPassages = passages;
      resumeDirty = true;
    }

    await handle.setProgress(28, 'facts');
    let facts: FactView[];
    if (resume.factsDone) {
      facts = await loadEffectiveFacts(db, projectId, docs, doubt);
    } else {
      await extractFacts(
        {
          id: projectId,
          userId,
          title: projectRow.title,
          goal: projectRow.goal,
          categorySlug: projectRow.categorySlug,
          product,
        },
        plan.topics,
        docsForFacts.map((doc) => doc.id),
        {
          db,
          ai,
          userId,
          product,
          models: product?.model ? [product.model] : undefined,
          limitPerTopic: 5,
        },
      );
      facts = await loadEffectiveFacts(db, projectId, docs, doubt);
      resume.factsDone = true;
      resumeDirty = true;
    }
    const measurements = await loadGuideMeasurements(db, projectId);
    const allowed = allowedNumbersForGuide(
      facts,
      measurements,
      projectRow,
      farmAllowed,
    );

    await handle.setProgress(38, 'facts');
    await handle.setProgress(42, 'write');

    if (!resume.partA) {
      const raw = await callAiWithRetry(
        ai,
        {
          userId,
          purpose: GUIDE_WRITE_PURPOSE,
          projectId,
        },
        {
          schema: guideWriteResponseSchema,
          system: buildGuideWriteSystemPrompt({
            locale,
            experience: profile.experience,
          }),
          parts: [
            {
              kind: 'text',
              text: buildGuideWriteUserPrompt({
                locale,
                experience: profile.experience,
                userHistory: userHistoryText,
                farmDesign: farmDesign.text,
                part: 'a',
                product,
                project: {
                  title: projectRow.title,
                  goal: projectRow.goal,
                  kind: projectRow.kind,
                  categorySlug: projectRow.categorySlug,
                },
                measurements,
                risk,
                country: profile.country,
                units: profile.units,
                facts,
                plan,
                doubt,
                fresh: payload.fresh === true,
              }),
            },
          ],
          tier: 'main',
          maxOutputTokens: 6144,
        },
        'write',
        'a',
        projectId,
      );
      resume.partA = normalizePartA(raw);
      resumeDirty = true;
    }
    await handle.setProgress(50, 'write');

    if (!resume.partB) {
      const raw = await callAiWithRetry(
        ai,
        {
          userId,
          purpose: GUIDE_WRITE_PURPOSE,
          projectId,
        },
        {
          schema: guideWriteResponseSchema,
          system: buildGuideWriteSystemPrompt({
            locale,
            experience: profile.experience,
          }),
          parts: [
            {
              kind: 'text',
              text: buildGuideWriteUserPrompt({
                locale,
                experience: profile.experience,
                userHistory: userHistoryText,
                farmDesign: farmDesign.text,
                part: 'b',
                product,
                project: {
                  title: projectRow.title,
                  goal: projectRow.goal,
                  kind: projectRow.kind,
                  categorySlug: projectRow.categorySlug,
                },
                measurements,
                risk,
                country: profile.country,
                units: profile.units,
                facts,
                plan,
                doubt,
                fresh: payload.fresh === true,
              }),
            },
          ],
          tier: 'main',
          maxOutputTokens: 6144,
        },
        'write',
        'b',
        projectId,
      );
      resume.partB = normalizePartB(raw);
      resumeDirty = true;
    }
    await handle.setProgress(58, 'write');

    resume.stepBatches = resume.stepBatches ?? {};
    const totalPlannedSteps = plan.steps.length;
    const batchCount = Math.max(
      1,
      Math.ceil(totalPlannedSteps / GUIDE_STEPS_PER_WRITE_CALL),
    );
    const allSteps: GuideStep[] = [];
    for (let batchIndex = 0; batchIndex < batchCount; batchIndex += 1) {
      const batchKey = String(batchIndex);
      const start = batchIndex * GUIDE_STEPS_PER_WRITE_CALL;
      const end = Math.min(
        totalPlannedSteps,
        start + GUIDE_STEPS_PER_WRITE_CALL,
      );
      const existingBatch = resume.stepBatches[batchKey];
      if (existingBatch) {
        allSteps.push(...existingBatch);
        continue;
      }
      const earlierTitles = allSteps.map((step) => step.title);
      const raw = await callAiWithRetry(
        ai,
        {
          userId,
          purpose: GUIDE_WRITE_PURPOSE,
          projectId,
        },
        {
          schema: guideWriteResponseSchema,
          system: buildGuideWriteSystemPrompt({
            locale,
            experience: profile.experience,
          }),
          parts: [
            {
              kind: 'text',
              text: buildGuideWriteUserPrompt({
                locale,
                experience: profile.experience,
                userHistory: userHistoryText,
                farmDesign: farmDesign.text,
                part: 'c',
                product,
                project: {
                  title: projectRow.title,
                  goal: projectRow.goal,
                  kind: projectRow.kind,
                  categorySlug: projectRow.categorySlug,
                },
                measurements,
                risk,
                country: profile.country,
                units: profile.units,
                facts,
                plan,
                tools: resume.partB.tools,
                materials: resume.partB.materials,
                earlierStepTitles: earlierTitles,
                stepRange: { start, end },
                batchIndex,
                batchCount,
                doubt,
                fresh: payload.fresh === true,
              }),
            },
          ],
          tier: 'main',
          maxOutputTokens: 8192,
        },
        'write',
        `c:${batchIndex + 1}`,
        projectId,
      );
      let steps = normalizeSteps(raw);
      const expectedCount =
        totalPlannedSteps > 0
          ? Math.max(0, end - start)
          : GUIDE_STEPS_PER_WRITE_CALL;
      if (expectedCount > 0 && steps.length > expectedCount) {
        steps = steps.slice(0, expectedCount);
      }
      if (expectedCount > 0 && steps.length > GUIDE_STEPS_PER_WRITE_CALL) {
        steps = steps.slice(0, GUIDE_STEPS_PER_WRITE_CALL);
      }
      resume.stepBatches[batchKey] = steps;
      resumeDirty = true;
      allSteps.push(...steps);
      await handle.setProgress(
        Math.min(72, 58 + Math.round(((batchIndex + 1) / batchCount) * 14)),
        'write',
      );
    }
    const stepsForWrite = allSteps;
    if (!resume.partD) {
      const raw = await callAiWithRetry(
        ai,
        {
          userId,
          purpose: GUIDE_WRITE_PURPOSE,
          projectId,
        },
        {
          schema: guideWriteResponseSchema,
          system: buildGuideWriteSystemPrompt({
            locale,
            experience: profile.experience,
          }),
          parts: [
            {
              kind: 'text',
              text: buildGuideWriteUserPrompt({
                locale,
                experience: profile.experience,
                userHistory: userHistoryText,
                farmDesign: farmDesign.text,
                part: 'd',
                product,
                project: {
                  title: projectRow.title,
                  goal: projectRow.goal,
                  kind: projectRow.kind,
                  categorySlug: projectRow.categorySlug,
                },
                measurements,
                risk,
                country: profile.country,
                units: profile.units,
                facts,
                plan,
                tools: resume.partB.tools,
                materials: resume.partB.materials,
                earlierStepTitles: stepsForWrite.map((step) => step.title),
                doubt,
                fresh: payload.fresh === true,
              }),
            },
          ],
          tier: 'main',
          maxOutputTokens: 6144,
        },
        'write',
        'd',
        projectId,
      );
      resume.partD = normalizePartD(raw);
      resumeDirty = true;
    }
    await handle.setProgress(78, 'write');

    const assembledSkeleton = guideContentSchema.parse({
      overview: resume.partA.overview,
      tools: resume.partB.tools,
      materials: resume.partB.materials,
      preparation: resume.partA.preparation,
      steps: stepsForWrite,
      troubleshooting: resume.partD.troubleshooting,
      finalCheck: resume.partD.finalCheck,
      emergency: resume.partA.emergency,
      sources: [],
    });
    let content = ensureUniqueGuideKeys(assembledSkeleton);
    if (doubt) {
      content = applyDoubtLimitation(content, locale);
    }

    await handle.setProgress(84, 'check');
    const extraChecks: Record<string, unknown> = {};
    if (resume.reuseFailed) {
      extraChecks.reuseFailed = true;
      extraChecks.reuseFailedReason = resume.reuseFailedReason ?? 'reuse_failed';
    }
    const checkResult = await runCheckStage({
      content,
      risk,
      riskLevel,
      locale,
      facts,
      measurements,
      passages,
      documents: docs,
      allowed,
      topics: plan.topics,
      ai,
      userId,
      projectId,
      doubt,
      extraChecks,
    });
    content = checkResult.content;

    await handle.setProgress(93, 'save');
    await riskForGuideJob(projectId, handle.jobId, riskOpts, risk);
    const saved = await saveGuideVersionInternal(projectId, content, 'generated', {
      db,
      ai,
      locale,
      riskLevel,
      checks: checkResult.checks as unknown as Record<string, unknown>,
    });
    void resumeDirty;
    await handle.setProgress(100, 'save');
    logEvent('info', 'guide.generated', {
      projectId,
      guideId: saved.id,
      version: saved.version,
      doubt,
    });
    return {
      guideId: saved.id,
      projectId,
      version: saved.version,
      status: 'ready',
      checks: saved.checks,
    };
  } catch (error) {
    if (error instanceof StageFailure) {
      const errorCode = isAppError(error.causeError)
        ? error.causeError.code
        : 'ai_failed';
      await persistFailedGuide({
        db,
        projectId,
        locale,
        riskLevel,
        resume,
        failedStage: error.stage,
        failedPart: error.part,
        errorCode,
        existingRowId: failedRow?.id ?? null,
      }).catch((persistError) => {
        logEvent('error', 'guide.failed_save_failed', {
          projectId,
          reason: persistError instanceof Error ? persistError.name : 'unknown',
        });
      });
      await refundJobCharges(handle.jobId, { db });
      logEvent('error', 'guide.failed', {
        projectId,
        stage: error.stage,
        part: error.part,
        errorCode,
      });
      if (isAppError(error.causeError)) {
        throw error.causeError;
      }
      throw new AppError('ai_failed', 502, {
        stage: error.stage,
        part: error.part,
      });
    }
    throw error;
  }
}

export function registerGuideJobs(): void {
  registerJob(
    GUIDE_JOB_TYPE,
    guideJobPayloadSchema,
    async (payload, handle) =>
      runGuideJob(payload, handle, getGuideJobDeps()),
  );
}

export async function runGuideJob(
  payload: GuideJobPayload,
  handle: JobHandle,
  opts: GuideServiceOptions = {},
): Promise<GuideJobResult> {
  const parsed = guideJobPayloadSchema.parse(payload);
  return executeGuideGeneration(handle.userId, parsed, handle, opts);
}

export async function generateGuide(
  userId: string,
  projectId: string,
  options: RequestGuideOptions & GuideServiceOptions = {},
): Promise<GuideJobResult> {
  const rateDb = options.db ?? (await getDb());
  await enforceRateLimit(
    getGuideRequestRateLimitKey(userId),
    GUIDE_RATE_LIMIT,
    GUIDE_RATE_WINDOW_SECONDS,
    { db: rateDb, now: options.now },
  );
  const handle: JobHandle = {
    jobId: 'direct',
    userId,
    setProgress: async () => {},
  };
  return executeGuideGeneration(
    userId,
    { projectId, fresh: options.fresh, resumeGuideId: options.resumeGuideId },
    handle,
    options,
  );
}

export const runGuideGeneration = generateGuide;
export const runGuide = generateGuide;

function normalizeSaveOptions(
  optionsInput: GuideServiceOptions | Db | null | undefined,
): GuideServiceOptions {
  if (isDbLike(optionsInput)) {
    return { db: optionsInput };
  }
  return optionsInput ?? {};
}

function guideValuesEqual(a: unknown, b: unknown): boolean {
  if (a === b) {
    return true;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return (
      a.length === b.length &&
      a.every((value, index) => guideValuesEqual(value, b[index]))
    );
  }
  if (
    typeof a === 'object' &&
    a !== null &&
    typeof b === 'object' &&
    b !== null &&
    !Array.isArray(a) &&
    !Array.isArray(b)
  ) {
    const aRecord = a as Record<string, unknown>;
    const bRecord = b as Record<string, unknown>;
    const aKeys = Object.keys(aRecord).filter(
      (key) => aRecord[key] !== undefined,
    );
    const bKeys = Object.keys(bRecord).filter(
      (key) => bRecord[key] !== undefined,
    );
    if (aKeys.length !== bKeys.length) {
      return false;
    }
    return aKeys.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(bRecord, key) &&
        guideValuesEqual(aRecord[key], bRecord[key]),
    );
  }
  return false;
}

async function copyProgressForUnchangedGuideItems(
  db: Db,
  input: {
    projectId: string;
    newGuideId: string;
    oldGuideId: string;
    oldContent: GuideContent;
    newContent: GuideContent;
    now: Date;
  },
): Promise<void> {
  const oldStepByKey = new Map(
    input.oldContent.steps.map((step) => [step.key, step]),
  );
  const newStepByKey = new Map(
    input.newContent.steps.map((step) => [step.key, step]),
  );
  const unchangedStepKeys = new Set<string>();
  for (const [key, oldStep] of oldStepByKey) {
    const newStep = newStepByKey.get(key);
    if (newStep && guideValuesEqual(oldStep, newStep)) {
      unchangedStepKeys.add(key);
    }
  }

  const oldProgressRows = await db
    .select()
    .from(guideProgress)
    .where(
      and(
        eq(guideProgress.projectId, input.projectId),
        eq(guideProgress.guideId, input.oldGuideId),
      ),
    );
  for (const row of oldProgressRows) {
    if (!unchangedStepKeys.has(row.stepKey)) {
      continue;
    }
    await db
      .insert(guideProgress)
      .values({
        id: crypto.randomUUID(),
        projectId: input.projectId,
        guideId: input.newGuideId,
        stepKey: row.stepKey,
        status: row.status,
        note: row.note,
        completedAt: row.completedAt,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })
      .onConflictDoNothing();
  }

  const oldToolByKey = new Map(
    input.oldContent.tools.map((tool) => [tool.key, tool]),
  );
  const newToolByKey = new Map(
    input.newContent.tools.map((tool) => [tool.key, tool]),
  );
  const oldMaterialByKey = new Map(
    input.oldContent.materials.map((material) => [material.key, material]),
  );
  const newMaterialByKey = new Map(
    input.newContent.materials.map((material) => [material.key, material]),
  );
  const oldChecklistRows = await db
    .select()
    .from(checklistItems)
    .where(
      and(
        eq(checklistItems.projectId, input.projectId),
        eq(checklistItems.guideId, input.oldGuideId),
      ),
    );
  for (const row of oldChecklistRows) {
    let keep = false;
    if (row.kind === 'inspection') {
      keep = unchangedStepKeys.has(row.itemKey);
    } else if (row.kind === 'tool') {
      const oldTool = oldToolByKey.get(row.itemKey);
      const newTool = newToolByKey.get(row.itemKey);
      keep = Boolean(oldTool && newTool && guideValuesEqual(oldTool, newTool));
    } else if (row.kind === 'material') {
      const oldMaterial = oldMaterialByKey.get(row.itemKey);
      const newMaterial = newMaterialByKey.get(row.itemKey);
      keep = Boolean(
        oldMaterial &&
          newMaterial &&
          guideValuesEqual(oldMaterial, newMaterial),
      );
    }
    if (!keep) {
      continue;
    }
    await db
      .insert(checklistItems)
      .values({
        id: crypto.randomUUID(),
        projectId: input.projectId,
        guideId: input.newGuideId,
        kind: row.kind,
        itemKey: row.itemKey,
        checked: row.checked,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })
      .onConflictDoNothing();
  }
  void input.now;
}

async function saveGuideVersionInternalUnlocked(
  projectId: string,
  content: GuideContent,
  reason: string,
  options: {
    db?: Db;
    ai?: Ai;
    locale?: LocaleCode;
    riskLevel?: RiskLevel;
    checks?: Record<string, unknown>;
    keepProgress?: boolean;
  } = {},
): Promise<GuideView> {
  const db = options.db ?? (await getDb());
  const [projectRow] = await db
    .select({
      id: projects.id,
      userId: projects.userId,
      activeGuideId: projects.activeGuideId,
    })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);
  if (!projectRow) {
    throw new AppError('not_found', 404);
  }
  const previousActiveGuideId = projectRow.activeGuideId;
  let locale = options.locale;
  if (!locale) {
    const [profile] = await db
      .select({ locale: userProfiles.locale })
      .from(userProfiles)
      .where(eq(userProfiles.userId, projectRow.userId))
      .limit(1);
    locale = profile?.locale === 'ar' ? 'ar' : 'en';
  }
  let riskLevel = options.riskLevel;
  if (!riskLevel) {
    riskLevel = (await getRiskLevelNow(projectId, db)) ?? 'low';
  }
  const parsedContent = guideContentSchema.parse(content);
  const [latest] = await db
    .select({ version: guides.version })
    .from(guides)
    .where(eq(guides.projectId, projectId))
    .orderBy(desc(guides.version))
    .limit(1);
  const version = (latest?.version ?? 0) + 1;
  const id = crypto.randomUUID();
  const now = new Date();
  const checks = options.checks ?? {};
  const [inserted] = await db
    .insert(guides)
    .values({
      id,
      projectId,
      version,
      locale,
      content: parsedContent as unknown as Record<string, unknown>,
      riskLevel,
      status: 'ready',
      trust: 'general_ai',
      checks,
      createdAt: now,
      updatedAt: now,
    })
    .returning();
  if (!inserted) {
    throw new AppError('internal', 500);
  }
  await db
    .update(projects)
    .set({ activeGuideId: id, updatedAt: now })
    .where(eq(projects.id, projectId));

  if (
    options.keepProgress === true &&
    previousActiveGuideId &&
    previousActiveGuideId !== id
  ) {
    try {
      const [oldGuideRow] = await db
        .select()
        .from(guides)
        .where(
          and(
            eq(guides.id, previousActiveGuideId),
            eq(guides.projectId, projectId),
          ),
        )
        .limit(1);
      if (oldGuideRow) {
        const oldContent = parseStoredGuideContent(oldGuideRow.content);
        await copyProgressForUnchangedGuideItems(db, {
          projectId,
          newGuideId: id,
          oldGuideId: previousActiveGuideId,
          oldContent,
          newContent: parsedContent,
          now,
        });
      }
    } catch (error) {
      logEvent('warn', 'guide.keep_progress_failed', {
        projectId,
        guideId: id,
        reason: isAppError(error) ? error.code : 'unknown',
      });
    }
  }

  try {
    await logProjectEvent(
      projectId,
      'guide_created' as ProjectEventType,
      {
        guideId: id,
        version,
        reason,
      },
      { db },
    );
  } catch (error) {
    logEvent('warn', 'guide.event_failed', {
      projectId,
      guideId: id,
      reason: isAppError(error) ? error.code : 'unknown',
    });
  }

  for (const listener of [...guideReadyListeners]) {
    try {
      await listener(id, {
        db,
        ai: options.ai,
        userId: projectRow.userId,
        projectId,
      });
    } catch (error) {
      logEvent('warn', 'guide.listener_failed', {
        guideId: id,
        reason: error instanceof Error ? error.name : 'unknown',
      });
    }
  }

  return toGuideView(inserted);
}

async function saveGuideVersionInternal(
  projectId: string,
  content: GuideContent,
  reason: string,
  options: {
    db?: Db;
    ai?: Ai;
    locale?: LocaleCode;
    riskLevel?: RiskLevel;
    checks?: Record<string, unknown>;
    keepProgress?: boolean;
  } = {},
): Promise<GuideView> {
  return withGuideVersionLock(projectId, () =>
    saveGuideVersionInternalUnlocked(projectId, content, reason, options),
  );
}

export async function saveGuideVersion(
  projectId: string,
  content: GuideContent,
  reason: string,
  optionsInput?: GuideServiceOptions | Db | null,
): Promise<GuideView> {
  const options = normalizeSaveOptions(optionsInput);
  const reasonText =
    typeof reason === 'string' && reason.trim().length > 0
      ? reason.trim()
      : 'generated';
  return saveGuideVersionInternal(projectId, content, reasonText, {
    db: options.db,
    ai: options.ai,
    locale: options.locale,
    riskLevel: options.riskLevel,
    checks: options.checks,
    keepProgress: options.keepProgress === true,
  });
}

export function getGuideRequestRateLimitKey(userId: string): string {
  return getUserRateLimitKey('guides', userId);
}

export async function requestGuide(
  userId: string,
  projectId: string,
  options: RequestGuideOptions = {},
  extraOptions: GuideServiceOptions = {},
): Promise<{ jobId: string }> {
  const opts: GuideServiceOptions = {
    ...extraOptions,
    ...(options.db ? { db: options.db } : {}),
    ...(options.ai ? { ai: options.ai } : {}),
    ...(options.aiStatusOverride
      ? { aiStatusOverride: options.aiStatusOverride }
      : {}),
  };
  const db = opts.db ?? (await getDb());
  const projectRow = await requireOwnedProjectRow(db, userId, projectId);
  const product = await getConfirmedProduct(userId, projectId, { db });
  const kindCanSkipIdentification =
    projectRow.kind === 'build' ||
    projectRow.kind === 'grow' ||
    projectRow.kind === 'create';
  if (!product) {
    if (!kindCanSkipIdentification) {
      throw conflictMissing('identification_required', 'confirmed_identification');
    }
    if (!enoughDescription(projectRow.goal)) {
      throw conflictMissing('description_required', 'description');
    }
  }
  const risk = await getCurrentRisk(projectId, { db, ai: opts.ai });
  if (!risk) {
    throw conflictMissing('risk_assessment_required', 'risk_assessment');
  }
  if (risk.level === 'high') {
    const confirmed = await isSafetyConfirmed(projectId, db);
    if (!confirmed) {
      throw safetyNotConfirmed();
    }
  }
  assertAiAvailable(opts);
  await enforceRateLimit(
    getGuideRequestRateLimitKey(userId),
    GUIDE_RATE_LIMIT,
    GUIDE_RATE_WINDOW_SECONDS,
    { db },
  );
  setGuideJobDepsForTests({
    db: opts.db,
    ai: opts.ai,
    aiStatusOverride: opts.aiStatusOverride,
  });
  registerGuideJobs();

  const latestFailed = await findLatestFailedGuide(db, projectId);
  const payload: GuideJobPayload = {
    projectId,
    ...(options.fresh === true ? { fresh: true } : {}),
    ...(latestFailed ? { resumeGuideId: latestFailed.id } : {}),
  };
  const jobId = await db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const id = await enqueueJob(GUIDE_JOB_TYPE, userId, payload, {
      dedupeKey: projectId,
      projectId,
      db: txDb,
    });
    await consume(userId, 'guides', 1, {
      db: txDb,
      jobId: id,
      now: options.now ?? opts.now,
    });
    return id;
  });
  return { jobId };
}

export async function getGuideState(
  userId: string,
  projectId: string,
  opts: { db?: Db } = {},
): Promise<GuideState> {
  const db = opts.db ?? (await getDb());
  const projectRow = await requireOwnedProjectRow(db, userId, projectId);
  const rows = await db
    .select()
    .from(guides)
    .where(eq(guides.projectId, projectId))
    .orderBy(desc(guides.version), desc(guides.createdAt));
  const views = rows.map((row) => toGuideView(row));
  const active =
    projectRow.activeGuideId !== null
      ? views.find((view) => view.id === projectRow.activeGuideId) ??
        (await getActiveGuide(userId, projectId, { db }))
      : null;
  return {
    guide: active,
    activeGuide: active,
    latest: views[0] ?? null,
    guides: views,
  };
}

export async function exportGuides(
  userId: string,
  optionsInput?: { db?: Db } | Db,
): Promise<
  Array<{
    id: string;
    projectId: string;
    projectTitle: string;
    version: number;
    locale: LocaleCode;
    content: GuideContent;
    riskLevel: RiskLevel;
    status: string;
    trust: string;
    checks: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
  }>
> {
  const options = isDbLike(optionsInput)
    ? { db: optionsInput }
    : (optionsInput ?? {});
  const db = options.db ?? (await getDb());
  const rows = await db
    .select({
      guide: guides,
      projectTitle: projects.title,
    })
    .from(guides)
    .innerJoin(projects, eq(guides.projectId, projects.id))
    .where(eq(projects.userId, userId))
    .orderBy(asc(guides.projectId), asc(guides.version));
  return rows.map(({ guide, projectTitle }) => ({
    id: guide.id,
    projectId: guide.projectId,
    projectTitle,
    version: guide.version,
    locale: guide.locale,
    content: parseStoredGuideContent(guide.content),
    riskLevel: guide.riskLevel,
    status: guide.status,
    trust: guide.trust,
    checks:
      isRecord(guide.checks) ? guide.checks : ({} as Record<string, unknown>),
    createdAt: guide.createdAt.toISOString(),
    updatedAt: guide.updatedAt.toISOString(),
  }));
}
