import 'server-only';
import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { guides, projects, type LocaleCode } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { parseStoredGuideContent, toGuideView } from '@/modules/guides/compose';
import { withGuideVersionLock } from '@/modules/guides/service';
import { logEvent } from '@/server/log';
import { copyGuideState, copyReadyVisuals, switchGuideLanguage } from './guide-switch';
import { translateGuideContentWithAi } from './translate-ai';
import {
  assertAiAvailable,
  getUntranslatedPaths,
  isRecord,
  normalizeOptions,
  requireOwnedProject,
  resolveAi,
  type TranslateGuideOptions,
  type TranslateGuideResult,
} from './translate-shared';
import type { RegionTranslationChecks } from './types';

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
export { switchGuideLanguage } from './guide-switch';
export { translateGuideContentWithAi } from './translate-ai';
export {
  getTranslateGuideRateLimitKey,
  getTranslationChecks,
  getUntranslatedPaths,
  setTranslateGuideJobDepsForTests,
  type GuideTranslationContentResult,
  type TranslateGuideOptions,
  type TranslateGuideResult,
} from './translate-shared';

// Translating a guide into the other language: one new guide row (the language twin)
// for the same version, made active when the source guide was active.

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
