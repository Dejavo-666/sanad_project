import 'server-only';
import crypto from 'node:crypto';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  farmDesigns,
  projects,
  userProfiles,
  type LocaleCode,
} from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import type { AllowedNumber } from '@/modules/claims/scan';
import { getRisk, assessRisk } from '@/modules/safety/service';
import { requestGuide } from '@/modules/guides/service';
import {
  aiStatus,
  createAi,
  getAi,
  type Ai,
  type AiStatus,
} from '@/server/ai';
import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
import { logEvent } from '@/server/log';
import { calculateFarmCostSheet } from './cost';
import { calculateDesign, designAllowedNumbers } from './design';
import {
  buildFarmPlanSystemPrompt,
  buildFarmPlanUserPrompt,
} from './prompts';
import {
  FARM_PLAN_JOB_TYPE,
  FARM_PLAN_PURPOSE,
  FARM_PROJECT_TYPES,
  farmPlanJobPayloadSchema,
  farmPlanRequestSchema,
  farmPlanSchema,
  type FarmCostSheetInput,
  type FarmCostSheetResult,
  type FarmDesignInput,
  type FarmDesignResult,
  type FarmDesignView,
  type FarmPlanJobPayload,
  type FarmPlanRequestBody,
  type FarmPlanResult,
  type FarmProjectType,
} from './types';

export { calculateDesign, designAllowedNumbers, calculateFarmCostSheet };
export type {
  FarmCostSheetInput,
  FarmCostSheetResult,
  FarmDesignFailure,
  FarmDesignInput,
  FarmDesignResult,
  FarmDesignSuccess,
  FarmDesignView,
} from './types';

export type FarmServiceOptions = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  skipSafetyCheck?: boolean;
};

export type FarmReadOptions = {
  db?: Db;
  userId?: string;
};

type FarmGlobalDeps = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
};

const FARM_JOB_DEPS_KEY = '__sanadFarmJobDeps__' as const;
type GlobalWithFarmDeps = typeof globalThis & {
  [FARM_JOB_DEPS_KEY]?: FarmGlobalDeps | null;
};

export function setFarmJobDepsForTests(deps: FarmGlobalDeps | null): void {
  const store = globalThis as GlobalWithFarmDeps;
  store[FARM_JOB_DEPS_KEY] = deps;
}

