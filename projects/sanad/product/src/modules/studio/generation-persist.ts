import 'server-only';
import { eq, sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { studioPieces, studioVersions, type StudioPiece } from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import { logEvent } from '@/server/log';
import { canPublishWithoutPerson, combineRiskLevel } from './checks';
import { syncLessonOnPublish } from './lesson-sync';
import { dateInOneYear, lockPiece } from './status';
import type { StudioChecks, StudioContentPair } from './types';

export function markDraftAfterFailure(
  db: Db,
  pieceId: string,
  error: unknown,
  now: Date,
): Promise<void> {
  const errorCode = isAppError(error) ? error.code : 'internal';
  return db
    .update(studioPieces)
    .set({
      status: 'draft',
      brief: sql`jsonb_set(coalesce(${studioPieces.brief}, '{}'::jsonb), '{lastError}', to_jsonb(${errorCode}::text), true)`,
      updatedAt: now,
    })
    .where(
      sql`${studioPieces.id} = ${pieceId} and ${studioPieces.status} = 'checking'`,
    )
    .then(() => undefined);
}

export async function saveVersionAndFinish(input: {
  db: Db;
  piece: StudioPiece;
  content: StudioContentPair;
  checks: StudioChecks;
  critic: unknown;
  criticError: string | null;
  riskLevel: StudioPiece['riskLevel'];
  autoPublishLow: boolean;
  now: Date;
}): Promise<{ version: number; published: boolean }> {
  const { db, piece, content, checks, critic, criticError, now } = input;
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const current = await lockPiece(txDb, piece.id);
    if (current.status !== 'checking') {
      throw new AppError('conflict', 409, { detail: 'piece_changed' });
    }
    // The risk may have been raised by a person while the text was written.
    const riskLevel = combineRiskLevel(current.riskLevel, input.riskLevel);
    const [maxRow] = await txDb
      .select({ version: sql<number>`coalesce(max(${studioVersions.version}), 0)::int` })
      .from(studioVersions)
      .where(sql`${studioVersions.pieceId} = ${piece.id}`);
    const version = Math.max(Number(maxRow?.version ?? 0), current.latestVersion) + 1;
    const [versionRow] = await txDb
      .insert(studioVersions)
      .values({
        pieceId: piece.id,
        version,
        content: { en: content.en, ar: content.ar } as unknown as Record<string, unknown>,
        checks: checks as unknown as Record<string, unknown>,
        critic: critic ?? null,
        criticError,
        note: null,
        editedBy: null,
        createdAt: now,
      })
      .returning();
    if (!versionRow) throw new AppError('internal', 500);

    let published =
      input.autoPublishLow &&
      canPublishWithoutPerson({ ...current, riskLevel }, versionRow);
    if (published && current.kind === 'lesson') {
      try {
        // A savepoint: when the academy refuses the lesson, the finished text
        // is kept and waits for a person instead.
        await txDb.transaction((inner) =>
          syncLessonOnPublish(inner as unknown as Db, {
            piece: current,
            content,
            actorId: current.createdBy,
            trust: 'general_ai',
          }),
        );
      } catch (error) {
        published = false;
        logEvent('warn', 'studio.auto_publish_lesson_failed', {
          pieceId: piece.id,
          reason: isAppError(error) ? error.code : 'unknown',
        });
      }
    }
    await txDb
      .update(studioPieces)
      .set({
        status: published ? 'published' : 'review',
        latestVersion: version,
        hiddenByReports: false,
        riskLevel,
        trust: 'general_ai',
        returnReason: null,
        brief: sql`${studioPieces.brief} - 'lastError'`,
        ...(published
          ? {
              publishedVersion: version,
              publishedAt: now,
              // A lesson has its own date in the academy.
              outdatedAfter: current.kind === 'lesson' ? null : dateInOneYear(now),
            }
          : {}),
        reviewedBy: null,
        reviewedAt: null,
        updatedAt: now,
      })
      .where(eq(studioPieces.id, piece.id));
    return { version, published };
  });
}
