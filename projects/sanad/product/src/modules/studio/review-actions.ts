import 'server-only';
import { and, eq, inArray, isNotNull, ne, or } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { studioPieces, userProfiles, type StudioPiece, type UserRole } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import { startStudioPiece } from './service';
import { assertChangedInStudio, lockPiece, statusAfterShow } from './status';

export type ActionOptions = { db?: Db; now?: Date };
export type StudioActor = string | { id: string; role?: UserRole };

export type ParsedStudioAction = {
  pieceId: string;
  actorId: string;
  version?: number;
  checklist?: unknown;
  reason?: string;
  note?: string | null;
  riskLevel?: string;
  options: ActionOptions;
};

function normalizeOptions(value: unknown): ActionOptions {
  if (
    value &&
    typeof value === 'object' &&
    'select' in value &&
    typeof (value as { select?: unknown }).select === 'function'
  ) {
    return { db: value as Db };
  }
  if (value && typeof value === 'object') return value as ActionOptions;
  return {};
}

export function parseActionArgs(args: readonly unknown[]): ParsedStudioAction {
  const first = args[0];
  if (typeof first === 'string') {
    const second = args[1];
    const actorId =
      typeof second === 'string'
        ? second
        : typeof second === 'object' && second !== null && 'actorId' in second
          ? String((second as { actorId: unknown }).actorId)
          : typeof second === 'object' && second !== null && 'id' in second
            ? String((second as { id: unknown }).id)
            : '';
    let cursor = 2;
    let version: number | undefined;
    if (typeof args[cursor] === 'number') {
      version = args[cursor] as number;
      cursor += 1;
    }
    const extra =
      typeof args[cursor] === 'object' && args[cursor] !== null
        ? (args[cursor] as Record<string, unknown>)
        : {};
    const parsedVersion = (extra as { version?: unknown }).version;
    if (typeof parsedVersion === 'number' && Number.isFinite(parsedVersion)) {
      version = parsedVersion;
    }
    const options = normalizeOptions(args[cursor + 1] ?? extra);
    return {
      pieceId: first,
      actorId,
      version,
      checklist: extra.checklist,
      reason: typeof extra.reason === 'string' ? extra.reason : undefined,
      note: typeof extra.note === 'string' ? extra.note : null,
      riskLevel: typeof extra.riskLevel === 'string' ? extra.riskLevel : undefined,
      options,
    };
  }
  const record =
    typeof first === 'object' && first !== null
      ? (first as Record<string, unknown>)
      : {};
  const actor = record.actorId ?? record.actor ?? (typeof args[1] === 'string' ? args[1] : '');
  const actorId =
    typeof actor === 'string'
      ? actor
      : typeof actor === 'object' && actor !== null && 'id' in actor
        ? String((actor as { id: unknown }).id)
        : '';
  return {
    pieceId: String(record.pieceId ?? record.id ?? ''),
    actorId,
    version:
      typeof record.version === 'number' && Number.isFinite(record.version)
        ? record.version
        : undefined,
    checklist: record.checklist,
    reason: typeof record.reason === 'string' ? record.reason : undefined,
    note: typeof record.note === 'string' ? record.note : null,
    riskLevel: typeof record.riskLevel === 'string' ? record.riskLevel : undefined,
    options: normalizeOptions(record.options ?? args[1] ?? args[2]),
  };
}

export async function resolveStudioActor(
  db: Db,
  actor: StudioActor,
): Promise<{ id: string; role: UserRole }> {
  const id = typeof actor === 'string' ? actor : actor?.id ?? '';
  if (!id) throw new AppError('forbidden', 403, { detail: 'reviewer_required' });
  const [profile] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, id))
    .limit(1);
  const role = profile?.role ?? (typeof actor === 'object' ? actor.role ?? 'user' : 'user');
  if (role !== 'reviewer' && role !== 'admin') {
    throw new AppError('forbidden', 403, { detail: 'reviewer_required' });
  }
  return { id, role };
}

export async function sendBackPiece(...args: unknown[]): Promise<StudioPiece> {
  const parsed = parseActionArgs(args);
  const db = parsed.options.db ?? (await getDb());
  const now = parsed.options.now ?? new Date();
  const actor = await resolveStudioActor(db, parsed.actorId);
  const reason = (parsed.reason ?? '').trim();
  if (reason.length < 10 || reason.length > 1000) {
    throw new AppError('bad_request', 400, { detail: 'reason_required' });
  }
  const [piece] = await db
    .select()
    .from(studioPieces)
    .where(eq(studioPieces.id, parsed.pieceId))
    .limit(1);
  if (!piece) throw new AppError('not_found', 404);
  const version = parsed.version ?? piece.latestVersion;
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const [updated] = await txDb
      .update(studioPieces)
      .set({
        status: 'returned',
        returnReason: reason,
        reviewedBy: actor.id,
        reviewedAt: now,
        updatedAt: now,
      })
      .where(
        and(
          eq(studioPieces.id, piece.id),
          eq(studioPieces.status, 'review'),
          eq(studioPieces.latestVersion, version),
        ),
      )
      .returning();
    if (!updated) throw new AppError('conflict', 409, { detail: 'piece_changed' });
    await audit(
      {
        actorId: actor.id,
        action: 'studio.send_back',
        target: `piece:${piece.id}`,
        data: { version, oldStatus: 'review', newStatus: 'returned', reasonLength: reason.length },
      },
      txDb,
    );
    return updated;
  });
}