function getFarmJobDeps(): FarmGlobalDeps {
  const store = globalThis as GlobalWithFarmDeps;
  return store[FARM_JOB_DEPS_KEY] ?? {};
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDbLike(value: unknown): value is Db {
  return (
    isRecord(value) &&
    typeof value.select === 'function' &&
    typeof value.insert === 'function'
  );
}

function normalizeReadOptions(
  second?: string | FarmReadOptions | Db | null,
  third?: FarmReadOptions | Db | null,
): FarmReadOptions {
  let userId: string | undefined;
  let db: Db | undefined;
  if (typeof second === 'string') {
    userId = second;
  } else if (isDbLike(second)) {
    db = second;
  } else if (isRecord(second)) {
    if (typeof second.userId === 'string') {
      userId = second.userId;
    }
    if (isDbLike(second.db)) {
      db = second.db;
    }
  }
  if (isDbLike(third)) {
    db = third;
  } else if (isRecord(third) && isDbLike(third.db)) {
    db = third.db;
  }
  return { db, userId };
}

function normalizeServiceOptions(
  optionsInput?: FarmServiceOptions | Db | null,
): FarmServiceOptions {
  if (isDbLike(optionsInput)) {
    return { db: optionsInput };
  }
  return isRecord(optionsInput)
    ? (optionsInput as FarmServiceOptions)
    : {};
}

function toView(row: typeof farmDesigns.$inferSelect): FarmDesignView {
  const inputs = isRecord(row.inputs) ? row.inputs : {};
  const result = isRecord(row.result)
    ? (row.result as unknown as FarmDesignResult)
    : ({
        ok: false,
        feasible: false,
        trust: 'calculated',
        preliminary: true,
        requiresEngineerReview: true,
        schemaVersion: 1,
        notice: {
          key: 'result.preliminaryNotice',
          en: 'Preliminary design. Have it checked by an irrigation engineer before you buy or build',
          ar: 'تصميم أولي. يجب أن يراجعه مهندس ري قبل الشراء أو التنفيذ.',
        },
        inputs: { raw: inputs },
        errors: [],
        problems: [],
        warnings: [],
        assumptions: [],
        formulas: [],
      } as FarmDesignResult);
  return {
    id: row.id,
    projectId: row.projectId,
    version: row.version,
    inputs,
    result,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getFarmDesign(
  projectId: string,
  second?: string | FarmReadOptions | Db | null,
  third?: FarmReadOptions | Db | null,
): Promise<FarmDesignView | null> {
  const id = projectId.trim();
  if (!id) {
    return null;
  }
  const options = normalizeReadOptions(second, third);
  const db = options.db ?? (await getDb());
  if (options.userId) {
    const [projectRow] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(
        and(eq(projects.id, id), eq(projects.userId, options.userId)),
      )
      .limit(1);
    if (!projectRow) {
      throw new AppError('not_found', 404);
    }
  }
  const [row] = await db
    .select()
    .from(farmDesigns)
    .where(eq(farmDesigns.projectId, id))
    .orderBy(desc(farmDesigns.version), desc(farmDesigns.updatedAt))
    .limit(1);
  return row ? toView(row) : null;
}

export async function getFarmDesignResult(
  projectId: string,
  options?: FarmReadOptions | Db | null,
): Promise<FarmDesignResult | null> {
  const design = await getFarmDesign(projectId, options ?? null);
  return design ? design.result : null;
}

function unwrapInputs(raw: unknown): Record<string, unknown> {
  if (!isRecord(raw)) {
    return {};
  }
  if (
    isRecord(raw.inputs) &&
    !('land' in raw) &&
    !('lengthM' in raw) &&
    !('waterSource' in raw) &&
    !('cropId' in raw)
  ) {
    return raw.inputs;
  }
  return raw;
}

function jsonSafe(value: unknown): Record<string, unknown> {
  try {
    const parsed = JSON.parse(JSON.stringify(value)) as unknown;
    return isRecord(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function safetyTextForResult(rawInputs: Record<string, unknown>, result: FarmDesignResult): string {
  if (result.ok) {
    return result.safety.extraRiskText;
  }
  const parts: string[] = [];
  const source = typeof rawInputs.waterSource === 'string' ? rawInputs.waterSource.toLowerCase() : '';
  if (source.includes('deep') || rawInputs.deepWell === true) {
    parts.push('deep water well borehole');
  }
  if (
    rawInputs.tankEntry === true ||
    rawInputs.tankEntry === 'true' ||
    source.includes('tank_entry')
  ) {
    parts.push('inside the tank water tank confined space');
  }
  if (rawInputs.gridConnection === true || rawInputs.gridConnection === 'true') {
    parts.push('grid connection connect to the grid');
  }
  if (
    rawInputs.usesChemicals === true ||
    rawInputs.chemicals === true ||
    rawInputs.chemicalUse === true
  ) {
    parts.push('pesticide chemical spray');
  }
  return parts.join('. ');
}

export async function saveFarmDesign(
  userId: string,
  projectId: string,
  rawInputs: FarmDesignInput | Record<string, unknown>,
  optionsInput: FarmServiceOptions | Db = {},
): Promise<FarmDesignView> {
  const options = normalizeServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const id = projectId.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  const inputs = unwrapInputs(rawInputs);
  const result = calculateDesign(inputs);
  const safetyText = safetyTextForResult(inputs, result);
  const now = new Date();

  const saved = await db.transaction(async (tx) => {
    // Serialize writes for the same project. The project row lock also keeps
    // the safety assessment and checklist update in the same critical section.
    const [projectRow] = await tx
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.id, id), eq(projects.userId, userId)))
      .limit(1);
    if (!projectRow) {
      throw new AppError('not_found', 404);
    }
    await tx.execute(
      sql`SELECT id FROM projects WHERE id = ${id} AND user_id = ${userId} FOR UPDATE`,
    );

    const [existing] = await tx
      .select()
      .from(farmDesigns)
      .where(eq(farmDesigns.projectId, id))
      .orderBy(desc(farmDesigns.version), desc(farmDesigns.updatedAt))
      .limit(1);

    let row: typeof farmDesigns.$inferSelect;
    if (existing) {
      const [updated] = await tx
        .update(farmDesigns)
        .set({
          inputs: jsonSafe(inputs),
          result: result as unknown as Record<string, unknown>,
          version: existing.version + 1,
          updatedAt: now,
        })
        .where(eq(farmDesigns.id, existing.id))
        .returning();
      if (!updated) {
        throw new AppError('internal', 500);
      }
      row = updated;
    } else {
      const [inserted] = await tx
        .insert(farmDesigns)
        .values({
          id: crypto.randomUUID(),
          projectId: id,
          inputs: jsonSafe(inputs),
          result: result as unknown as Record<string, unknown>,
          version: 1,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      if (!inserted) {
        throw new AppError('internal', 500);
      }
      row = inserted;
    }

    if (!options.skipSafetyCheck) {
      try {
        await assessRisk(id, null, safetyText.length > 0 ? safetyText : null, {
          db: tx as unknown as Db,
          ai: options.ai,
        });
      } catch (error) {
        logEvent('warn', 'farm.safety_assess_failed', {
          projectId: id,
          reason: isAppError(error) ? error.code : 'unknown',
        });
      }
    }
    return row;
  });

  return toView(saved);
}

export const putFarmDesign = saveFarmDesign;
export const upsertFarmDesign = saveFarmDesign;

export async function exportFarmDesigns(
  userId: string,
  options: { db?: Db } = {},
): Promise<
  Array<{
    id: string;
    projectId: string;
    projectTitle: string;
    version: number;
    inputs: Record<string, unknown>;
    result: FarmDesignResult;
    createdAt: string;
    updatedAt: string;
  }>
> {
  const db = options.db ?? (await getDb());
  const rows = await db
    .select({
      design: farmDesigns,
      projectTitle: projects.title,
    })
    .from(farmDesigns)
    .innerJoin(projects, eq(farmDesigns.projectId, projects.id))
    .where(eq(projects.userId, userId))
    .orderBy(asc(farmDesigns.projectId), asc(farmDesigns.version));
  return rows.map(({ design, projectTitle }) => {
    const view = toView(design);
    return {
      id: view.id,
      projectId: view.projectId,
      projectTitle,
      version: view.version,
      inputs: view.inputs,
      result: view.result,
      createdAt: view.createdAt,
      updatedAt: view.updatedAt,
    };
  });
}

export async function resolveDesignAllowedNumbers(
  projectId: string,
  options: { db?: Db } = {},
): Promise<AllowedNumber[]> {
  const db = options.db ?? (await getDb());
  const [row] = await db
    .select({ result: farmDesigns.result })
    .from(farmDesigns)
    .where(eq(farmDesigns.projectId, projectId))
    .orderBy(desc(farmDesigns.version), desc(farmDesigns.updatedAt))
    .limit(1);
  if (!row) {
    return [];
  }
  return designAllowedNumbers(row.result);
}

export async function startFarmGuide(
  userId: string,
  projectId: string,
  optionsInput: (FarmServiceOptions & { fresh?: boolean }) | Db = {},
): Promise<{ jobId: string }> {
  const options = normalizeServiceOptions(optionsInput) as FarmServiceOptions & {
    fresh?: boolean;
  };
  const db = options.db ?? (await getDb());
  const design = await getFarmDesign(projectId, { db, userId });
  if (!design) {
    throw new AppError('conflict', 409, { code: 'farm_design_required' });
  }
  if (!design.result.ok) {
    throw new AppError('conflict', 409, { code: 'farm_design_infeasible' });
  }
  const existingRisk = await getRisk(projectId, db);
  if (!existingRisk) {
    await assessRisk(
      projectId,
      null,
      design.result.safety.extraRiskText || null,
      { db, ai: options.ai },
    );
  }
  return requestGuide(
    userId,
    projectId,
    { fresh: options.fresh === true },
    {
      db,
      ai: options.ai,
      aiStatusOverride: options.aiStatusOverride,
    },
  );
}

function resolveAiClient(options: FarmServiceOptions, db: Db): Ai {
  if (options.ai) {
    return options.ai;
  }
  if (options.db) {
    return createAi({ db });
  }
  return getAi();
}

function assertAiAvailable(options: FarmServiceOptions): void {
  if (options.ai) {
    return;
  }
  const status = options.aiStatusOverride ?? aiStatus();
  if (!status.available) {
    if (status.reason === 'budget_reached') {
      throw new AppError('budget_reached', 429);
    }
    throw new AppError('ai_unavailable', 503);
  }
}

function detectFarmType(text: string): FarmProjectType {
  const lower = text.toLowerCase();
  if (/greenhouse|دفيئة|بيت\s*محفوظ|صوبة/.test(lower)) return 'greenhouse';
  if (/hydroponic|مائي|هيدروبونيك|زراعة\s*مائية/.test(lower)) return 'hydroponics';
  if (/poultry|chicken|duck|bird|دجاج|دواجن|طيور/.test(lower)) return 'poultry';
  if (/orchard|olive|citrus|fruit|بستان|زيتون|حمضيات|فاكه/.test(lower)) return 'orchard';
  if (/livestock|sheep|cow|goat|animal|مواشي|أغنام|اغنام|بقر|ماعز/.test(lower)) return 'livestock';
  if (/irrigation|drip|sprinkler|ري|تنقيط|رش/.test(lower)) return 'irrigation';
  return 'crops';
}

function fallbackQuestions(farmType: FarmProjectType, locale: LocaleCode): FarmPlanResult['questions'] {
  const ar = locale === 'ar';
  const common =
    farmType === 'poultry' || farmType === 'livestock'
      ? [
          {
            key: 'animal_count',
            question: ar ? 'كم عدد الحيوانات أو الطيور لديك؟' : 'How many animals or birds do you have?',
            why: ar ? 'يحدد العدد حجم المساحة والمعدات.' : 'The count sets the space and equipment needed.',
            howToFind: ar ? 'عدّها بنفسك أو راجع سجلات المزرعة.' : 'Count them yourself or check your farm records.',
            unit: 'head',
          },
          {
            key: 'feed_label',
            question: ar ? 'ما اسم العلف وكميته المكتوبة على الملصق؟' : 'What feed do you use, and what does the label say?',
            why: ar ? 'قيم العلف تأتي من الملصق لا من التخمين.' : 'Feed values must come from the label, not a guess.',
            howToFind: ar ? 'اقرأ ملصق كيس العلف.' : 'Read the label on the feed bag.',
            unit: null,
          },
        ]
      : farmType === 'hydroponics'
        ? [
            {
              key: 'reservoir',
              question: ar ? 'ما حجم خزان المحلول لديك؟' : 'What is the volume of your nutrient reservoir?',
              why: ar ? 'الحجم يحدد كمية الماء المطلوبة.' : 'The volume sets the water needed.',
              howToFind: ar ? 'قِس الطول والعرض والارتفاع واضربها.' : 'Measure length, width and height and multiply.',
              unit: 'L',
            },
            {
              key: 'nutrient_label',
              question: ar ? 'ما تعليمات الملصق للمغذي؟' : 'What does your nutrient product label say?',
              why: ar ? 'الجرعات تأتي من الملصق فقط.' : 'Doses come only from the label.',
              howToFind: ar ? 'اقرأ ملصق المنتج.' : 'Read the product label.',
              unit: null,
            },
          ]
        : [
            {
              key: 'area',
              question: ar ? 'ما مساحة الأرض أو طولها وعرضها؟' : 'What is the land area, or its length and width?',
              why: ar ? 'المساحة تحدد الكميات المطلوبة.' : 'The area sets the quantities needed.',
              howToFind: ar ? 'قِس الحدود أو استخرج المساحة من سند الملكية.' : 'Measure the boundary or check your land papers.',
              unit: 'm2',
            },
            {
              key: 'water',
              question: ar ? 'من أين تأتي مياه الري؟' : 'Where does your irrigation water come from?',
              why: ar ? 'المصدر يحدد الفلتر والمضخة.' : 'The source sets the filter and pump.',
              howToFind: ar ? 'حدد المصدر: بئر أو شبكة أو خزان أو بركة.' : 'Identify it: well, mains, tank or pond.',
              unit: null,
            },
          ];
  const base =
    farmType === 'greenhouse'
      ? [
          {
            key: 'greenhouse_size',
            question: ar ? 'ما طول الدفيئة وعرضها؟' : 'What are the greenhouse length and width?',
            why: ar ? 'المقاس يحدد عدد النباتات والتهوية.' : 'The size sets the plant count and ventilation.',
            howToFind: ar ? 'قِس الجوانب بشريط قياس.' : 'Measure the sides with a tape.',
            unit: 'm',
          },
        ]
      : [];
  return [...base, ...common].slice(0, 10);
}

function normalizeFarmPlan(raw: unknown, farmType: FarmProjectType, locale: LocaleCode): FarmPlanResult {
  const parsed = farmPlanSchema.safeParse(raw);
  const data = parsed.success
    ? parsed.data
    : {
        summary: '',
        questions: [],
        numbersToLookUp: [],
        safetyNotes: [],
      };
  let questions = data.questions
    .filter((item) => item.question.trim().length > 0)
    .slice(0, 10)
    .map((item, index) => ({
      key: item.key.trim() || `question_${index + 1}`,
      question: item.question.trim(),
      why: item.why.trim(),
      howToFind: item.howToFind.trim(),
      unit: item.unit?.trim() || null,
    }));
  if (questions.length === 0) {
    questions = fallbackQuestions(farmType, locale);
  }
  return {
    farmType,
    summary: data.summary.trim(),
    questions,
    numbersToLookUp: data.numbersToLookUp
      .filter((item) => item.name.trim().length > 0)
      .slice(0, 12)
      .map((item) => ({
        name: item.name.trim(),
        unit: item.unit?.trim() || null,
        howToFind: item.howToFind.trim(),
      })),
    safetyNotes: data.safetyNotes
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 10),
  };
}

export async function generateFarmPlan(
  userId: string,
  projectId: string,
  input: FarmPlanRequestBody = {},
  optionsInput: FarmServiceOptions | Db = {},
): Promise<FarmPlanResult> {
  const options = normalizeServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const [projectRow] = await db
    .select({
      id: projects.id,
      title: projects.title,
      goal: projects.goal,
      categorySlug: projects.categorySlug,
    })
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  if (!projectRow) {
    throw new AppError('not_found', 404);
  }
  const [profile] = await db
    .select({
      locale: userProfiles.locale,
      experience: userProfiles.experience,
    })
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);
  const locale: LocaleCode =
    input.locale === 'ar' || input.locale === 'en'
      ? input.locale
      : profile?.locale === 'ar'
        ? 'ar'
        : 'en';
  const experience =
    profile?.experience === 'advanced'
      ? 'advanced'
      : profile?.experience === 'intermediate'
        ? 'intermediate'
        : 'beginner';
  const farmType: FarmProjectType =
    input.farmType && (FARM_PROJECT_TYPES as readonly string[]).includes(input.farmType)
      ? input.farmType
      : detectFarmType(`${projectRow.title} ${input.goal ?? projectRow.goal ?? ''}`);
  assertAiAvailable(options);
  const ai = resolveAiClient(options, db);
  const raw = await ai.generate(
    { userId, purpose: FARM_PLAN_PURPOSE, projectId },
    {
      schema: farmPlanSchema,
      system: buildFarmPlanSystemPrompt({ locale, experience, farmType }),
      parts: [
        {
          kind: 'text',
          text: buildFarmPlanUserPrompt({
            locale,
            projectTitle: projectRow.title,
            goal: input.goal ?? projectRow.goal,
            farmType,
          }),
        },
      ],
      tier: 'main',
      maxOutputTokens: 2048,
    },
  );
  return normalizeFarmPlan(raw, farmType, locale);
}

export async function runFarmPlanJob(
  payload: FarmPlanJobPayload,
  handle: JobHandle,
  options: FarmServiceOptions = {},
): Promise<FarmPlanResult> {
  const parsed = farmPlanJobPayloadSchema.parse(payload);
  await handle.setProgress(10, 'plan');
  const result = await generateFarmPlan(
    handle.userId,
    parsed.projectId,
    {
      farmType: parsed.farmType,
      goal: parsed.goal,
      locale: parsed.locale,
    },
    options,
  );
  await handle.setProgress(100, 'save');
  return result;
}

export async function requestFarmPlan(
  userId: string,
  projectId: string,
  input: FarmPlanRequestBody = {},
  optionsInput: FarmServiceOptions | Db = {},
): Promise<{ jobId: string }> {
  const options = normalizeServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const [projectRow] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  if (!projectRow) {
    throw new AppError('not_found', 404);
  }
  assertAiAvailable(options);
  setFarmJobDepsForTests({
    db: options.db,
    ai: options.ai,
    aiStatusOverride: options.aiStatusOverride,
  });
  registerFarmJobs();
  const parsed = farmPlanRequestSchema.parse(input);
  const jobId = await enqueueJob(
    FARM_PLAN_JOB_TYPE,
    userId,
    {
      projectId,
      farmType: parsed.farmType,
      goal: parsed.goal,
      locale: parsed.locale,
    },
    { dedupeKey: `farm-plan:${projectId}`, projectId, db },
  );
  return { jobId };
}

export function registerFarmJobs(): void {
  registerJob(
    FARM_PLAN_JOB_TYPE,
    farmPlanJobPayloadSchema,
    async (payload, handle) =>
      runFarmPlanJob(payload, handle, getFarmJobDeps()),
  );
}

export function getCostSheet(input: FarmCostSheetInput): FarmCostSheetResult {
  return calculateFarmCostSheet(input);
}
