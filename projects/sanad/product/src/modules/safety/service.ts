import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, isNull } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  checklistItems,
  projectEvents,
  projects,
  userProfiles,
  type RiskLevel,
} from '@/db/schema';
import { AppError } from '@/lib/errors';
import { RISK_LEVELS } from '@/lib/trust';
import type { Ai } from '@/server/ai';
import { logEvent } from '@/server/log';
import { localizedFromText, normalizeStringArray } from './ai-answer';
import { askAiAboutRisk, type SafetyServiceOptions } from './ask-ai';
import { buildAssessment } from './build-assessment';
import { readJobText } from './job-text';
import {
  emergencyLocalized,
  evaluateRules,
  getEmergencyInfo,
  maxRiskLevel,
} from './rules';
import type {
  LocalizedText,
  RiskAssessment,
  RiskReason,
  RiskRequirement,
  SafetyChecklistState,
  SafetyHazard,
  SafetyProjectInput,
  SafetyProductInput,
} from './types';

export {
  SAFETY_ASSESS_RATE_LIMIT,
  SAFETY_ASSESS_RATE_WINDOW_SECONDS,
  getSafetyAssessRateLimitKey,
  type SafetyServiceOptions,
} from './ask-ai';
export {
  EMERGENCY_DATA,
  SAFETY_RULES,
  assessText,
  combineLevels,
  emergencyLocalized,
  evaluateRules,
  getEmergencyInfo,
  getSafetyRule,
  matchRules,
  maxRiskLevel,
  normalizeSafetyText,
  riskLevelRank,
} from './rules';
export { RISK_LEVEL_ORDER } from './types';
export type {
  EmergencyAction,
  EmergencyActionKey,
  EmergencyCountryEntry,
  EmergencyFile,
  EmergencyInfo,
  EmergencyNumberSet,
  EmergencySource,
  LocalizedText,
  RiskAssessment,
  RiskLevel,
  RiskReason,
  RiskRequirement,
  RuleMatch,
  SafetyChecklistState,
  SafetyHazard,
  SafetyProjectInput,
  SafetyProductInput,
  SafetyRule,
  SafetyRuleEvaluation,
  SafetyRulesFile,
} from './types';

const RISK_EVENT_TYPE = 'risk_assessed';
// How often a job that changes while the AI looks at it is judged again.
const MAX_ASSESS_ATTEMPTS = 3;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDbLike(value: unknown): value is Db {
  return (
    isRecord(value) &&
    typeof value.select === 'function' &&
    typeof value.insert === 'function' &&
    typeof value.update === 'function' &&
    typeof value.delete === 'function'
  );
}

function isOptionsLike(value: unknown): value is SafetyServiceOptions {
  return isRecord(value) && ('db' in value || 'ai' in value);
}

function normalizeServiceOptions(value: unknown): SafetyServiceOptions {
  if (isDbLike(value)) {
    return { db: value };
  }
  if (isOptionsLike(value)) {
    const result: SafetyServiceOptions = {};
    if (isDbLike(value.db)) {
      result.db = value.db;
    }
    if (isRecord(value.ai) && typeof value.ai.generate === 'function') {
      result.ai = value.ai as unknown as Ai;
    }
    return result;
  }
  return {};
}

