import 'server-only';
import { z } from 'zod';
import { RISK_LEVELS } from '@/lib/trust';
import type { LocalizedText, SafetyHazard } from './types';

// What the AI may answer about a job's safety, and how its answer is read.

const aiHazardSchema = z.union([
  z.string().min(1).max(800),
  z.object({
    title: z.string().max(240).optional(),
    name: z.string().max(240).optional(),
    hazard: z.string().max(240).optional(),
    description: z.string().max(800).optional(),
    why: z.string().max(800).optional(),
    whatToDo: z.string().max(800).optional(),
    action: z.string().max(800).optional(),
    makeSafe: z.string().max(800).optional(),
    professional: z.string().max(240).optional(),
  }),
]);

export const aiSafetyAssessSchema = z.object({
  level: z.enum(RISK_LEVELS),
  hazards: z.array(aiHazardSchema).max(12).optional(),
  missingInformation: z
    .union([z.string().max(800), z.array(z.string().max(400)).max(12)])
    .optional(),
  missing_information: z
    .union([z.string().max(800), z.array(z.string().max(400)).max(12)])
    .optional(),
  ruleIds: z
    .union([z.string().max(60), z.array(z.string().max(80)).max(30)])
    .optional(),
  rule_ids: z
    .union([z.string().max(60), z.array(z.string().max(80)).max(30)])
    .optional(),
});

export type AiSafetyAssessResult = z.infer<typeof aiSafetyAssessSchema>;

export function localizedFromText(
  value: string,
  fallback?: LocalizedText,
): LocalizedText {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length > 0) {
    return { en: clean, ar: clean };
  }
  return fallback ?? { en: '', ar: '' };
}

function pickString(
  record: Record<string, unknown>,
  keys: readonly string[],
): string | null {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }
  return null;
}

export function normalizeAiHazards(
  result: AiSafetyAssessResult,
): SafetyHazard[] {
  const hazards: SafetyHazard[] = [];
  const rawHazards = result.hazards ?? [];
  rawHazards.forEach((raw, index) => {
    if (typeof raw === 'string') {
      const text = raw.replace(/\s+/g, ' ').trim();
      if (!text) {
        return;
      }
      hazards.push({
        id: `ai:${index}`,
        ruleId: null,
        source: 'ai',
        title: localizedFromText(text),
        why: localizedFromText(text),
        whatToDo: localizedFromText(text),
        professional: null,
      });
      return;
    }
    const title =
      pickString(raw, ['title', 'name', 'hazard', 'description']) ?? '';
    const why =
      pickString(raw, ['why', 'description', 'hazard', 'title', 'name']) ?? title;
    const what =
      pickString(raw, ['whatToDo', 'action', 'makeSafe', 'description', 'why']) ??
      why;
    const professional = pickString(raw, ['professional']);
    if (!title && !why && !what) {
      return;
    }
    hazards.push({
      id: `ai:${index}`,
      ruleId: null,
      source: 'ai',
      title: localizedFromText(title || why || what),
      why: localizedFromText(why || title || what),
      whatToDo: localizedFromText(what || why || title),
      professional: professional ? localizedFromText(professional) : null,
    });
  });
  return hazards;
}

export function normalizeStringArray(value: unknown): string[] {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? [trimmed] : [];
  }
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  return [];
}

export function normalizeRuleIds(value: unknown): string[] {
  const ids = normalizeStringArray(value).flatMap((item) =>
    item
      .split(/[,;\s]+/)
      .map((part) => part.trim())
      .filter((part) => part.length > 0),
  );
  return Array.from(new Set(ids));
}
