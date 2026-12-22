import 'server-only';
import { and, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { lessons, studioPieces, studioVersions, type StudioPiece } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { lessonContentSchema } from '@/modules/academy/types';
import { saveLessonDraft } from '@/modules/lesson-editor/service';
import { createLessonForStudio } from '@/modules/lesson-editor/studio';
import { audit } from '@/server/audit';
import { logEvent } from '@/server/log';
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
  STUDIO_RETURN_REASON_MIN,
  studioBriefSchema,
  studioChecklistSchema,
  type StudioBrief,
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

function briefOf(piece: StudioPiece): StudioBrief {
  const parsed = studioBriefSchema.safeParse(piece.brief);
  if (parsed.success) return parsed.data;
  return {
    title: { en: piece.slug, ar: piece.slug },
    objectives: { en: [], ar: [] },
    languageFirst: 'en',
    documentIds: [],
  };
}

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
  const outdated = new Date(now);
  outdated.setUTCFullYear(outdated.getUTCFullYear() + 1);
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
        outdatedAfter: outdated.toISOString().slice(0, 10),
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

async function syncLessonAfterPublish(
  parsed: ParsedStudioAction,
  piece: StudioPiece,
  trust: 'general_ai' | 'expert',
  db: Db,
): Promise<void> {
  if (piece.kind !== 'lesson') return;
  const version = piece.publishedVersion ?? piece.latestVersion;
  const [versionRow] = await db
    .select()
    .from(studioVersions)
    .where(
      and(eq(studioVersions.pieceId, piece.id), eq(studioVersions.version, version)),
    )
    .limit(1);
  if (!versionRow) return;
  const brief = briefOf(piece);
  const stored = versionRow.content as unknown as { en?: unknown; ar?: unknown };
  const en = lessonContentSchema.safeParse(stored.en);
  const ar = lessonContentSchema.safeParse(stored.ar);
  if (!en.success || !ar.success) return;
  const objectives = brief.objectives.en.map((text, index) => ({
    en: text,
    ar: brief.objectives.ar[index] ?? text,
  }));
  try {
    if (brief.replaceLessonSlug) {
      await saveLessonDraft(
        brief.replaceLessonSlug,
        {
          title: brief.title,
          objectives,
          content: { en: en.data, ar: ar.data },
          note: 'Updated from the content studio',
        },
        { db, actorId: parsed.actorId, source: 'admin' },
      );
      return;
    }
    const [existingLesson] = await db
      .select({ id: lessons.id })
      .from(lessons)
      .where(eq(lessons.slug, piece.slug))
      .limit(1);
    if (existingLesson) return;
    await createLessonForStudio(
      {
        slug: piece.slug,
        moduleSlug: brief.moduleSlug ?? undefined,
        categorySlug: piece.categorySlug,
        level: piece.level,
        title: brief.title,
        objectives,
        content: { en: en.data, ar: ar.data },
        actorId: parsed.actorId,
        note: 'Published from the content studio',
        trust,
      },
      { db },
    );
  } catch (error) {
    logEvent('warn', 'studio.publish_lesson_sync_failed', {
      pieceId: piece.id,
      reason: error instanceof Error ? error.name : 'unknown',
    });
  }
}

export async function publishPiece(...args: unknown[]): Promise<StudioPiece> {
  const parsed = parseActionArgs(args);
  const result = await publishInternal(parsed, 'general_ai');
  const db = parsed.options.db ?? (await getDb());
  await syncLessonAfterPublish(parsed, result, 'general_ai', db);
  return result;
}

export async function approvePiece(...args: unknown[]): Promise<StudioPiece> {
  const parsed = parseActionArgs(args);
  const result = await publishInternal(parsed, 'expert');
  const db = parsed.options.db ?? (await getDb());
  await syncLessonAfterPublish(parsed, result, 'expert', db);
  return result;
}

export async function markPieceStillCorrect(
  pieceId: string,
  actorId: string,
  outdatedAfter?: string,
  optionsInput?: { db?: Db; now?: Date } | Db | null,
): Promise<StudioPiece> {
  const options =
    optionsInput && typeof optionsInput === 'object' && 'select' in optionsInput
      ? { db: optionsInput as Db }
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
  let nextDate: string;
  if (outdatedAfter !== undefined) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(outdatedAfter)) {
      throw new AppError('bad_request', 400, { detail: 'invalid_date' });
    }
    const parsedDate = new Date(`${outdatedAfter}T00:00:00.000Z`);
    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== outdatedAfter
    ) {
      throw new AppError('bad_request', 400, { detail: 'invalid_date' });
    }
    nextDate = outdatedAfter;
  } else {
    const date = new Date(
      Date.UTC(now.getUTCFullYear() + 1, now.getUTCMonth(), now.getUTCDate()),
    );
    nextDate = date.toISOString().slice(0, 10);
  }
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const [updated] = await txDb
      .update(studioPieces)
      .set({ outdatedAfter: nextDate, updatedAt: now })
      .where(eq(studioPieces.id, piece.id))
      .returning();
    if (!updated) throw new AppError('internal', 500);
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

export async function sendBackPieceChecked(...args: unknown[]): Promise<StudioPiece> {
  const parsed = parseActionArgs(args);
  const reason = (parsed.reason ?? '').trim();
  if (reason.length < STUDIO_RETURN_REASON_MIN || reason.length > 1000) {
    throw new AppError('bad_request', 400, { detail: 'reason_required' });
  }
  return sendBackPiece(...args);
}
