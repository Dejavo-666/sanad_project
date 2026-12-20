import 'server-only';
import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { projects, type LocaleCode } from '@/db/schema';
import { AppError } from '@/lib/errors';
import type { GuideContent, GuideView } from '@/modules/guides/types';
import { aiStatus, createAi, getAi, type Ai, type AiStatus } from '@/server/ai';
import type { RegionTranslationChecks } from './types';

// Shared by the guide translation files: option and result types, the job's test
// dependencies, and the small project and checks helpers.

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

export function getTranslateGuideJobDeps(): TranslateGuideOptions {
  const store = globalThis as GlobalWithTranslateDeps;
  return store[TRANSLATE_JOB_DEPS_KEY] ?? {};
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isDbLike(value: unknown): value is Db {
  return isRecord(value) && typeof value.select === 'function';
}

export function normalizeOptions(value: unknown): TranslateGuideOptions {
  if (isDbLike(value)) {
    return { db: value };
  }
  if (isRecord(value)) {
    return value as TranslateGuideOptions;
  }
  return {};
}

export function resolveAi(options: TranslateGuideOptions, db: Db): Ai {
  if (options.ai) {
    return options.ai;
  }
  if (options.db) {
    return createAi({ db });
  }
  return getAi();
}

export function assertAiAvailable(options: TranslateGuideOptions): void {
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

export async function requireOwnedProject(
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
