import 'server-only';
import { sql } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { studioPieces, studioVersions, type StudioPiece } from '@/db/schema';
import { AppError, isAppError } from '@/lib/errors';
import { createLessonForStudio, saveLessonDraft } from '@/modules/lesson-editor/service';
import { logEvent } from '@/server/log';
import { canPublishWithoutPerson } from './checks';
import type { StudioBrief, StudioChecks, StudioContentPair } from './types';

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
  brief: StudioBrief;
  content: StudioContentPair;
  checks: StudioChecks;
  critic: unknown;
  criticError: string | null;
  riskLevel: StudioPiece['riskLevel'];
  autoPublishLow: boolean;
  now: Date;
}): Promise<{ version: number; published: boolean }> {
  const { db, piece, brief, content, checks, critic, criticError, riskLevel, now } = input;
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    await txDb.execute(sql`SELECT id FROM studio_pieces WHERE id = ${piece.id} FOR UPDATE`);
    const [current] = await txDb
      .select()
      .from(studioPieces)
      .where(sql`${studioPieces.id} = ${piece.id}`)
      .limit(1);
    if (!current || current.status !== 'checking') {
      throw new AppError('conflict', 409, { detail: 'piece_changed' });
    }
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

    const canAutoPublish =
      input.autoPublishLow &&
      canPublishWithoutPerson({ ...current, riskLevel }, versionRow);
    const outdated = new Date(now);
    outdated.setUTCFullYear(outdated.getUTCFullYear() + 1);
    const publishedAt = canAutoPublish ? now : current.publishedAt;
    const outdatedAfter = canAutoPublish
      ? outdated.toISOString().slice(0, 10)
      : current.outdatedAfter;
    await txDb
      .update(studioPieces)
      .set({
        status: canAutoPublish ? 'published' : 'review',
        latestVersion: version,
        hiddenByReports: false,
        riskLevel,
        trust: 'general_ai',
        returnReason: null,
        publishedVersion: canAutoPublish ? version : current.publishedVersion,
        publishedAt,
        outdatedAfter,
        reviewedBy: null,
        reviewedAt: null,
        updatedAt: now,
      })
      .where(sql`${studioPieces.id} = ${piece.id}`);
    return { version, published: canAutoPublish };
  }).then(async (outcome) => {
    if (
      piece.kind === 'lesson' &&
      brief.replaceLessonSlug &&
      typeof brief.title.en === 'string'
    ) {
      try {
        await saveLessonDraft(
          brief.replaceLessonSlug,
          {
            title: brief.title,
            objectives: brief.objectives.en.map((text, index) => ({
              en: text,
              ar: brief.objectives.ar[index] ?? text,
            })),
            content,
            note: 'Draft created by the content studio',
          },
          { db, actorId: piece.createdBy, source: 'admin' },
        );
      } catch (error) {
        logEvent('warn', 'studio.replace_draft_failed', {
          pieceId: piece.id,
          slug: brief.replaceLessonSlug,
          reason: isAppError(error) ? error.code : 'unknown',
        });
      }
    } else if (outcome.published && piece.kind === 'lesson' && !brief.replaceLessonSlug) {
      try {
        await createLessonForStudio(
          {
            slug: piece.slug,
            moduleSlug: brief.moduleSlug ?? undefined,
            categorySlug: piece.categorySlug,
            level: piece.level,
            title: brief.title,
            objectives: brief.objectives.en.map((text, index) => ({
              en: text,
              ar: brief.objectives.ar[index] ?? text,
            })),
            content,
            actorId: piece.createdBy,
            note: 'Published from the content studio',
            trust: 'general_ai',
          },
          { db },
        );
      } catch (error) {
        logEvent('warn', 'studio.auto_publish_lesson_sync_failed', {
          pieceId: piece.id,
          reason: isAppError(error) ? error.code : 'unknown',
        });
      }
    }
    return outcome;
  });
}