function collectProductText(value: unknown, seen: Set<unknown>, depth = 0): string {
  if (value === null || value === undefined || depth > 6) {
    return '';
  }
  if (typeof value === 'string') {
    return value.trim();
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (typeof value !== 'object') {
    return '';
  }
  if (seen.has(value)) {
    return '';
  }
  seen.add(value);
  if (Array.isArray(value)) {
    return value
      .map((item) => collectProductText(item, seen, depth + 1))
      .filter((part) => part.length > 0)
      .join('\n');
  }
  const record = value as Record<string, unknown>;
  const preferredKeys = [
    'name',
    'title',
    'model',
    'models',
    'brand',
    'manufacturer',
    'product',
    'type',
    'category',
    'description',
    'goal',
    'confirmed',
    'result',
  ];
  const parts: string[] = [];
  for (const key of preferredKeys) {
    if (key in record) {
      const text = collectProductText(record[key], seen, depth + 1);
      if (text.length > 0) {
        parts.push(text);
      }
    }
  }
  if (parts.length === 0) {
    for (const item of Object.values(record)) {
      const text = collectProductText(item, seen, depth + 1);
      if (text.length > 0) {
        parts.push(text);
      }
    }
  }
  return parts.join('\n');
}

function toLocalized(value: unknown, fallback: LocalizedText): LocalizedText {
  if (typeof value === 'string' && value.trim().length > 0) {
    return localizedFromText(value, fallback);
  }
  if (isRecord(value)) {
    const en = typeof value.en === 'string' ? value.en : '';
    const ar = typeof value.ar === 'string' ? value.ar : en;
    if (en.trim().length > 0 || ar.trim().length > 0) {
      return { en: en || ar, ar: ar || en };
    }
  }
  return fallback;
}

type AssessmentArgs = {
  projectInput: SafetyProjectInput | string;
  productInput: unknown;
  extraText: string;
  opts: SafetyServiceOptions;
};

function parseAssessArguments(
  projectInput: SafetyProjectInput | string,
  productInput?: unknown,
  extraTextInput?: unknown,
  optionsInput?: unknown,
): AssessmentArgs {
  let product: unknown = productInput;
  let extraText = '';
  let opts: SafetyServiceOptions = {};

  if (isOptionsLike(productInput) || isDbLike(productInput)) {
    // assessRisk(project, { db, ai }) form.
    if (extraTextInput === undefined) {
      opts = normalizeServiceOptions(productInput);
      product = undefined;
    } else if (typeof extraTextInput === 'string') {
      extraText = extraTextInput;
      product = undefined;
      opts = normalizeServiceOptions(productInput);
    } else {
      opts = normalizeServiceOptions(productInput);
      product = undefined;
    }
  } else if (typeof extraTextInput === 'string') {
    extraText = extraTextInput;
  } else if (isOptionsLike(extraTextInput) || isDbLike(extraTextInput)) {
    opts = normalizeServiceOptions(extraTextInput);
  } else if (extraTextInput !== undefined && extraTextInput !== null) {
    extraText = collectProductText(extraTextInput, new Set<unknown>());
  }

  if (optionsInput !== undefined && optionsInput !== null) {
    opts = normalizeServiceOptions(optionsInput);
  }

  return {
    projectInput,
    productInput: product,
    extraText,
    opts,
  };
}

async function loadProjectOwnerCountry(
  db: Db,
  userId: string | null,
): Promise<string | null> {
  if (!userId) {
    return null;
  }
  const [row] = await db
    .select({ country: userProfiles.country })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  const value = row?.country?.trim().toUpperCase() ?? '';
  return value.length > 0 ? value : null;
}

async function resolveProjectForRisk(
  db: Db,
  input: SafetyProjectInput | string,
): Promise<{
  project: {
    id: string;
    userId: string | null;
    title: string | null;
    goal: string | null;
    categorySlug: string | null;
  };
  persisted: boolean;
}> {
  if (typeof input === 'string') {
    const [row] = await db
      .select({
        id: projects.id,
        userId: projects.userId,
        title: projects.title,
        goal: projects.goal,
        categorySlug: projects.categorySlug,
      })
      .from(projects)
      .where(eq(projects.id, input))
      .limit(1);
    if (!row) {
      throw new AppError('not_found', 404);
    }
    return { project: row, persisted: true };
  }

  const [row] = await db
    .select({
      id: projects.id,
      userId: projects.userId,
      title: projects.title,
      goal: projects.goal,
      categorySlug: projects.categorySlug,
    })
    .from(projects)
    .where(eq(projects.id, input.id))
    .limit(1);

  if (row) {
    return { project: row, persisted: true };
  }

  return {
    project: {
      id: input.id,
      userId: input.userId ?? null,
      title: input.title ?? null,
      goal: input.goal ?? null,
      categorySlug: input.categorySlug ?? null,
    },
    persisted: false,
  };
}

function storedAssessmentToData(assessment: RiskAssessment): Record<string, unknown> {
  return {
    kind: 'risk_assessment',
    version: 1,
    projectId: assessment.projectId,
    level: assessment.level,
    ruleLevel: assessment.ruleLevel,
    aiLevel: assessment.aiLevel,
    aiAvailable: assessment.aiAvailable,
    reasons: assessment.reasons,
    hazards: assessment.hazards,
    requirements: assessment.requirements,
    checklist: assessment.checklist,
    missingInformation: assessment.missingInformation,
    ruleIds: assessment.ruleIds,
    matchedRuleIds: assessment.matchedRuleIds,
    aiRuleIds: assessment.aiRuleIds ?? [],
    professional: assessment.professional,
    assessedAt: assessment.assessedAt,
    ...(assessment.basis ? { basis: assessment.basis } : {}),
  };
}

function parseStoredAssessment(
  projectId: string,
  data: unknown,
): RiskAssessment | null {
  if (!isRecord(data) || typeof data.level !== 'string') {
    return null;
  }
  if (!RISK_LEVELS.includes(data.level as RiskLevel)) {
    return null;
  }
  const level = data.level as RiskLevel;
  const requirementsRaw = Array.isArray(data.requirements)
    ? data.requirements
    : Array.isArray(data.checklist)
      ? data.checklist
      : [];
  const requirements: RiskRequirement[] = [];
  for (const raw of requirementsRaw) {
    if (!isRecord(raw)) {
      continue;
    }
    const itemKey = typeof raw.itemKey === 'string' ? raw.itemKey : '';
    if (!itemKey) {
      continue;
    }
    const text = toLocalized(raw.text, { en: itemKey, ar: itemKey });
    requirements.push({
      itemKey,
      ruleId: typeof raw.ruleId === 'string' ? raw.ruleId : null,
      text,
    });
  }

  const hazardsRaw = Array.isArray(data.hazards) ? data.hazards : [];
  const hazards: SafetyHazard[] = [];
  for (const raw of hazardsRaw) {
    if (!isRecord(raw)) {
      continue;
    }
    const id = typeof raw.id === 'string' ? raw.id : crypto.randomUUID();
    const source = raw.source === 'ai' ? 'ai' : 'rule';
    const ruleId = typeof raw.ruleId === 'string' ? raw.ruleId : null;
    const fallback = { en: '', ar: '' };
    const title = toLocalized(raw.title, fallback);
    const why = toLocalized(raw.why, title);
    const whatToDo = toLocalized(raw.whatToDo, why);
    const professional =
      raw.professional === null || raw.professional === undefined
        ? null
        : toLocalized(raw.professional, why);
    hazards.push({
      id,
      ruleId,
      source,
      title,
      why,
      whatToDo,
      professional,
    });
  }

  const reasonsRaw = Array.isArray(data.reasons) ? data.reasons : [];
  const reasons: RiskReason[] = [];
  for (const raw of reasonsRaw) {
    if (!isRecord(raw)) {
      continue;
    }
    const fallback = hazards[0]?.why ?? { en: '', ar: '' };
    reasons.push({
      ruleId: typeof raw.ruleId === 'string' ? raw.ruleId : null,
      source: raw.source === 'ai' ? 'ai' : 'rule',
      code: typeof raw.code === 'string' ? raw.code : undefined,
      text: toLocalized(raw.text, fallback),
    });
  }

  const aiLevelRaw = data.aiLevel;
  const aiLevel =
    typeof aiLevelRaw === 'string' && RISK_LEVELS.includes(aiLevelRaw as RiskLevel)
      ? (aiLevelRaw as RiskLevel)
      : null;
  const ruleLevelRaw = data.ruleLevel;
  const ruleLevel =
    typeof ruleLevelRaw === 'string' &&
    RISK_LEVELS.includes(ruleLevelRaw as RiskLevel)
      ? (ruleLevelRaw as RiskLevel)
      : level;

  const matchedRuleIds = normalizeStringArray(data.matchedRuleIds);
  const ruleIds = normalizeStringArray(data.ruleIds);
  // Results saved before this field existed do not say which rules the AI named.
  // Then every rule of an AI answer counts as named, so that none is lost.
  const aiRuleIds = Array.isArray(data.aiRuleIds)
    ? normalizeStringArray(data.aiRuleIds)
    : aiLevel
      ? matchedRuleIds
      : [];
  const missingInformation = normalizeStringArray(data.missingInformation);

  return {
    projectId,
    level,
    ruleLevel,
    aiLevel,
    aiAvailable: data.aiAvailable === true,
    reasons,
    hazards,
    requirements,
    checklist: requirements,
    missingInformation,
    ruleIds,
    matchedRuleIds,
    aiRuleIds,
    professional:
      data.professional === null || data.professional === undefined
        ? null
        : toLocalized(data.professional, hazards[0]?.why ?? { en: '', ar: '' }),
    assessedAt:
      typeof data.assessedAt === 'string'
        ? data.assessedAt
        : new Date().toISOString(),
    ...(typeof data.basis === 'string' ? { basis: data.basis } : {}),
  };
}

/**
 * Writes the boxes that this assessment needs. A box stays ticked only when
 * the job is still the one it was ticked for (`sameJob`); for a changed job
 * every box is asked again, also one with the same words.
 */
async function syncSafetyChecklist(
  db: Db,
  projectId: string,
  assessment: RiskAssessment,
  sameJob: boolean,
): Promise<void> {
  const existing = await db
    .select({
      itemKey: checklistItems.itemKey,
      checked: checklistItems.checked,
    })
    .from(checklistItems)
    .where(
      and(
        eq(checklistItems.projectId, projectId),
        eq(checklistItems.kind, 'safety'),
        isNull(checklistItems.guideId),
      ),
    );
  const previousChecked = new Map(
    existing.map((row) => [row.itemKey, row.checked]),
  );

  await db
    .delete(checklistItems)
    .where(
      and(
        eq(checklistItems.projectId, projectId),
        eq(checklistItems.kind, 'safety'),
        isNull(checklistItems.guideId),
      ),
    );

  if (assessment.level !== 'high' || assessment.requirements.length === 0) {
    return;
  }

  const now = new Date();
  await db.insert(checklistItems).values(
    assessment.requirements.map((requirement) => ({
      id: crypto.randomUUID(),
      projectId,
      guideId: null,
      kind: 'safety' as const,
      itemKey: requirement.itemKey,
      checked: sameJob && previousChecked.get(requirement.itemKey) === true,
      createdAt: now,
      updatedAt: now,
    })),
  );
}

async function saveAssessment(
  db: Db,
  assessment: RiskAssessment,
  earlier: RiskAssessment | null,
): Promise<void> {
  const { projectId } = assessment;
  const [latestEvent] = await db
    .select({ createdAt: projectEvents.createdAt })
    .from(projectEvents)
    .where(
      and(
        eq(projectEvents.projectId, projectId),
        eq(projectEvents.type, RISK_EVENT_TYPE),
      ),
    )
    .orderBy(desc(projectEvents.createdAt))
    .limit(1);
  const nowMs = Date.now();
  const eventTime =
    latestEvent && latestEvent.createdAt.getTime() >= nowMs
      ? new Date(latestEvent.createdAt.getTime() + 1)
      : new Date(nowMs);
  await db.insert(projectEvents).values({
    id: crypto.randomUUID(),
    projectId,
    type: RISK_EVENT_TYPE,
    data: storedAssessmentToData(assessment),
    createdAt: eventTime,
  });
  await syncSafetyChecklist(
    db,
    projectId,
    assessment,
    earlier?.basis !== undefined && earlier.basis === assessment.basis,
  );
}

/**
 * Judges a job. For a saved project this is always the whole job as it is now
 * (description, confirmed product, irrigation plan), plus any product or text
 * passed in. The result is saved only when the job is still the same after the
 * AI has answered; a changed job is judged again.
 */
export async function assessRisk(
  projectInput: SafetyProjectInput | string,
  productInput?: SafetyProductInput | SafetyServiceOptions | null,
  extraTextInput?: string | SafetyServiceOptions | null,
  optionsInput?: SafetyServiceOptions | Db | null,
): Promise<RiskAssessment> {
  const args = parseAssessArguments(
    projectInput,
    productInput,
    extraTextInput,
    optionsInput,
  );
  const db = args.opts.db ?? (await getDb());
  const { project, persisted } = await resolveProjectForRisk(
    db,
    args.projectInput,
  );
  const passedIn = [
    collectProductText(args.productInput, new Set<unknown>()),
    args.extraText,
  ];
  const ownerCountry = await loadProjectOwnerCountry(db, project.userId);

  const judge = async (
    jobText: string,
    basis: string | undefined,
  ): Promise<{
    build: (earlier: RiskAssessment | null) => RiskAssessment;
  }> => {
    const rawText = [jobText, ...passedIn]
      .filter((part) => part.trim().length > 0)
      .join('\n');
    const baseEvaluation = evaluateRules(rawText);
    const aiResult = await askAiAboutRisk(db, args.opts, project, rawText);
    return {
      build: (earlier) =>
        buildAssessment({
          projectId: project.id,
          rawText,
          baseEvaluation,
          aiResult,
          earlier: aiResult ? null : earlier,
          ownerCountry,
          basis,
        }),
    };
  };

  if (!persisted) {
    const { build } = await judge(
      [project.title ?? '', project.goal ?? '']
        .filter((part) => part.trim().length > 0)
        .join('\n'),
      undefined,
    );
    return build(null);
  }

  for (let attempt = 1; attempt <= MAX_ASSESS_ATTEMPTS; attempt += 1) {
    const job = await readJobText(db, project.id);
    if (!job) {
      throw new AppError('not_found', 404);
    }
    const { build } = await judge(job.text, job.basis);
    // The AI has answered (or not) by now, so no lock is held while waiting for
    // it. The project row is locked so that an assessment without the AI cannot
    // overwrite an AI answer that another request saves at the same moment.
    const saved = await db.transaction(async (transaction) => {
      const tx = transaction as unknown as Db;
      await tx
        .select({ id: projects.id })
        .from(projects)
        .where(eq(projects.id, project.id))
        .for('update');
      // A late answer about an earlier description, product or plan must not
      // replace what was judged on the present one.
      const present = await readJobText(tx, project.id);
      if (present?.basis !== job.basis) {
        return null;
      }
      const earlier = await getRisk(project.id, tx);
      const assessment = build(earlier);
      await saveAssessment(tx, assessment, earlier);
      return assessment;
    });
    if (saved) {
      return saved;
    }
    logEvent('info', 'safety.assess_job_changed', {
      projectId: project.id,
      attempt,
    });
  }
  throw new AppError('conflict', 409, {
    code: 'risk_assessment_required',
    detail: 'risk_assessment_required',
  });
}

const GLOBAL_ASSESSMENTS_KEY = '__sanadSafetyAssessments';

/** Assessments that are running now, shared by pages and routes. */
function runningAssessments(): Map<string, Promise<RiskAssessment>> {
  const store = globalThis as unknown as Record<
    string,
    Map<string, Promise<RiskAssessment>> | undefined
  >;
  return (store[GLOBAL_ASSESSMENTS_KEY] ??= new Map());
}

/**
 * The level of the job as it is now: the saved result when it was judged on
 * the present description, product and irrigation plan, otherwise a new
 * assessment. Requests for the same change share one assessment. May wait for
 * the AI, so never call it inside a transaction.
 */
export async function ensureCurrentRisk(
  projectId: string,
  optionsInput?: SafetyServiceOptions | Db,
): Promise<RiskAssessment> {
  const id = normalizeProjectId(projectId);
  const opts = normalizeServiceOptions(optionsInput);
  const db = opts.db ?? (await getDb());
  const job = await readJobText(db, id);
  if (!job) {
    throw new AppError('not_found', 404);
  }
  const running = runningAssessments();
  const key = `${id}:${job.basis}`;
  const other = running.get(key);
  if (other) {
    return other;
  }
  const assessment = (async () => {
    const saved = await getRisk(id, db);
    return saved?.basis === job.basis
      ? saved
      : assessRisk(id, null, null, opts);
  })().finally(() => running.delete(key));
  running.set(key, assessment);
  return assessment;
}

/** Like `ensureCurrentRisk`, but null for a project that was never assessed. */
export async function getCurrentRisk(
  projectId: string,
  optionsInput?: SafetyServiceOptions | Db,
): Promise<RiskAssessment | null> {
  const opts = normalizeServiceOptions(optionsInput);
  return (await getRisk(projectId, opts))
    ? ensureCurrentRisk(projectId, opts)
    : null;
}

/**
 * The level to use now where nobody can wait for the AI. A job that changed
 * since its assessment gets the higher of the saved level and what the written
 * rules say about it now, and at least "caution". Null when never assessed.
 */
export async function getRiskLevelNow(
  projectId: string,
  optionsInput?: { db?: Db } | Db,
): Promise<RiskLevel | null> {
  const opts = normalizeServiceOptions(optionsInput);
  const db = opts.db ?? (await getDb());
  const saved = await getRisk(projectId, db);
  if (!saved) {
    return null;
  }
  const job = await readJobText(db, normalizeProjectId(projectId));
  if (!job || job.basis === saved.basis) {
    return saved.level;
  }
  return maxRiskLevel(
    maxRiskLevel(saved.level, evaluateRules(job.text).level),
    'caution',
  );
}

function normalizeProjectId(projectId: string): string {
  return projectId.trim();
}

export async function getRisk(
  projectId: string,
  optionsInput?: { db?: Db } | Db,
): Promise<RiskAssessment | null> {
  const id = normalizeProjectId(projectId);
  if (!id) {
    return null;
  }
  const opts = normalizeServiceOptions(optionsInput);
  const db = opts.db ?? (await getDb());
  const [row] = await db
    .select({ data: projectEvents.data })
    .from(projectEvents)
    .where(
      and(
        eq(projectEvents.projectId, id),
        eq(projectEvents.type, RISK_EVENT_TYPE),
      ),
    )
    .orderBy(desc(projectEvents.createdAt), desc(projectEvents.id))
    .limit(1);
  if (!row) {
    return null;
  }
  return parseStoredAssessment(id, row.data);
}

export async function getSafetyChecklist(
  projectId: string,
  optionsInput?: { db?: Db } | Db,
): Promise<SafetyChecklistState[]> {
  const id = normalizeProjectId(projectId);
  if (!id) {
    return [];
  }
  const opts = normalizeServiceOptions(optionsInput);
  const db = opts.db ?? (await getDb());
  const rows = await db
    .select({
      itemKey: checklistItems.itemKey,
      checked: checklistItems.checked,
    })
    .from(checklistItems)
    .where(
      and(
        eq(checklistItems.projectId, id),
        eq(checklistItems.kind, 'safety'),
      ),
    )
    .orderBy(asc(checklistItems.createdAt), asc(checklistItems.itemKey));
  return rows;
}

export async function isSafetyConfirmed(
  projectId: string,
  optionsInput?: { db?: Db } | Db,
): Promise<boolean> {
  const opts = normalizeServiceOptions(optionsInput);
  const db = opts.db ?? (await getDb());
  const assessment = await getRisk(projectId, db);
  if (!assessment || assessment.level === 'professional_only') {
    return false;
  }
  // Boxes ticked, or a level found, for an earlier job confirm nothing.
  const job = await readJobText(db, normalizeProjectId(projectId));
  if (job?.basis !== assessment.basis) {
    return false;
  }
  if (assessment.level !== 'high') {
    return true;
  }
  const items = await getSafetyChecklist(projectId, db);
  if (items.length === 0) {
    return false;
  }
  return items.every((item) => item.checked);
}

export async function setSafetyChecklistItem(
  projectId: string,
  itemKey: string,
  checked: boolean,
  optionsInput?: { db?: Db } | Db,
): Promise<SafetyChecklistState> {
  const id = normalizeProjectId(projectId);
  const opts = normalizeServiceOptions(optionsInput);
  const db = opts.db ?? (await getDb());
  const [updated] = await db
    .update(checklistItems)
    .set({ checked, updatedAt: new Date() })
    .where(
      and(
        eq(checklistItems.projectId, id),
        eq(checklistItems.kind, 'safety'),
        eq(checklistItems.itemKey, itemKey),
      ),
    )
    .returning({
      itemKey: checklistItems.itemKey,
      checked: checklistItems.checked,
    });
  if (!updated) {
    throw new AppError('not_found', 404, { detail: 'safety_item_not_found' });
  }
  return updated;
}

export async function setSafetyChecklistItems(
  projectId: string,
  items: readonly SafetyChecklistState[],
  optionsInput?: { db?: Db } | Db,
): Promise<SafetyChecklistState[]> {
  for (const item of items) {
    await setSafetyChecklistItem(
      projectId,
      item.itemKey,
      item.checked,
      optionsInput,
    );
  }
  return getSafetyChecklist(projectId, optionsInput);
}

// Re-exported localised helper for any server consumer.
export function pickLocalizedText(
  text: LocalizedText | null | undefined,
  locale: 'en' | 'ar',
): string {
  if (!text) {
    return '';
  }
  return locale === 'ar' ? text.ar : text.en;
}

export function formatEmergencyNumber(
  country: string | null | undefined,
  locale: 'en' | 'ar',
): string {
  const info = getEmergencyInfo(country);
  return info.known && info.emergency
    ? info.emergency
    : emergencyLocalized(info.generalText, locale);
}
