import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  checklistItems,
  guideProgress,
  guides,
  projects,
  visuals,
  type LocaleCode,
} from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import { parseStoredGuideContent, toGuideView } from '@/modules/guides/compose';
import { withGuideVersionLock } from '@/modules/guides/service';
import type { GuideContent, GuideView } from '@/modules/guides/types';
import { aiStatus, createAi, getAi, type Ai, type AiStatus } from '@/server/ai';
import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
import { logEvent } from '@/server/log';
import { enforceRateLimit } from '@/server/rate-limit';
import {
  buildGuideTranslationSystemPrompt,
  buildGuideTranslationUserPrompt,
} from './prompts';
import {
  canonicalTranslationPath,
  collectTranslatableFields,
  groupTranslatableFields,
  setValueAtPath,
  validateGuideTranslationStructure,
  validateTranslatedField,
  type TranslatableField,
} from './translation-checks';

export {
  canonicalTranslationPath,
  collectTranslatableFields,
  extractTranslationNumbers,
  extractTranslationTokens,
  groupTranslatableFields,
  isWarningPath,
  isValidGuideTranslationStructure,
  validateGuideTranslationStructure,
  validateTranslatedField,
} from './translation-checks';
import {
  REGIONS_TRANSLATE_JOB_TYPE,
  REGIONS_TRANSLATE_PURPOSE,
  translateGuideJobPayloadSchema,
  translationResultSchema,
  translateRateLimit,
  type TranslateGuideJobPayload,
  type RegionTranslationChecks,
} from './types';

export type TranslateGuideOptions = {
  db?: Db;
  ai?: Ai;
  aiStatusOverride?: AiStatus;
  now?: Date;
  sourceGuideId?: string;
  reportProgress?: (pct: number, stageKey: string) => Promise<void>;
};

export type TranslateGuideResult = {
  status: 'active' | 'switched' | 'translated';
  guideId: string;
  projectId: string;
  version: number;
  locale: LocaleCode;
  untranslatedPaths: string[];
  guide: GuideView;
  previousGuideId?: string;
};

export type GuideTranslationContentResult = {
  content: GuideContent;
  untranslatedPaths: string[];
};

const TRANSLATE_JOB_DEPS_KEY = '__sanadTranslateGuideJobDeps__' as const;

type GlobalWithTranslateDeps = typeof globalThis & {
  [TRANSLATE_JOB_DEPS_KEY]?: TranslateGuideOptions | null;
};

export function setTranslateGuideJobDepsForTests(
  deps: TranslateGuideOptions | null,
): void {
  const store = globalThis as GlobalWithTranslateDeps;
  store[TRANSLATE_JOB_DEPS_KEY] = deps;
}

