import 'server-only';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { fixLibrary, fixLibraryVersions, moderationCases, reports } from '@/db/schema';
import {
  normalizeFixAdminOptions,
  parseFixContent,
  type AdminFixOptions,
  type AdminFixRow,
  type FixVersionRow,
} from './fixes-admin-base';

export * from './fixes-admin-base';
export * from './fixes-checks';
export * from './fixes-versions';

function buildRow(
  row: typeof fixLibrary.$inferSelect,
  openCaseId: string | null = null,
): AdminFixRow {
  return {
    id: row.id,
    productType: row.productType,
    manufacturer: row.manufacturer,
    faultKey: row.faultKey,
    categorySlug: row.categorySlug,
    riskLevel: row.riskLevel,
    trust: row.trust,
    status: row.status,
    version: row.version,
    uses: row.uses,
    solved: row.solved,
    notSolved: row.notSolved,
    reportCount: 0,
    updatedAt: row.updatedAt.toISOString(),
    openCaseId,
  };
}

export async function listAdminFixes(
  input: {
    page?: number;
    pageSize?: number;
    categorySlug?: string;
    reportedOnly?: boolean;
    status?: string;
  } = {},
  optionsInput?: AdminFixOptions | Db | null,
): Promise<{ items: AdminFixRow[]; total: number; page: number; pageSize: number }> {
  const options = normalizeFixAdminOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const pageSize = Math.max(1, Math.min(50, input.pageSize ?? 20));
  const page = Math.max(1, input.page ?? 1);
  const conditions = [];
  if (input.categorySlug) conditions.push(eq(fixLibrary.categorySlug, input.categorySlug));
  if (input.status && ['active', 'hidden', 'review'].includes(input.status)) {
    conditions.push(eq(fixLibrary.status, input.status as 'active' | 'hidden' | 'review'));
  }
  if (input.reportedOnly) {
    conditions.push(
      sql`exists (select 1 from reports r where r.target_type = 'fix' and r.target_id = ${fixLibrary.id} and r.status in ('open', 'reviewing'))`,
    );
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [totalRow] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(fixLibrary)
    .where(where);
  const rows = await db
    .select()
    .from(fixLibrary)
    .where(where)
    .orderBy(desc(fixLibrary.updatedAt), desc(fixLibrary.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);
  const fixIds = rows.map((row) => row.id);
  const openCases: Array<{ id: string; targetId: string }> =
    fixIds.length > 0
      ? await db
          .select({ id: moderationCases.id, targetId: moderationCases.targetId })
          .from(moderationCases)
          .where(
            and(
              eq(moderationCases.targetType, 'fix'),
              inArray(moderationCases.targetId, fixIds),
              eq(moderationCases.status, 'waiting'),
            ),
          )
      : [];
  const reportRows =
    fixIds.length > 0
      ? await db
          .select({
            targetId: reports.targetId,
            count: sql<number>`count(distinct ${reports.reporterId})::int`,
          })
          .from(reports)
          .where(
            and(
              eq(reports.targetType, 'fix'),
              inArray(reports.targetId, fixIds),
              inArray(reports.status, ['open', 'reviewing']),
            ),
          )
          .groupBy(reports.targetId)
      : [];
  const openCaseMap = new Map(openCases.map((row) => [row.targetId, row.id]));
  const reportCountMap = new Map(
    reportRows.map((row) => [row.targetId, Number(row.count ?? 0)]),
  );
  return {
    items: rows.map((row) => ({
      ...buildRow(row, openCaseMap.get(row.id) ?? null),
      reportCount: reportCountMap.get(row.id) ?? 0,
    })),
    total: Number(totalRow?.total ?? 0),
    page,
    pageSize,
  };
}

export async function getAdminFix(
  fixId: string,
  optionsInput?: AdminFixOptions | Db | null,
): Promise<{
  fix: AdminFixRow;
  content: ReturnType<typeof parseFixContent>;
  versions: FixVersionRow[];
  reports: Array<{
    id: string;
    reason: string;
    details: string | null;
    status: string;
    createdAt: string;
  }>;
} | null> {
  const options = normalizeFixAdminOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const [row] = await db
    .select()
    .from(fixLibrary)
    .where(eq(fixLibrary.id, fixId))
    .limit(1);
  if (!row) return null;
  const [versionRows, reportRows, reportCount, openCases] = await Promise.all([
    db
      .select()
      .from(fixLibraryVersions)
      .where(eq(fixLibraryVersions.fixId, fixId))
      .orderBy(desc(fixLibraryVersions.version)),
    db
      .select({
        id: reports.id,
        reason: reports.reason,
        details: reports.details,
        status: reports.status,
        createdAt: reports.createdAt,
      })
      .from(reports)
      .where(and(eq(reports.targetType, 'fix'), eq(reports.targetId, fixId)))
      .orderBy(desc(reports.createdAt)),
    db
      .select({ count: sql<number>`count(distinct ${reports.reporterId})::int` })
      .from(reports)
      .where(
        and(
          eq(reports.targetType, 'fix'),
          eq(reports.targetId, fixId),
          inArray(reports.status, ['open', 'reviewing']),
        ),
      ),
    db
      .select({ id: moderationCases.id })
      .from(moderationCases)
      .where(
        and(
          eq(moderationCases.targetType, 'fix'),
          eq(moderationCases.targetId, fixId),
          eq(moderationCases.status, 'waiting'),
        ),
      )
      .limit(1),
  ]);
  const content = parseFixContent(row.content);
  return {
    fix: {
      ...buildRow(row, openCases[0]?.id ?? null),
      reportCount: Number(reportCount[0]?.count ?? 0),
    },
    content,
    versions: versionRows.map((v) => ({
      version: v.version,
      content: parseFixContent(v.content),
      note: v.note,
      editedBy: v.editedBy,
      createdAt: v.createdAt.toISOString(),
    })),
    reports: reportRows.map((r) => ({
      id: r.id,
      reason: r.reason,
      details: r.details,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}
