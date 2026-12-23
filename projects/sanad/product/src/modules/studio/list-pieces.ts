import 'server-only';
import {
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  lte,
  or,
  sql,
  type SQL,
} from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { reports, studioPieces } from '@/db/schema';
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
  // What needs a person: a finished text, a text readers reported, a text past
  // its date, and a piece that could not be written.
  const openReport = sql`exists (select 1 from reports r where r.target_type = 'piece' and r.target_id = ${studioPieces.id} and r.status in ('open', 'reviewing'))`;
  if (filters.includeOutdated) {
    conditions.push(
      or(
        eq(studioPieces.status, 'review'),
        and(
          eq(studioPieces.status, 'published'),
          isNotNull(studioPieces.outdatedAfter),
          lte(studioPieces.outdatedAfter, sql`current_date`),
        ),
        eq(studioPieces.hiddenByReports, true),
        openReport,
        and(
          eq(studioPieces.status, 'draft'),
          sql`${studioPieces.brief} ->> 'lastError' is not null`,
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
    conditions.push(openReport);
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [totalRow] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(studioPieces)
    .where(where);
  const rows = await db
    .select()
    .from(studioPieces)
    .where(where)
    .orderBy(desc(studioPieces.updatedAt), desc(studioPieces.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  const ids = rows.map((row) => row.id);
  const reportRows: Array<{ targetId: string; count: number }> =
    ids.length > 0
      ? await db
          .select({
            targetId: reports.targetId,
            count: sql<number>`count(*)::int`,
          })
          .from(reports)
          .where(
            and(
              eq(reports.targetType, 'piece'),
              inArray(reports.targetId, ids),
              inArray(reports.status, ['open', 'reviewing']),
            ),
          )
          .groupBy(reports.targetId)
      : [];
  const reportCounts = new Map(
    reportRows.map((row) => [row.targetId, Number(row.count ?? 0)]),
  );
  return {
    items: rows.map((row) => ({
      piece: row,
      reportCount: reportCounts.get(row.id) ?? 0,
    })),
    total: Number(totalRow?.total ?? 0),
    page,
    pageSize,
  };
}
