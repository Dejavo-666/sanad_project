import 'server-only';
import type { Db } from '@/db/client';

export type AdminLessonOptions = { db?: Db; now?: Date };

export function normalizeAdminLessonOptions(
  value?: AdminLessonOptions | Db | null,
): AdminLessonOptions {
  if (!value) return {};
  if (
    'select' in value &&
    typeof (value as { select?: unknown }).select === 'function'
  ) {
    return { db: value as Db };
  }
  return value as AdminLessonOptions;
}