function getTranslateGuideJobDeps(): TranslateGuideOptions {
  const store = globalThis as GlobalWithTranslateDeps;
  return store[TRANSLATE_JOB_DEPS_KEY] ?? {};
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDbLike(value: unknown): value is Db {
  return isRecord(value) && typeof value.select === 'function';
}

function normalizeOptions(value: unknown): TranslateGuideOptions {
  if (isDbLike(value)) {
    return { db: value };
  }
  if (isRecord(value)) {
    return value as TranslateGuideOptions;
  }
  return {};
}

function resolveAi(options: TranslateGuideOptions, db: Db): Ai {
  if (options.ai) {
    return options.ai;
  }
  if (options.db) {
    return createAi({ db });
  }
  return getAi();
}

function assertAiAvailable(options: TranslateGuideOptions): void {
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

export function getTranslateGuideRateLimitKey(userId: string): string {
  const digest = crypto
    .createHash('sha256')
    .update(`regions-translate:${userId}`, 'utf8')
    .digest('hex');
  return `regions-translate:${digest}`;
}

async function requireOwnedProject(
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

export function getTranslationChecks(
  checks: Record<string, unknown> | null | undefined,
): RegionTranslationChecks | null {
  if (!isRecord(checks) || !isRecord(checks.translation)) {
    return null;
  }
  const translation = checks.translation;
  const sourceGuideId =
    typeof translation.sourceGuideId === 'string'
      ? translation.sourceGuideId
      : '';
  const untranslatedPaths = Array.isArray(translation.untranslatedPaths)
    ? translation.untranslatedPaths.filter(
        (item): item is string => typeof item === 'string',
      )
    : [];
  if (!sourceGuideId && untranslatedPaths.length === 0) {
    return null;
  }
  return { sourceGuideId, untranslatedPaths };
}

export function getUntranslatedPaths(
  checks: Record<string, unknown> | null | undefined,
): string[] {
  return getTranslationChecks(checks)?.untranslatedPaths ?? [];
}

function normalizeAiMap(raw: unknown): Map<string, string> {
  const map = new Map<string, string>();
  if (!isRecord(raw)) {
    return map;
  }
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === 'string') {
      map.set(canonicalTranslationPath(key), value);
    }
  }
  return map;
}

async function requestTranslationGroup(
  ai: Ai,
  input: {
    userId: string;
    projectId: string;
    sourceLocale: LocaleCode;
    targetLocale: LocaleCode;
    categorySlug: string | null;
    guideVersion: number;
    fields: readonly TranslatableField[];
  },
): Promise<Map<string, string>> {
  const raw = await ai.generate(
    {
      userId: input.userId,
      purpose: REGIONS_TRANSLATE_PURPOSE,
      projectId: input.projectId,
    },
    {
      schema: translationResultSchema,
      system: buildGuideTranslationSystemPrompt(input.targetLocale),
      parts: [
        {
          kind: 'text',
          text: buildGuideTranslationUserPrompt({
            targetLocale: input.targetLocale,
            sourceLocale: input.sourceLocale,
            categorySlug: input.categorySlug,
            guideVersion: input.guideVersion,
            fields: input.fields.map((field) => ({
              path: field.path,
              value: field.value,
            })),
          }),
        },
      ],
      tier: 'main',
      maxOutputTokens: 4096,
    },
  );
  return normalizeAiMap(raw);
}

export async function translateGuideContentWithAi(
  sourceContent: GuideContent,
  input: {
    ai: Ai;
    userId: string;
    projectId: string;
    sourceLocale: LocaleCode;
    targetLocale: LocaleCode;
    categorySlug?: string | null;
    guideVersion?: number;
    reportProgress?: (pct: number, stageKey: string) => Promise<void>;
  },
): Promise<GuideTranslationContentResult> {
  const translated = structuredClone(sourceContent);
  const untranslatedPaths: string[] = [];
  const fields = collectTranslatableFields(sourceContent);
  const groups = groupTranslatableFields(fields);

  const progress = async (pct: number, stageKey: string) => {
    if (input.reportProgress) {
      await input.reportProgress(pct, stageKey);
    }
  };

  let groupIndex = 0;
  for (const group of groups) {
    groupIndex += 1;
    let resultMap = new Map<string, string>();
    try {
      resultMap = await requestTranslationGroup(input.ai, {
        userId: input.userId,
        projectId: input.projectId,
        sourceLocale: input.sourceLocale,
        targetLocale: input.targetLocale,
        categorySlug: input.categorySlug ?? null,
        guideVersion: input.guideVersion ?? 1,
        fields: group.fields,
      });
    } catch (error) {
      logEvent('warn', 'regions.translate_group_failed', {
        projectId: input.projectId,
        group: group.group,
        reason: isAppError(error)
          ? error.code
          : error instanceof Error
            ? error.name
            : 'unknown',
      });
    }

    const failed: TranslatableField[] = [];
    for (const field of group.fields) {
      const candidate = resultMap.get(canonicalTranslationPath(field.path));
      const validation = validateTranslatedField(field.value, candidate ?? '', {
        isWarning: field.isWarning,
      });
      if (validation.ok && candidate !== undefined) {
        setValueAtPath(translated, field.path, candidate);
      } else {
        failed.push(field);
      }
    }

    // One retry for each failed field on its own.
    for (const field of failed) {
      let retryMap = new Map<string, string>();
      try {
        retryMap = await requestTranslationGroup(input.ai, {
          userId: input.userId,
          projectId: input.projectId,
          sourceLocale: input.sourceLocale,
          targetLocale: input.targetLocale,
          categorySlug: input.categorySlug ?? null,
          guideVersion: input.guideVersion ?? 1,
          fields: [field],
        });
      } catch (error) {
        logEvent('warn', 'regions.translate_field_retry_failed', {
          projectId: input.projectId,
          path: field.path,
          reason: isAppError(error)
            ? error.code
            : error instanceof Error
              ? error.name
              : 'unknown',
        });
      }
      const candidate = retryMap.get(canonicalTranslationPath(field.path));
      const validation = validateTranslatedField(field.value, candidate ?? '', {
        isWarning: field.isWarning,
      });
      if (validation.ok && candidate !== undefined) {
        setValueAtPath(translated, field.path, candidate);
      } else {
        if (!untranslatedPaths.includes(field.path)) {
          untranslatedPaths.push(field.path);
        }
        logEvent('warn', 'regions.translation_field_kept', {
          projectId: input.projectId,
          path: field.path,
          errors: validation.errors,
        });
      }
    }
    await progress(
      15 + Math.round((groupIndex / Math.max(1, groups.length)) * 70),
      'translate',
    );
  }

  const structure = validateGuideTranslationStructure(sourceContent, translated);
  if (!structure.ok || !structure.content) {
    logEvent('error', 'regions.translation_structure_invalid', {
      projectId: input.projectId,
      issues: structure.issues,
    });
    throw new AppError('ai_failed', 502, {
      reason: 'translation_structure_invalid',
      issues: structure.issues,
    });
  }

  return { content: structure.content, untranslatedPaths };
}

async function copyGuideState(
  db: Db,
  input: {
    projectId: string;
    fromGuideId: string;
    toGuideId: string;
    now: Date;
  },
): Promise<void> {
  const progressRows = await db
    .select()
    .from(guideProgress)
    .where(
      and(
        eq(guideProgress.projectId, input.projectId),
        eq(guideProgress.guideId, input.fromGuideId),
      ),
    );
  for (const row of progressRows) {
    await db
      .insert(guideProgress)
      .values({
        id: crypto.randomUUID(),
        projectId: input.projectId,
        guideId: input.toGuideId,
        stepKey: row.stepKey,
        status: row.status,
        note: row.note,
        completedAt: row.completedAt,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })
      .onConflictDoUpdate({
        target: [guideProgress.guideId, guideProgress.stepKey],
        set: {
          status: row.status,
          note: row.note,
          completedAt: row.completedAt,
          updatedAt: row.updatedAt,
        },
      });
  }

  const checklistRows = await db
    .select()
    .from(checklistItems)
    .where(
      and(
        eq(checklistItems.projectId, input.projectId),
        eq(checklistItems.guideId, input.fromGuideId),
      ),
    );
  for (const row of checklistRows) {
    await db
      .insert(checklistItems)
      .values({
        id: crypto.randomUUID(),
        projectId: input.projectId,
        guideId: input.toGuideId,
        kind: row.kind,
        itemKey: row.itemKey,
        checked: row.checked,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })
      .onConflictDoUpdate({
        target: [checklistItems.guideId, checklistItems.kind, checklistItems.itemKey],
        set: {
          checked: row.checked,
          updatedAt: row.updatedAt,
        },
      });
  }
  void input.now;
}

async function copyReadyVisuals(
  db: Db,
  input: {
    projectId: string;
    fromGuideId: string;
    toGuideId: string;
    now: Date;
  },
): Promise<void> {
  const rows = await db
    .select()
    .from(visuals)
    .where(
      and(
        eq(visuals.projectId, input.projectId),
        eq(visuals.guideId, input.fromGuideId),
        eq(visuals.status, 'ready'),
      ),
    );
  for (const row of rows) {
    await db.insert(visuals).values({
      id: crypto.randomUUID(),
      projectId: input.projectId,
      guideId: input.toGuideId,
      stepKey: row.stepKey,
      kind: row.kind,
      uploadId: row.uploadId,
      spec: row.spec,
      label: row.label,
      nameKey: null,
      status: 'ready',
      createdAt: input.now,
      updatedAt: input.now,
    });
  }
}

export async function switchGuideLanguage(
  userId: string,
  projectId: string,
  targetLocale: LocaleCode,
  optionsInput: TranslateGuideOptions | Db = {},
): Promise<TranslateGuideResult> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  return withGuideVersionLock(projectId, async () =>
    db.transaction(async (tx) => {
      const t = tx as unknown as Db;
      const projectRow = await requireOwnedProject(t, userId, projectId);
      if (!projectRow.activeGuideId) {
        throw new AppError('not_found', 404, { detail: 'no_active_guide' });
      }
      const [active] = await t
        .select()
        .from(guides)
        .where(
          and(
            eq(guides.id, projectRow.activeGuideId),
            eq(guides.projectId, projectId),
          ),
        )
        .limit(1);
      if (!active) {
        throw new AppError('not_found', 404, { detail: 'no_active_guide' });
      }
      if (active.locale === targetLocale) {
        return {
          status: 'active',
          guideId: active.id,
          projectId,
          version: active.version,
          locale: active.locale,
          untranslatedPaths: getUntranslatedPaths(
            isRecord(active.checks) ? active.checks : {},
          ),
          guide: toGuideView(active),
        } satisfies TranslateGuideResult;
      }
      const twins = await t
        .select()
        .from(guides)
        .where(
          and(
            eq(guides.projectId, projectId),
            eq(guides.version, active.version),
            eq(guides.locale, targetLocale),
          ),
        )
        .orderBy(desc(guides.createdAt), desc(guides.id));
      const twin = twins.find((row) => row.status === 'ready') ?? twins[0];
      if (!twin) {
        throw new AppError('not_found', 404, {
          detail: 'translation_not_found',
        });
      }
      await copyGuideState(t, {
        projectId,
        fromGuideId: active.id,
        toGuideId: twin.id,
        now,
      });
      await t
        .update(projects)
        .set({ activeGuideId: twin.id, updatedAt: now })
        .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
      return {
        status: 'switched',
        guideId: twin.id,
        projectId,
        version: twin.version,
        locale: twin.locale,
        untranslatedPaths: getUntranslatedPaths(
          isRecord(twin.checks) ? twin.checks : {},
        ),
        guide: toGuideView(twin),
        previousGuideId: active.id,
      } satisfies TranslateGuideResult;
    }),
  );
}

