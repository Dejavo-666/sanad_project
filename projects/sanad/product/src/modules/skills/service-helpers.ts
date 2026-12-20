import 'server-only';
import type { Db } from '@/db/client';
import { getDb } from '@/db/client';
import type { LocalizedText } from '@/db/schema';
import type { LocalizedList } from './types';

export type SkillsServiceOptions = {
  db?: Db;
  storage?: import('@/server/storage').Storage;
  ai?: import('@/server/ai').Ai;
  now?: Date;
};

export type DbOrSkillsOptions = Db | SkillsServiceOptions;

function isDbLike(value: unknown): value is Db {
  return (
    typeof value === 'object' &&
    value !== null &&
    'select' in value &&
    typeof (value as { select?: unknown }).select === 'function'
  );
}

export function normalizeSkillsOptions(
  value?: DbOrSkillsOptions | null,
): SkillsServiceOptions {
  if (!value) return {};
  if (isDbLike(value)) return { db: value };
  if (typeof value === 'object' && 'db' in value) {
    return value as SkillsServiceOptions;
  }
  return {};
}

export function skillsOptions(
  value?: DbOrSkillsOptions | null,
): SkillsServiceOptions {
  return normalizeSkillsOptions(value);
}

export async function resolveSkillsDb(
  value?: DbOrSkillsOptions | null,
): Promise<Db> {
  return normalizeSkillsOptions(value).db ?? (await getDb());
}

export function parseLocalizedList(value: unknown): LocalizedList {
  if (Array.isArray(value)) {
    const strings = value.filter(
      (entry): entry is string => typeof entry === 'string',
    );
    return { en: strings, ar: strings };
  }
  if (typeof value === 'object' && value !== null) {
    const record = value as { en?: unknown; ar?: unknown };
    const en = Array.isArray(record.en)
      ? record.en.filter((entry): entry is string => typeof entry === 'string')
      : [];
    const ar = Array.isArray(record.ar)
      ? record.ar.filter((entry): entry is string => typeof entry === 'string')
      : [];
    return { en, ar };
  }
  return { en: [], ar: [] };
}

const FALLBACK_TEXT: LocalizedText = { en: '', ar: '' };

export function parseLocalizedText(value: unknown): LocalizedText {
  if (typeof value === 'object' && value !== null) {
    const record = value as { en?: unknown; ar?: unknown };
    const en = typeof record.en === 'string' ? record.en : '';
    const ar = typeof record.ar === 'string' ? record.ar : '';
    if (en.length > 0 || ar.length > 0) {
      return { en: en || ar, ar: ar || en };
    }
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return { en: value, ar: value };
  }
  return { ...FALLBACK_TEXT };
}

function errorCodeOf(error: unknown): string | null {
  if (typeof error !== 'object' || error === null) return null;
  const direct = (error as { code?: unknown }).code;
  if (typeof direct === 'string') return direct;
  const cause = (error as { cause?: unknown }).cause;
  if (typeof cause === 'object' && cause !== null) {
    const nested = (cause as { code?: unknown }).code;
    if (typeof nested === 'string') return nested;
  }
  return null;
}

export function isUniqueViolation(error: unknown): boolean {
  return errorCodeOf(error) === '23505';
}
