import 'server-only';
import { and, eq, isNotNull } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { studioPieces, studioVersions, type StudioPiece } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import { syncLessonOnPublish } from './lesson-sync';
import { assertChangedInStudio, dateInOneYear, nextReviewDate } from './status';
import {
  parseActionArgs,
  resolveStudioActor,
  sendBackPiece,
  hidePiece,
  showPiece,
  raisePieceRisk,
  retryPiece,
  type ParsedStudioAction,
  type StudioActor,
} from './review-actions';
import {
  studioChecklistSchema,
  type StudioChecklist,
} from './types';

export {
  resolveStudioActor,
  sendBackPiece,
  hidePiece,
  showPiece,
  raisePieceRisk,
  retryPiece,
};
export type { StudioActor, StudioChecklist };

async function publishInternal(
  parsed: ParsedStudioAction,
  trust: 'general_ai' | 'expert',
): Promise<StudioPiece> {
  const db = parsed.options.db ?? (await getDb());
  const now = parsed.options.now ?? new Date();
  const actor = await resolveStudioActor(db, parsed.actorId);
  const [piece] = await db
    .select()
    .from(studioPieces)
    .where(eq(studioPieces.id, parsed.pieceId))
    .limit(1);
  if (!piece) throw new AppError('not_found', 404);
  const version = parsed.version ?? piece.latestVersion;
  const [versionRow] = await db
    .select()
    .from(studioVersions)
    .where(
      and(eq(studioVersions.pieceId, piece.id), eq(studioVersions.version, version)),
    )
    .limit(1);
  if (!versionRow) throw new AppError('not_found', 404);
  if (trust === 'expert') {
    const checklist = studioChecklistSchema.safeParse(parsed.checklist);
    if (!checklist.success) {
      throw new AppError('bad_request', 400, { detail: 'checklist_required' });
    }
  }
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const [updated] = await txDb
      .update(studioPieces)
      .set({
        status: 'published',
        hiddenByReports: false,
        latestVersion: version,
        trust,
        publishedVersion: version,
        publishedAt: now,
        // A lesson has its own date in the academy.
        outdatedAfter: piece.kind === 'lesson' ? null : dateInOneYear(now),
        returnReason: null,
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
    if (!updated) {
      throw new AppError('conflict', 409, { detail: 'piece_changed' });
    }
    await syncLessonOnPublish(txDb, {
      piece: updated,
      content: versionRow.content,
      actorId: actor.id,
      trust,
    });
    await audit(
      {
        actorId: actor.id,
        action: trust === 'expert' ? 'studio.approve' : 'studio.publish',
        target: `piece:${piece.id}`,
        data: {
          version,
          oldStatus: 'review',
          newStatus: 'published',
          oldTrust: piece.trust,
          newTrust: trust,
          ownPiece: piece.createdBy === actor.id,
          ...(trust === 'expert' ? { checklist: parsed.checklist } : {}),
        },
      },
      txDb,
    );
    return updated;
  });
}

export async function publishPiece(...args: unknown[]): Promise<StudioPiece> {
  return publishInternal(parseActionArgs(args), 'general_ai');
}

export async function approvePiece(...args: unknown[]): Promise<StudioPiece> {
  return publishInternal(parseActionArgs(args), 'expert');
}

export async function markPieceStillCorrect(
  pieceId: string,
  actorId: string,
  outdatedAfter?: string,
  optionsInput?: { db?: Db; now?: Date; version?: number } | Db | null,
): Promise<StudioPiece> {
  const options =
    optionsInput && typeof optionsInput === 'object' && 'select' in optionsInput
      ? { db: optionsInput as Db, version: undefined }
      : (optionsInput ?? {});
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  const actor = await resolveStudioActor(db, actorId);
  const [piece] = await db
    .select()
    .from(studioPieces)
    .where(eq(studioPieces.id, pieceId))
    .limit(1);
  if (!piece) throw new AppError('not_found', 404);
  assertChangedInStudio(piece);
  const version = options.version ?? piece.latestVersion;
  const nextDate = nextReviewDate(outdatedAfter, now);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const [updated] = await txDb
      .update(studioPieces)
      .set({ outdatedAfter: nextDate, updatedAt: now })
      .where(
        and(
          eq(studioPieces.id, piece.id),
          eq(studioPieces.latestVersion, version),
          isNotNull(studioPieces.publishedVersion),
        ),
      )
      .returning();
    if (!updated) throw new AppError('conflict', 409, { detail: 'piece_changed' });
    await audit(
      {
        actorId: actor.id,
        action: 'studio.piece_still_correct',
        target: `piece:${piece.id}`,
        data: {
          oldDate: piece.outdatedAfter ? String(piece.outdatedAfter) : null,
          newDate: nextDate,
        },
      },
      txDb,
    );
    return updated;
  });
}
