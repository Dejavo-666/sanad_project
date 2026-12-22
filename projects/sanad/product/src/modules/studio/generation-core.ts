import 'server-only';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import type { Db } from '@/db/client';
import { studioPieces, type StudioPiece } from '@/db/schema';
import { AppError } from '@/lib/errors';
import type { Ai } from '@/server/ai';
import type { JobHandle } from '@/server/jobs';
import { studioBriefSchema, type StudioBrief } from './types';

export { loadStudioDocumentContext } from './context';
export type { StudioDocumentContext } from './context';

export const studioJobPayloadSchema = z
  .object({ pieceId: z.string().trim().min(1).max(200) })
  .strict();

export type StudioJobPayload = z.infer<typeof studioJobPayloadSchema>;

export type StudioGenerationOptions = {
  db?: Db;
  ai?: Ai;
  now?: Date;
  handle?: Pick<JobHandle, 'setProgress'>;
};

export type StudioJobDeps = {
  db?: Db;
  ai?: Ai;
};

type GlobalWithStudioDeps = typeof globalThis & {
  __sanadStudioJobDeps__?: StudioJobDeps | null;
};

export function setStudioJobDepsForTests(deps: StudioJobDeps | null): void {
  const store = globalThis as GlobalWithStudioDeps;
  store.__sanadStudioJobDeps__ = deps;
}

export function getGlobalDeps(): StudioJobDeps {
  return (globalThis as GlobalWithStudioDeps).__sanadStudioJobDeps__ ?? {};
}

export function resolveBrief(piece: StudioPiece): StudioBrief {
  const parsed = studioBriefSchema.safeParse(piece.brief);
  if (parsed.success) {
    return parsed.data;
  }
  const fallbackTitle =
    typeof piece.brief?.title === 'object' && piece.brief.title !== null
      ? (piece.brief.title as { en?: unknown; ar?: unknown })
      : {};
  const title = {
    en: typeof fallbackTitle.en === 'string' ? fallbackTitle.en : piece.slug,
    ar: typeof fallbackTitle.ar === 'string' ? fallbackTitle.ar : piece.slug,
  };
  const fallback = studioBriefSchema.safeParse({
    title,
    objectives: {
      en: ['Understand the topic', 'Apply it safely'],
      ar: ['افهم الموضوع', 'طبّقه بأمان'],
    },
  });
  if (!fallback.success) {
    throw new AppError('bad_request', 400, { detail: 'invalid_brief' });
  }
  return fallback.data;
}

export async function claimPieceForGeneration(
  db: Db,
  pieceId: string,
  now: Date,
): Promise<StudioPiece> {
  const [claimed] = await db
    .update(studioPieces)
    .set({ status: 'checking', updatedAt: now })
    .where(and(eq(studioPieces.id, pieceId), eq(studioPieces.status, 'draft')))
    .returning();
  if (!claimed) {
    throw new AppError('conflict', 409, { detail: 'piece_not_draft' });
  }
  return claimed;
}
