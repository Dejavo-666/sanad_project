import 'server-only';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { studioPieces, studioVersions, type StudioPiece } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { lessonContentSchema, type LessonContent } from '@/modules/academy/types';
import { diffLessonContents } from '@/modules/lesson-editor/diff';
import { audit } from '@/server/audit';
import { loadStudioDocumentContext } from './context';
import { combineRiskLevel, runStudioChecks } from './checks';
import { assertChangedInStudio, lockPiece } from './status';
import { studioBriefSchema, type StudioBrief, type StudioChecks } from './types';
import {
  normalizeStudioServiceOptions,
  type StudioServiceOptions,
} from './service';

export type StudioVersionRow = typeof studioVersions.$inferSelect;

export async function listStudioVersions(
  pieceId: string,
  optionsInput?: StudioServiceOptions | Db | null,
): Promise<StudioVersionRow[]> {
  const options = normalizeStudioServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  return db
    .select()
    .from(studioVersions)
    .where(eq(studioVersions.pieceId, pieceId))
    .orderBy(desc(studioVersions.version));
}

export async function getStudioVersion(
  pieceId: string,
  version: number,
  optionsInput?: StudioServiceOptions | Db | null,
): Promise<StudioVersionRow | null> {
  const options = normalizeStudioServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const [row] = await db
    .select()
    .from(studioVersions)
    .where(
      and(eq(studioVersions.pieceId, pieceId), eq(studioVersions.version, version)),
    )
    .limit(1);
  return row ?? null;
}

export async function compareStudioVersions(
  pieceId: string,
  fromVersion: number,
  toVersion: number,
  optionsInput?: StudioServiceOptions | Db | null,
): Promise<{
  en: ReturnType<typeof diffLessonContents>;
  ar: ReturnType<typeof diffLessonContents>;
}> {
  const options = normalizeStudioServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const rows = await db
    .select()
    .from(studioVersions)
    .where(
      and(
        eq(studioVersions.pieceId, pieceId),
        inArray(studioVersions.version, [fromVersion, toVersion]),
      ),
    );
  const from = rows.find((row) => row.version === fromVersion);
  const to = rows.find((row) => row.version === toVersion);
  if (!from || !to) throw new AppError('not_found', 404);
  const fromContent = from.content as unknown as { en?: LessonContent; ar?: LessonContent };
  const toContent = to.content as unknown as { en?: LessonContent; ar?: LessonContent };
  return {
    en: diffLessonContents(fromContent.en, toContent.en),
    ar: diffLessonContents(fromContent.ar, toContent.ar),
  };
}

