import 'server-only';
import { and, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { guides, type LocaleCode } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { enqueueJob, registerJob, type JobHandle } from '@/server/jobs';
import { enforceRateLimit } from '@/server/rate-limit';
import { switchGuideLanguage } from './guide-switch';
import { translateGuide } from './translate';
import {
  assertAiAvailable,
  getTranslateGuideJobDeps,
  getTranslateGuideRateLimitKey,
  normalizeOptions,
  requireOwnedProject,
  setTranslateGuideJobDepsForTests,
  type TranslateGuideOptions,
  type TranslateGuideResult,
} from './translate-shared';
import {
  REGIONS_TRANSLATE_JOB_TYPE,
  translateGuideJobPayloadSchema,
  translateRateLimit,
  type TranslateGuideJobPayload,
} from './types';

// The background job that translates a guide, and the request that starts it (or
// switches to a twin that already exists).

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