export async function translateGuide(
  userId: string,
  projectId: string,
  targetLocale: LocaleCode,
  optionsInput: TranslateGuideOptions | Db = {},
): Promise<TranslateGuideResult> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const reportProgress =
    options.reportProgress ?? (async () => undefined);
  const projectRow = await requireOwnedProject(db, userId, projectId);

  const sourceGuideId = options.sourceGuideId?.trim() || projectRow.activeGuideId;
  if (!sourceGuideId) {
    throw new AppError('not_found', 404, { detail: 'no_active_guide' });
  }
  const [sourceFound] = await db
    .select()
    .from(guides)
    .where(
      and(eq(guides.id, sourceGuideId), eq(guides.projectId, projectId)),
    )
    .limit(1);
  if (!sourceFound) {
    throw new AppError('not_found', 404, { detail: 'no_active_guide' });
  }
  const source = sourceFound;
  if (source.locale === targetLocale) {
    return {
      status: 'active',
      guideId: source.id,
      projectId,
      version: source.version,
      locale: source.locale,
      untranslatedPaths: getUntranslatedPaths(
        isRecord(source.checks) ? source.checks : {},
      ),
      guide: toGuideView(source),
    };
  }

  const [existingTwin] = await db
    .select()
    .from(guides)
    .where(
      and(
        eq(guides.projectId, projectId),
        eq(guides.version, source.version),
        eq(guides.locale, targetLocale),
      ),
    )
    .limit(1);
  if (existingTwin) {
    const currentProject = await requireOwnedProject(db, userId, projectId);
    if (currentProject.activeGuideId === source.id) {
      const switched = await switchGuideLanguage(
        userId,
        projectId,
        targetLocale,
        { db, now },
      );
      return {
        ...switched,
        untranslatedPaths: getUntranslatedPaths(
          isRecord(switched.guide.checks) ? switched.guide.checks : {},
        ),
      };
    }
    return {
      status: 'translated',
      guideId: existingTwin.id,
      projectId,
      version: existingTwin.version,
      locale: existingTwin.locale,
      untranslatedPaths: getUntranslatedPaths(
        isRecord(existingTwin.checks) ? existingTwin.checks : {},
      ),
      guide: toGuideView(existingTwin),
    };
  }

  assertAiAvailable(options);
  const ai = resolveAi(options, db);
  const sourceContent = parseStoredGuideContent(source.content);
  await reportProgress(10, 'translate');
  const translation = await translateGuideContentWithAi(sourceContent, {
    ai,
    userId,
    projectId,
    sourceLocale: source.locale,
    targetLocale,
    categorySlug: projectRow.categorySlug,
    guideVersion: source.version,
    reportProgress,
  });
  await reportProgress(90, 'save');

  const sourceChecks = isRecord(source.checks) ? source.checks : {};
  const checks: Record<string, unknown> = {
    ...sourceChecks,
    translation: {
      sourceGuideId: source.id,
      untranslatedPaths: translation.untranslatedPaths,
    } satisfies RegionTranslationChecks,
  };

  const saved = await withGuideVersionLock(projectId, async () =>
    db.transaction(async (tx) => {
      const t = tx as unknown as Db;
      const currentProject = await requireOwnedProject(t, userId, projectId);
      const [existing] = await t
        .select()
        .from(guides)
        .where(
          and(
            eq(guides.projectId, projectId),
            eq(guides.version, source.version),
            eq(guides.locale, targetLocale),
          ),
        )
        .limit(1);
      if (existing) {
        if (currentProject.activeGuideId === source.id) {
          await copyGuideState(t, {
            projectId,
            fromGuideId: source.id,
            toGuideId: existing.id,
            now,
          });
          await t
            .update(projects)
            .set({ activeGuideId: existing.id, updatedAt: now })
            .where(
              and(eq(projects.id, projectId), eq(projects.userId, userId)),
            );
        }
        return { row: existing, createdNew: false };
      }
      const id = crypto.randomUUID();
      const [inserted] = await t
        .insert(guides)
        .values({
          id,
          projectId,
          version: source.version,
          locale: targetLocale,
          content: translation.content as unknown as Record<string, unknown>,
          riskLevel: source.riskLevel,
          status: 'ready',
          trust: source.trust,
          checks,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      if (!inserted) {
        throw new AppError('internal', 500);
      }
      await copyReadyVisuals(t, {
        projectId,
        fromGuideId: source.id,
        toGuideId: id,
        now,
      });
      await copyGuideState(t, {
        projectId,
        fromGuideId: source.id,
        toGuideId: id,
        now,
      });
      if (currentProject.activeGuideId === source.id) {
        await t
          .update(projects)
          .set({ activeGuideId: id, updatedAt: now })
          .where(and(eq(projects.id, projectId), eq(projects.userId, userId)));
      }
      return { row: inserted, createdNew: true };
    }),
  );

  await reportProgress(100, 'done');
  const savedUntranslatedPaths = getUntranslatedPaths(
    isRecord(saved.row.checks) ? saved.row.checks : {},
  );
  logEvent('info', 'regions.translate_guide.saved', {
    projectId,
    guideId: saved.row.id,
    version: saved.row.version,
    locale: targetLocale,
    untranslatedCount: savedUntranslatedPaths.length,
    createdNew: saved.createdNew,
  });
  return {
    status: saved.createdNew ? 'translated' : 'switched',
    guideId: saved.row.id,
    projectId,
    version: saved.row.version,
    locale: saved.row.locale,
    untranslatedPaths: savedUntranslatedPaths,
    guide: toGuideView(saved.row),
  };
}

export function ensureTranslateGuideJobRegistered(): void {
  registerJob(
    REGIONS_TRANSLATE_JOB_TYPE,
    translateGuideJobPayloadSchema,
    async (payload, handle) => {
      const deps = getTranslateGuideJobDeps();
      return runTranslateGuideJob(payload, handle, deps);
    },
  );
}

export async function runTranslateGuideJob(
  payload: TranslateGuideJobPayload,
  handle: JobHandle,
  options: TranslateGuideOptions = {},
): Promise<TranslateGuideResult> {
  const parsed = translateGuideJobPayloadSchema.parse(payload);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  return translateGuide(handle.userId, parsed.projectId, parsed.targetLocale, {
    ...options,
    db,
    now,
    ...(parsed.sourceGuideId ? { sourceGuideId: parsed.sourceGuideId } : {}),
    reportProgress: async (pct, stageKey) => {
      await handle.setProgress(pct, stageKey);
    },
  });
}

export async function requestGuideTranslation(
  userId: string,
  projectId: string,
  targetLocale: LocaleCode,
  optionsInput: TranslateGuideOptions | Db = {},
): Promise<
  | { status: 'active'; guideId: string }
  | { status: 'switched'; guideId: string; version: number }
  | { status: 'queued'; jobId: string }
> {
  const options = normalizeOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const projectRow = await requireOwnedProject(db, userId, projectId);
  if (!projectRow.activeGuideId) {
    throw new AppError('bad_request', 400, { detail: 'no_active_guide' });
  }
  const [active] = await db
    .select()
    .from(guides)
    .where(
      and(
        eq(guides.id, projectRow.activeGuideId),
        eq(guides.projectId, projectId),
      ),
    )
    .limit(1);
  if (!active) {
    throw new AppError('bad_request', 400, { detail: 'no_active_guide' });
  }
  if (active.locale === targetLocale) {
    return { status: 'active', guideId: active.id };
  }
  const [twin] = await db
    .select()
    .from(guides)
    .where(
      and(
        eq(guides.projectId, projectId),
        eq(guides.version, active.version),
        eq(guides.locale, targetLocale),
      ),
    )
    .limit(1);
  if (twin) {
    const switched = await switchGuideLanguage(
      userId,
      projectId,
      targetLocale,
      { db, now },
    );
    return {
      status: 'switched',
      guideId: switched.guideId,
      version: switched.version,
    };
  }
  assertAiAvailable(options);
  await enforceRateLimit(
    getTranslateGuideRateLimitKey(userId),
    translateRateLimit.limit,
    translateRateLimit.windowSeconds,
    { db, now },
  );
  const previousDeps = getTranslateGuideJobDeps();
  setTranslateGuideJobDepsForTests({
    ...previousDeps,
    ...(options.db ? { db: options.db } : {}),
    ...(options.ai ? { ai: options.ai } : {}),
    ...(options.aiStatusOverride
      ? { aiStatusOverride: options.aiStatusOverride }
      : {}),
    ...(options.now ? { now: options.now } : {}),
  });
  ensureTranslateGuideJobRegistered();
  const jobId = await enqueueJob(
    REGIONS_TRANSLATE_JOB_TYPE,
    userId,
    {
      projectId,
      targetLocale,
      sourceGuideId: active.id,
    } satisfies TranslateGuideJobPayload,
    {
      dedupeKey: `${projectId}:${active.version}:${targetLocale}`,
      projectId,
      db,
    },
  );
  return { status: 'queued', jobId };
}
