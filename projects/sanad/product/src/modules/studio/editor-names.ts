import 'server-only';
import { inArray } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { user } from '@/db/schema';

/** Names of the people who saved versions; reviewers see who changed what. */
export async function editorNames(
  ids: ReadonlyArray<string | null>,
  options: { db?: Db } = {},
): Promise<Map<string, string>> {
  const wanted = Array.from(new Set(ids.filter((id): id is string => Boolean(id))));
  if (wanted.length === 0) return new Map();
  const db = options.db ?? (await getDb());
  const rows = await db
    .select({ id: user.id, name: user.name })
    .from(user)
    .where(inArray(user.id, wanted));
  return new Map(rows.map((row) => [row.id, row.name]));
}
