import 'server-only';
import type { LocaleCode } from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import type { GuideContent } from '@/modules/guides/types';
import type { Ai } from '@/server/ai';
import { logEvent } from '@/server/log';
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
import { isRecord, type GuideTranslationContentResult } from './translate-shared';
import { REGIONS_TRANSLATE_PURPOSE, translationResultSchema } from './types';

// The AI part of a guide translation: one call per group of fields, checks on every
// answer, and one call per field for answers that fail the checks.

function errorReason(error: unknown): string {
  if (isAppError(error)) {
    return error.code;
  }
  return error instanceof Error ? error.name : 'unknown';
}

// A spent budget or an AI outage during a field's retry stops the translation: it
// would fail the same way for every later field.
function isOutageError(error: unknown): boolean {
  return (
    isAppError(error) &&
    (error.code === 'budget_reached' || error.code === 'ai_unavailable')
  );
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
    const groupInput = {
      userId: input.userId,
      projectId: input.projectId,
      sourceLocale: input.sourceLocale,
      targetLocale: input.targetLocale,
      categorySlug: input.categorySlug ?? null,
      guideVersion: input.guideVersion ?? 1,
    };
    // When the AI call itself fails (budget, outage, network or server error), the
    // group is asked once more; a second failure fails the whole translation, so no
    // guide is saved with its fields still in the source language.
    let resultMap: Map<string, string>;
    try {
      resultMap = await requestTranslationGroup(input.ai, {
        ...groupInput,
        fields: group.fields,
      });
    } catch (error) {
      logEvent('warn', 'regions.translate_group_failed', {
        projectId: input.projectId,
        group: group.group,
        reason: errorReason(error),
      });
      resultMap = await requestTranslationGroup(input.ai, {
        ...groupInput,
        fields: group.fields,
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

    // One retry, on its own, for each field whose answer is missing or fails the checks.
    for (const field of failed) {
      let retryMap = new Map<string, string>();
      try {
        retryMap = await requestTranslationGroup(input.ai, {
          ...groupInput,
          fields: [field],
        });
      } catch (error) {
        logEvent('warn', 'regions.translate_field_retry_failed', {
          projectId: input.projectId,
          path: field.path,
          reason: errorReason(error),
        });
        if (isOutageError(error)) {
          throw error;
        }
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
          errorCount: validation.errors.length,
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
      issueCount: structure.issues.length,
    });
    throw new AppError('ai_failed', 502, {
      reason: 'translation_structure_invalid',
      issues: structure.issues,
    });
  }

  return { content: structure.content, untranslatedPaths };
}
