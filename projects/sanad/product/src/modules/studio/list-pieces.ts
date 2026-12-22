import 'server-only';
import {
  and,
  desc,
  eq,
  isNotNull,
  lte,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { studioPieces } from '@/db/schema';
import type { StudioKind, StudioStatus } from './types';

export type StudioPieceListFilters = {
  kind?: StudioKind;
  categorySlug?: string;
  status?: StudioStatus;
  reportedOnly?: boolean;
  includeOutdated?: boolean;
  outdatedOnly?: boolean;
  page?: number;
  pageSize?: number;
};

export type StudioPieceListRow = {
  piece: typeof studioPieces.$inferSelect;
  reportCount: number;
};

function resolveDb(optionsInput?: { db?: Db } | Db | null): Promise<Db> | Db {
  if (!optionsInput) return getDb();
  if ('select' in optionsInput) return optionsInput;
  return optionsInput.db ?? getDb();
}

export async function listStudioPieces(
  filters: StudioPieceListFilters = {},
  optionsInput?: { db?: Db } | Db | null,
): Promise<{ items: StudioPieceListRow[]; total: number; page: number; pageSize: number }> {
  const db = await resolveDb(optionsInput);
  const pageSize = Math.max(1, Math.min(50, filters.pageSize ?? 20));
  const page = Math.max(1, filters.page ?? 1);
  const conditions: SQL[] = [];
  if (filters.kind) conditions.push(eq(studioPieces.kind, filters.kind));
  if (filters.categorySlug) conditions.push(eq(studioPieces.categorySlug, filters.categorySlug));
  if (filters.status) conditions.push(eq(studioPieces.status, filters.status));
  if (filters.includeOutdated) {
    conditions.push(
      or(
        eq(studioPieces.status, 'review'),
        and(
          eq(studioPieces.status, 'published'),
          isNotNull(studioPieces.outdatedAfter),
          lte(studioPieces.outdatedAfter, sql`current_date`),
        ),
      )!,
    );
  }
  if (filters.outdatedOnly) {
    conditions.push(
      and(
        isNotNull(studioPieces.outdatedAfter),
        lte(studioPieces.outdatedAfter, sql`current_date`),
      )!,
    );
  }
  if (filters.reportedOnly) {
    conditions.push(
      sql`exists (select 1 from reports r where r.target_type = 'piece' and r.target_id = ${studioPieces.id} and r.status in ('open', 'reviewing'))`,
    );
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const rows = await db
    .select({
      piece: studioPieces,
      reportCount: sql<number>`(select count(*)::int from reports r where r.target_type = 'piece' and r.target_id = ${studioPieces.id} and r.status in ('open', 'reviewing'))`,
      total: sql<number>`count(*) over()::int`,
    })
    .from(studioPieces)
    .where(where)
    .orderBy(desc(studioPieces.updatedAt), desc(studioPieces.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  let total = Number(rows[0]?.total ?? 0);
  if (rows.length === 0 && page > 1) {
    const [countRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(studioPieces)
      .where(where);
    total = Number(countRow?.count ?? 0);
  }
  return {
    items: rows.map((row) => ({
      piece: row.piece,
      reportCount: Number(row.reportCount ?? 0),
    })),
    total,
    page,
    pageSize,
  };
}