export async function hidePiece(...args: unknown[]): Promise<StudioPiece> {
  const parsed = parseActionArgs(args);
  const db = parsed.options.db ?? (await getDb());
  const now = parsed.options.now ?? new Date();
  const actor = await resolveStudioActor(db, parsed.actorId);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const piece = await lockPiece(txDb, parsed.pieceId);
    assertChangedInStudio(piece);
    const version = parsed.version ?? piece.latestVersion;
    const [updated] = await txDb
      .update(studioPieces)
      .set({ status: 'hidden', hiddenByReports: false, updatedAt: now })
      .where(
        and(
          eq(studioPieces.id, piece.id),
          ne(studioPieces.status, 'hidden'),
          // Also while a published piece is written again, or when that failed:
          // readers still see its published version.
          or(
            isNotNull(studioPieces.publishedVersion),
            inArray(studioPieces.status, ['review', 'returned']),
          ),
          eq(studioPieces.latestVersion, version),
        ),
      )
      .returning();
    if (!updated) throw new AppError('conflict', 409, { detail: 'piece_changed' });
    await audit(
      {
        actorId: actor.id,
        action: 'studio.hide',
        target: `piece:${piece.id}`,
        data: { version, oldStatus: piece.status, newStatus: 'hidden' },
      },
      txDb,
    );
    return updated;
  });
}

export async function showPiece(...args: unknown[]): Promise<StudioPiece> {
  const parsed = parseActionArgs(args);
  const db = parsed.options.db ?? (await getDb());
  const now = parsed.options.now ?? new Date();
  const actor = await resolveStudioActor(db, parsed.actorId);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const piece = await lockPiece(txDb, parsed.pieceId);
    assertChangedInStudio(piece);
    const version = parsed.version ?? piece.latestVersion;
    const nextStatus = statusAfterShow(piece);
    const [updated] = await txDb
      .update(studioPieces)
      .set({ status: nextStatus, hiddenByReports: false, updatedAt: now })
      .where(
        and(
          eq(studioPieces.id, piece.id),
          eq(studioPieces.status, 'hidden'),
          eq(studioPieces.latestVersion, version),
        ),
      )
      .returning();
    if (!updated) throw new AppError('conflict', 409, { detail: 'piece_changed' });
    await audit(
      {
        actorId: actor.id,
        action: 'studio.show',
        target: `piece:${piece.id}`,
        data: { version, oldStatus: 'hidden', newStatus: nextStatus },
      },
      txDb,
    );
    return updated;
  });
}

const RISK_RANK: Record<string, number> = {
  low: 0,
  caution: 1,
  high: 2,
  professional_only: 3,
};

export async function raisePieceRisk(...args: unknown[]): Promise<StudioPiece> {
  const parsed = parseActionArgs(args);
  const db = parsed.options.db ?? (await getDb());
  const now = parsed.options.now ?? new Date();
  const actor = await resolveStudioActor(db, parsed.actorId);
  const next = parsed.riskLevel;
  if (
    next !== 'low' &&
    next !== 'caution' &&
    next !== 'high' &&
    next !== 'professional_only'
  ) {
    throw new AppError('bad_request', 400, { detail: 'invalid_risk' });
  }
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const piece = await lockPiece(txDb, parsed.pieceId);
    if (parsed.version !== undefined && parsed.version !== piece.latestVersion) {
      throw new AppError('conflict', 409, { detail: 'piece_changed' });
    }
    if ((RISK_RANK[next] ?? 0) < (RISK_RANK[piece.riskLevel] ?? 0)) {
      throw new AppError('bad_request', 400, { detail: 'cannot_lower_risk' });
    }
    if (next === piece.riskLevel) return piece;
    const [updated] = await txDb
      .update(studioPieces)
      .set({ riskLevel: next, updatedAt: now })
      .where(eq(studioPieces.id, piece.id))
      .returning();
    if (!updated) throw new AppError('internal', 500);
    await audit(
      {
        actorId: actor.id,
        action: 'studio.raise_risk',
        target: `piece:${piece.id}`,
        data: {
          version: piece.latestVersion,
          oldRisk: piece.riskLevel,
          newRisk: next,
        },
      },
      txDb,
    );
    return updated;
  });
}

export async function retryPiece(...args: unknown[]): Promise<{
  piece: StudioPiece;
  jobId: string;
}> {
  const parsed = parseActionArgs(args);
  const db = parsed.options.db ?? (await getDb());
  const now = parsed.options.now ?? new Date();
  const actor = await resolveStudioActor(db, parsed.actorId);
  // Together or not at all: a piece must not be a draft without its job, nor
  // have a job that finds it in another state.
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const piece = await lockPiece(txDb, parsed.pieceId);
    assertChangedInStudio(piece);
    if (
      !['draft', 'returned', 'review'].includes(piece.status) ||
      (parsed.version !== undefined && parsed.version !== piece.latestVersion)
    ) {
      throw new AppError('conflict', 409, { detail: 'piece_changed' });
    }
    const brief = { ...(piece.brief as Record<string, unknown>) };
    delete brief.lastError;
    const [updated] = await txDb
      .update(studioPieces)
      .set({
        status: 'draft',
        hiddenByReports: false,
        returnReason: null,
        brief,
        updatedAt: now,
      })
      .where(eq(studioPieces.id, piece.id))
      .returning();
    if (!updated) throw new AppError('internal', 500);
    const { jobId } = await startStudioPiece(piece.id, actor.id, { db: txDb });
    await audit(
      {
        actorId: actor.id,
        action: 'studio.retry',
        target: `piece:${piece.id}`,
        data: {
          version: piece.latestVersion,
          oldStatus: piece.status,
          newStatus: 'draft',
          jobId,
        },
      },
      txDb,
    );
    return { piece: { ...updated, jobId }, jobId };
  });
}
