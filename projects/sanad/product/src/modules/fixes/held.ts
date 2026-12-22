import 'server-only';
import { and, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { fixLibrary } from '@/db/schema';
import { fixRowToView } from './service';
import type { FixView } from './types';

/** A shared fix hidden after reports; the page decides who may read it. */
export async function getHeldFix(
  id: string,
  dbOverride?: Db,
): Promise<FixView | null> {
  const fixId = typeof id === 'string' ? id.trim() : '';
  if (!fixId) return null;
  const db =
    dbOverride ??
    (globalThis as { __sanadActiveTestDb__?: Db | null }).__sanadActiveTestDb__ ??
    (await getDb());
  const [row] = await db
    .select()
    .from(fixLibrary)
    .where(and(eq(fixLibrary.id, fixId), eq(fixLibrary.status, 'review')))
    .limit(1);
  return row ? fixRowToView(row) : null;
}
