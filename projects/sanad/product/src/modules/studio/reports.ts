import 'server-only';
import crypto from 'node:crypto';
import { and, desc, eq, inArray, isNotNull, ne, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { reports, studioPieces, moderationCases } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import { enforceReportRateLimit } from '@/server/rate-limit';
import { resolveStudioActor, type StudioActor } from './review-actions';
import { lockPiece, statusAfterShow } from './status';

export type StudioReportInput = {
  reason?: string | null;
  details?: string | null;
  note?: string | null;
};

export async function reportStudioPiece(
  userId: string,
  pieceId: string,
  input: StudioReportInput = {},
  optionsInput?: { db?: Db; now?: Date } | Db,
): Promise<{
  id: string;
  targetType: 'piece';
  targetId: string;
  reason: string;
  details: string | null;
  status: 'open';
  createdAt: string;
}> {
  const options =
    optionsInput &&
    typeof optionsInput === 'object' &&
    'select' in optionsInput
      ? { db: optionsInput as Db }
      : (optionsInput ?? {});
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  await enforceReportRateLimit(userId, { db, now });
  const [piece] = await db
    .select()
    .from(studioPieces)
    .where(eq(studioPieces.id, pieceId))
    .limit(1);
  // Readers can report what they can read: the published version, also while a
  // newer one is being written or reviewed. Lessons are reported in the academy.
  if (
    !piece ||
    piece.publishedVersion === null ||
    piece.status === 'hidden' ||
    piece.kind === 'lesson'
  ) {
    throw new AppError('not_found', 404);
  }
  const reason =
    typeof input.reason === 'string' && input.reason.trim().length > 0
      ? input.reason.trim().slice(0, 200)
      : 'other';
  const detailsRaw =
    typeof input.details === 'string'
      ? input.details
      : typeof input.note === 'string'
        ? input.note
        : null;
  const details =
    detailsRaw && detailsRaw.trim().length > 0
      ? detailsRaw.trim().slice(0, 2000)
      : null;
  const reportId = crypto.randomUUID();
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await txDb.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`studio-report:${pieceId}`}, 0))`,
    );
    const [inserted] = await txDb
      .insert(reports)
      .values({
        id: reportId,
        reporterId: userId,
        targetType: 'piece',
        targetId: pieceId,
        reason,
        details,
        status: 'open',
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing({
        target: [reports.reporterId, reports.targetType, reports.targetId],
      })
      .returning();
    if (!inserted) {
      throw new AppError('conflict', 409, { detail: 'already_reported' });
    }
    await txDb
      .update(studioPieces)
      .set({ status: 'hidden', hiddenByReports: true, updatedAt: now })
      .where(
        and(
          eq(studioPieces.id, pieceId),
          ne(studioPieces.status, 'hidden'),
          sql`${studioPieces.publishedVersion} is not null`,
          sql`(select count(distinct r.reporter_id) from reports r where r.target_type = 'piece' and r.target_id = ${pieceId} and r.status in ('open', 'reviewing')) >= 3`,
        ),
      );
    return {
      id: inserted.id,
      targetType: 'piece' as const,
      targetId: inserted.targetId,
      reason: inserted.reason,
      details: inserted.details,
      status: 'open' as const,
      createdAt: inserted.createdAt.toISOString(),
    };
  });
}

export const reportPiece = reportStudioPiece;

export async function markStudioReportLookedAt(
  reportId: string,
  actorId: StudioActor,
  optionsInput?: { db?: Db; now?: Date; expectedTargetId?: string } | Db,
): Promise<{ id: string; targetId: string; restoredPiece: boolean }> {
  const options =
    optionsInput &&
    typeof optionsInput === 'object' &&
    'select' in optionsInput
      ? { db: optionsInput as Db }
      : (optionsInput ?? {});
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const expectedTargetId = options.expectedTargetId?.trim() || undefined;
  const actor = await resolveStudioActor(db, actorId);
  const [report] = await db
    .select()
    .from(reports)
    .where(
      and(
        eq(reports.id, reportId),
        inArray(reports.targetType, ['piece', 'lesson', 'fix']),
        expectedTargetId ? eq(reports.targetId, expectedTargetId) : undefined,
      ),
    )
    .limit(1);
  if (!report) throw new AppError('not_found', 404);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await txDb.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${`studio-report:${report.targetId}`}, 0))`,
    );
    if (report.targetType === 'lesson' || report.targetType === 'fix') {
      const [openCase] = await txDb
        .select({ id: moderationCases.id })
        .from(moderationCases)
        .where(
          and(
            eq(moderationCases.targetType, report.targetType),
            eq(moderationCases.targetId, report.targetId),
            eq(moderationCases.status, 'waiting'),
          ),
        )
        .limit(1);
      if (openCase) {
        throw new AppError('conflict', 409, { detail: 'open_case' });
      }
    }
    const [updated] = await txDb
      .update(reports)
      .set({ status: 'resolved', updatedAt: now })
      .where(
        and(
          eq(reports.id, reportId),
          inArray(reports.status, ['open', 'reviewing']),
        ),
      )
      .returning();
    if (!updated) {
      throw new AppError('conflict', 409, { detail: 'already_resolved' });
    }
    const remaining = await txDb
      .select({ id: reports.id })
      .from(reports)
      .where(
        and(
          eq(reports.targetType, report.targetType),
          eq(reports.targetId, report.targetId),
          inArray(reports.status, ['open', 'reviewing']),
        ),
      )
      .limit(1);
    let restoredPiece = false;
    if (remaining.length === 0 && report.targetType === 'piece') {
      const piece = await lockPiece(txDb, report.targetId);
      const [restored] = await txDb
        .update(studioPieces)
        .set({
          status: statusAfterShow(piece),
          hiddenByReports: false,
          updatedAt: now,
        })
        .where(
          and(
            eq(studioPieces.id, piece.id),
            eq(studioPieces.status, 'hidden'),
            eq(studioPieces.hiddenByReports, true),
            isNotNull(studioPieces.publishedVersion),
          ),
        )
        .returning({ id: studioPieces.id });
      restoredPiece = Boolean(restored);
    }
    await audit(
      {
        actorId: actor.id,
        action: 'studio.report_looked_at',
        target: `${report.targetType}:${report.targetId}`,
        data: {
          reportId,
          oldStatus: report.status,
          newStatus: 'resolved',
          restoredPiece,
        },
      },
      txDb,
    );
    return { id: reportId, targetId: report.targetId, restoredPiece };
  });
}

export const lookedAtPieceReport = markStudioReportLookedAt;

export type PieceReportRow = {
  id: string;
  pieceId: string;
  reason: string;
  details: string | null;
  status: string;
  createdAt: string;
  openCaseId: string | null;
};

export async function listReportsForPiece(
  pieceId: string,
  optionsInput?: { db?: Db },
): Promise<PieceReportRow[]> {
  const db = optionsInput?.db ?? (await getDb());
  const rows = await db
    .select({
      id: reports.id,
      targetId: reports.targetId,
      reason: reports.reason,
      details: reports.details,
      status: reports.status,
      createdAt: reports.createdAt,
    })
    .from(reports)
    .where(and(eq(reports.targetType, 'piece'), eq(reports.targetId, pieceId)))
    .orderBy(desc(reports.createdAt));
  return rows.map((row) => ({
    id: row.id,
    pieceId: row.targetId,
    reason: row.reason,
    details: row.details,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    openCaseId: null,
  }));
}
