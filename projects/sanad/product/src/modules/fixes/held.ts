import 'server-only';
import { eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { fixLibrary } from '@/db/schema';
import { logEvent } from '@/server/log';

type GlobalWithActiveDb = typeof globalThis & {
  __sanadActiveTestDb__?: Db | null;
};

export async function getHeldFixSummary(
  id: string,
  dbOverride?: Db,
): Promise<{ id: string; productType: string; faultKey: string } | null> {
  const fixId = typeof id === 'string' ? id.trim() : '';
  if (!fixId) return null;
  const store = globalThis as GlobalWithActiveDb;
  const active = store.__sanadActiveTestDb__;
  if (!dbOverride && !active && process.env.NODE_ENV === 'test') {
    return null;
  }
  try {
    const db = dbOverride ?? active ?? (await getDb());
    const [row] = await db
      .select({
        id: fixLibrary.id,
        productType: fixLibrary.productType,
        faultKey: fixLibrary.faultKey,
        status: fixLibrary.status,
      })
      .from(fixLibrary)
      .where(eq(fixLibrary.id, fixId))
      .limit(1);
    if (!row || row.status !== 'review') return null;
    return { id: row.id, productType: row.productType, faultKey: row.faultKey };
  } catch (error) {
    logEvent('warn', 'fixes.held_summary_failed', {
      fixId,
      message: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}