export async function saveStudioVersion(
  pieceId: string,
  input: {
    content: { en: LessonContent; ar: LessonContent };
    note?: string | null;
    actorId?: string | null;
    expectedVersion?: number | null;
  },
  optionsInput?: StudioServiceOptions | Db | null,
): Promise<{ piece: StudioPiece; version: StudioVersionRow }> {
  const options = normalizeStudioServiceOptions(optionsInput);
  const db = options.db ?? (await getDb());
  const content = {
    en: lessonContentSchema.parse(input.content.en),
    ar: lessonContentSchema.parse(input.content.ar),
  };
  const [piece] = await db
    .select()
    .from(studioPieces)
    .where(eq(studioPieces.id, pieceId))
    .limit(1);
  if (!piece) throw new AppError('not_found', 404);
  const briefParsed = studioBriefSchema.safeParse(piece.brief);
  const brief: StudioBrief = briefParsed.success
    ? briefParsed.data
    : {
        title: { en: piece.slug, ar: piece.slug },
        objectives: { en: [], ar: [] },
        languageFirst: 'en',
        documentIds: [],
      };
  const docs = await loadStudioDocumentContext(db, piece.createdBy, brief.documentIds);
  const checks: StudioChecks = runStudioChecks({
    kind: piece.kind,
    slug: piece.slug,
    categorySlug: piece.categorySlug,
    level: piece.level,
    title: brief.title,
    objectives: brief.objectives.en.map((text, index) => ({
      en: text,
      ar: brief.objectives.ar[index] ?? text,
    })),
    content,
    documentTexts: docs.map((doc) => doc.text),
  });
  const now = new Date();
  const expectedVersion = input.expectedVersion ?? null;
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const current = await lockPiece(txDb, pieceId);
    assertChangedInStudio(current);
    if (current.status === 'checking') {
      // The AI is writing this piece now; its result would be lost.
      throw new AppError('conflict', 409, { detail: 'piece_changed' });
    }
    if (expectedVersion !== null) {
      const editable =
        current.status === 'review' ||
        current.status === 'published' ||
        current.status === 'returned' ||
        current.status === 'hidden' ||
        // A rewrite that failed leaves the last text; it may be improved by hand.
        (current.status === 'draft' && Boolean(current.brief.lastError));
      if (!editable || current.latestVersion !== expectedVersion) {
        throw new AppError('conflict', 409, { detail: 'piece_changed' });
      }
    }
    const [maxRow] = await txDb
      .select({ version: sql<number>`coalesce(max(${studioVersions.version}), 0)::int` })
      .from(studioVersions)
      .where(eq(studioVersions.pieceId, pieceId));
    const version = Math.max(Number(maxRow?.version ?? 0), current.latestVersion) + 1;
    const [versionRow] = await txDb
      .insert(studioVersions)
      .values({
        pieceId,
        version,
        content: { en: content.en, ar: content.ar } as unknown as Record<string, unknown>,
        checks: checks as unknown as Record<string, unknown>,
        critic: null,
        criticError: null,
        note: input.note ?? null,
        editedBy: input.actorId ?? null,
        createdAt: now,
      })
      .returning();
    if (!versionRow) throw new AppError('internal', 500);
    const [updated] = await txDb
      .update(studioPieces)
      .set({
        latestVersion: version,
        status: 'review',
        // A new version of a hidden piece must not bring the hidden text back to
        // readers: nothing is public until somebody publishes again.
        ...(current.status === 'hidden' ? { publishedVersion: null } : {}),
        hiddenByReports: false,
        trust: 'general_ai',
        riskLevel: combineRiskLevel(current.riskLevel, checks.safetyLevel ?? 'low'),
        returnReason: null,
        reviewedBy: null,
        reviewedAt: null,
        updatedAt: now,
      })
      .where(
        and(
          eq(studioPieces.id, pieceId),
          expectedVersion !== null
            ? eq(studioPieces.latestVersion, expectedVersion)
            : undefined,
        ),
      )
      .returning();
    if (!updated) throw new AppError('conflict', 409, { detail: 'piece_changed' });
    await audit(
      {
        actorId: input.actorId ?? null,
        action: 'studio.version_saved',
        target: `piece:${pieceId}`,
        data: { version, oldVersion: current.latestVersion, trust: 'general_ai' },
      },
      txDb,
    );
    return { piece: updated, version: versionRow };
  });
}

export async function editStudioPiece(
  pieceId: string,
  input: {
    content: { en: LessonContent; ar: LessonContent };
    note?: string | null;
    actorId?: string | null;
    expectedVersion?: number | null;
  },
  optionsInput?: StudioServiceOptions | Db | null,
): Promise<{ piece: StudioPiece; version: StudioVersionRow }> {
  return saveStudioVersion(pieceId, input, optionsInput);
}

export async function restoreStudioVersion(
  pieceId: string,
  versionNumber: number,
  actorId: string,
  optionsInput?: (StudioServiceOptions & { expectedVersion?: number }) | Db | null,
): Promise<{ piece: StudioPiece; version: StudioVersionRow }> {
  const options = normalizeStudioServiceOptions(optionsInput) as StudioServiceOptions & {
    expectedVersion?: number;
  };
  const db = options.db ?? (await getDb());
  const oldVersion = await getStudioVersion(pieceId, versionNumber, { db });
  if (!oldVersion) throw new AppError('not_found', 404);
  const stored = oldVersion.content as unknown as { en?: LessonContent; ar?: LessonContent };
  if (!stored.en || !stored.ar) {
    throw new AppError('bad_request', 400, { detail: 'version_content_missing' });
  }
  return saveStudioVersion(
    pieceId,
    {
      content: { en: stored.en, ar: stored.ar },
      note: `Restored version ${versionNumber}`,
      actorId,
      expectedVersion: options.expectedVersion,
    },
    { db },
  );
}
