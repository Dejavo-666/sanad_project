import 'server-only';
import type { LocalizedText } from '@/db/schema';
import { localizedTextSchema } from './types';
import type {
  AcademyLevelNumber,
  CourseModuleCardData,
} from './types';

export function toAcademyLevel(level: number): AcademyLevelNumber {
  if (level <= 1) return 1;
  if (level === 2) return 2;
  if (level === 3) return 3;
  return 4;
}

export function parseObjectives(raw: unknown[]): LocalizedText[] {
  const result: LocalizedText[] = [];
  for (const entry of raw) {
    const parsed = localizedTextSchema.safeParse(entry);
    if (parsed.success) {
      result.push(parsed.data);
    }
  }
  return result;
}

export function parseReachedBlocks(raw: unknown): number[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const unique = new Set<number>();
  for (const item of raw) {
    if (typeof item === 'number' && Number.isInteger(item) && item >= 0) {
      unique.add(item);
    }
  }
  return Array.from(unique).sort((a, b) => a - b);
}

export function extractSeedFromAnswers(raw: Record<string, unknown>): string | null {
  return typeof raw.seed === 'string' && raw.seed.length > 0 ? raw.seed : null;
}

export function summarizePreviousLevelModules(
  previousModules: readonly CourseModuleCardData[],
): LocalizedText | null {
  if (previousModules.length === 0) {
    return null;
  }

  const enParts = previousModules.map((mod) =>
    mod.summary.en.trim().replace(/\.+$/, ''),
  );
  const arParts = previousModules.map((mod) =>
    mod.summary.ar.trim().replace(/[.،؛]+$/, ''),
  );

  return {
    en: enParts.join('; '),
    ar: arParts.join('؛ '),
  };
}
