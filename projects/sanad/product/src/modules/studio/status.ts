import 'server-only';
import { eq, sql, type SQL } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { studioPieces, type StudioPiece } from '@/db/schema';
import { AppError } from '@/lib/errors';
import type { RiskLevel } from '@/modules/safety/types';

/**
 * Work in these fields can hurt somebody even when no single sentence matches
 * a safety rule, so a piece about them never counts as `low` risk.
 */
const CAUTION_CATEGORIES = [
  'electrical',
  'solar',
  'automotive-brakes',
  'automotive-electrical',
  'appliances-hvac',
  'appliances-kitchen-major',
  'appliances-refrigeration',
  'plumbing-water-heaters',
  'metalwork-welding',
  'metalwork-cutting-grinding',
  'agriculture-pests-diseases',
  'agriculture-machinery',
] as const;

export function categoryBaseRisk(categorySlug: string): RiskLevel {
  return CAUTION_CATEGORIES.some(
    (slug) => categorySlug === slug || categorySlug.startsWith(`${slug}-`),
  )
    ? 'caution'
    : 'low';
}

type PieceState = Pick<
  StudioPiece,
  'kind' | 'brief' | 'publishedVersion' | 'latestVersion'
>;

export function replacedLessonSlug(piece: Pick<StudioPiece, 'brief'>): string | null {
  const slug = (piece.brief as { replaceLessonSlug?: unknown } | null)?.replaceLessonSlug;
  return typeof slug === 'string' && slug.length > 0 ? slug : null;
}

/**
 * A published studio lesson is a normal academy lesson: from then on the
 * lesson editor holds its one and only text.
 */
export function isAcademyLesson(piece: PieceState): boolean {
  return (
    piece.kind === 'lesson' &&
    piece.publishedVersion !== null &&
    replacedLessonSlug(piece) === null
  );
}

export function assertChangedInStudio(piece: PieceState): void {
  if (isAcademyLesson(piece)) {
    throw new AppError('conflict', 409, { detail: 'lesson_in_editor' });
  }
}

/** Bringing a piece back must never publish a version nobody published. */
export function statusAfterShow(piece: PieceState): 'published' | 'review' {
  return piece.publishedVersion !== null && piece.publishedVersion === piece.latestVersion
    ? 'published'
    : 'review';
}

/** Replacement texts go to the lesson editor; they are not pages of their own. */
export function notReplacementCondition(): SQL {
  return sql`coalesce(${studioPieces.brief} ->> 'replaceLessonSlug', '') = ''`;
}

export async function lockPiece(tx: Db, pieceId: string): Promise<StudioPiece> {
  await tx.execute(sql`SELECT id FROM studio_pieces WHERE id = ${pieceId} FOR UPDATE`);
  const [piece] = await tx
    .select()
    .from(studioPieces)
    .where(eq(studioPieces.id, pieceId))
    .limit(1);
  if (!piece) throw new AppError('not_found', 404);
  return piece;
}

export function dateInOneYear(now: Date): string {
  return new Date(
    Date.UTC(now.getUTCFullYear() + 1, now.getUTCMonth(), now.getUTCDate()),
  )
    .toISOString()
    .slice(0, 10);
}

/** The chosen "outdated after" date: a real day that is still to come. */
export function nextReviewDate(chosen: string | undefined, now: Date): string {
  if (chosen === undefined) return dateInOneYear(now);
  const parsed = new Date(`${chosen}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(chosen) ||
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== chosen ||
    chosen <= now.toISOString().slice(0, 10)
  ) {
    throw new AppError('bad_request', 400, { detail: 'invalid_date' });
  }
  return chosen;
}
