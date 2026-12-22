import 'server-only';
import { z } from 'zod';
import { getDb } from '@/db/client';
import type { StudioPiece } from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import { lessonContentSchema } from '@/modules/academy/types';
import { aiStatus, getAi } from '@/server/ai';
import type { JobHandle } from '@/server/jobs';
import { logEvent } from '@/server/log';
import { isAutoPublishLowEnabled } from '@/modules/settings/service';
import {
  combineRiskLevel,
  runStudioChecks,
  runStudioCritic,
} from './checks';
import { loadStudioDocumentContext } from './context';
import {
  buildStudioRepairSystemPrompt,
  buildStudioRepairUserPrompt,
  buildStudioTranslateSystemPrompt,
  buildStudioTranslateUserPrompt,
  buildStudioWriteSystemPrompt,
  buildStudioWriteUserPrompt,
} from './prompts';
import {
  claimPieceForGeneration,
  getGlobalDeps,
  resolveBrief,
  studioJobPayloadSchema,
  type StudioGenerationOptions,
  type StudioJobPayload,
} from './generation-core';
import { markDraftAfterFailure, saveVersionAndFinish } from './generation-persist';
import {
  STUDIO_REPAIR_PURPOSE,
  STUDIO_TRANSLATE_PURPOSE,
  STUDIO_WRITE_PURPOSE,
  type StudioContentPair,
} from './types';

export async function generateStudioPiece(
  pieceId: string,
  optionsInput: StudioGenerationOptions = {},
): Promise<{ pieceId: string; version: number; status: string; published: boolean }> {
  const globalDeps = getGlobalDeps();
  const options: StudioGenerationOptions = {
    ...optionsInput,
    db: optionsInput.db ?? globalDeps.db,
    ai: optionsInput.ai ?? globalDeps.ai,
  };
  const now = options.now ?? new Date();
  const db = options.db ?? (await getDb());
  const ai = options.ai ?? getAi();
  const setProgress = options.handle?.setProgress ?? (async () => {});
  let piece: StudioPiece | null = null;
  try {
    if (!options.ai && !aiStatus().available) {
      throw new AppError(
        aiStatus().reason === 'budget_reached' ? 'budget_reached' : 'ai_unavailable',
        503,
      );
    }
    piece = await claimPieceForGeneration(db, pieceId, now);
    const brief = resolveBrief(piece);
    const docs = await loadStudioDocumentContext(db, piece.createdBy, brief.documentIds);
    const first = brief.languageFirst;
    const second = first === 'en' ? 'ar' : 'en';

    await setProgress(10, 'write');
    const firstContent = await ai.generate(
      { userId: piece.createdBy, purpose: STUDIO_WRITE_PURPOSE },
      {
        schema: lessonContentSchema,
        system: buildStudioWriteSystemPrompt({ kind: piece.kind, locale: first }),
        parts: [
          {
            kind: 'text',
            text: buildStudioWriteUserPrompt({
              kind: piece.kind,
              locale: first,
              categorySlug: piece.categorySlug,
              level: piece.level,
              title: brief.title[first],
              objectives: brief.objectives[first],
              documents: docs,
            }),
          },
        ],
        tier: 'main',
        maxOutputTokens: 6144,
      },
    );

    await setProgress(40, 'translate');
    const secondContent = await ai.generate(
      { userId: piece.createdBy, purpose: STUDIO_TRANSLATE_PURPOSE },
      {
        schema: lessonContentSchema,
        system: buildStudioTranslateSystemPrompt({ targetLocale: second }),
        parts: [
          {
            kind: 'text',
            text: buildStudioTranslateUserPrompt({
              sourceLocale: first,
              targetLocale: second,
              content: firstContent,
            }),
          },
        ],
        tier: 'lite',
        maxOutputTokens: 6144,
      },
    );
    let content: StudioContentPair =
      first === 'en'
        ? { en: firstContent, ar: secondContent }
        : { en: secondContent, ar: firstContent };

    const documentTexts = docs.map((doc) => doc.text);
    const checkInput = () => ({
      kind: piece!.kind,
      slug: piece!.slug,
      categorySlug: piece!.categorySlug,
      level: piece!.level,
      title: brief.title,
      objectives: brief.objectives.en.map((text, index) => ({
        en: text,
        ar: brief.objectives.ar[index] ?? text,
      })),
      content,
      documentTexts,
    });
    let checks = runStudioChecks(checkInput());
    await setProgress(62, 'check');
    if (checks.errors.length > 0) {
      try {
        const repaired = await ai.generate(
          { userId: piece.createdBy, purpose: STUDIO_REPAIR_PURPOSE },
          {
            schema: z
              .object({ en: lessonContentSchema, ar: lessonContentSchema })
              .strict(),
            system: buildStudioRepairSystemPrompt({ locale: 'en' }),
            parts: [
              {
                kind: 'text',
                text: buildStudioRepairUserPrompt({
                  kind: piece.kind,
                  issues: checks.errors,
                  content,
                }),
              },
            ],
            tier: 'main',
            maxOutputTokens: 6144,
          },
        );
        content = { en: repaired.en, ar: repaired.ar };
        checks = runStudioChecks(checkInput());
      } catch (error) {
        logEvent('warn', 'studio.repair_failed', {
          pieceId: piece.id,
          reason: isAppError(error) ? error.code : 'unknown',
        });
      }
    }

    await setProgress(78, 'critic');
    let critic: unknown = null;
    let criticError: string | null = null;
    try {
      critic = await runStudioCritic({
        ai,
        pieceId: piece.id,
        title: brief.title.en,
        level: piece.level,
        content,
        userId: piece.createdBy,
      });
    } catch (error) {
      criticError = isAppError(error) ? error.code : 'critic_failed';
      logEvent('warn', 'studio.critic_failed', {
        pieceId: piece.id,
        reason: criticError,
      });
    }

    const riskLevel = combineRiskLevel(piece.riskLevel, checks.safetyLevel ?? 'low');
    const autoPublishLow = await isAutoPublishLowEnabled(db);
    await setProgress(90, 'save');
    const outcome = await saveVersionAndFinish({
      db,
      piece,
      brief,
      content,
      checks,
      critic,
      criticError,
      riskLevel,
      autoPublishLow,
      now,
    });
    await setProgress(100, 'save');
    return {
      pieceId: piece.id,
      version: outcome.version,
      status: outcome.published ? 'published' : 'review',
      published: outcome.published,
    };
  } catch (error) {
    if (piece) {
      const failedPieceId = piece.id;
      await markDraftAfterFailure(db, failedPieceId, error, now).catch((markError) => {
        logEvent('warn', 'studio.failure_mark_failed', {
          pieceId: failedPieceId,
          reason: markError instanceof Error ? markError.name : 'unknown',
        });
      });
    }
    throw error;
  }
}

export async function runStudioGenerateJob(
  payload: StudioJobPayload,
  handle: JobHandle,
  options: Omit<StudioGenerationOptions, 'handle'> = {},
): Promise<{ pieceId: string; version: number; status: string; published: boolean }> {
  const parsed = studioJobPayloadSchema.parse(payload);
  return generateStudioPiece(parsed.pieceId, { ...options, handle });
}

export const runStudioJob = runStudioGenerateJob;
export const generateStudio = generateStudioPiece;
export const runStudioGeneration = generateStudioPiece;
