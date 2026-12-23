import 'server-only';
import { and, desc, eq, inArray, isNotNull, ne } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { documents, studioPieces, studioVersions } from '@/db/schema';
import { lessonContentSchema, type LessonContentPublic } from '@/modules/academy/types';
import { notReplacementCondition } from './status';
import { studioBriefSchema } from './types';

export type StudioReaderPiece = {
  id: string;
  slug: string;
  kind: string;
  categorySlug: string;
  title: { en: string; ar: string };
  content: LessonContentPublic;
  trust: 'general_ai' | 'expert';
  publishedAt: string;
  outdatedAfter: string | null;
  sources: Array<{ title: string; publisher: string | null }>;
};

export type StudioFieldPiece = {
  id: string;
  slug: string;
  title: { en: string; ar: string };
  kind: string;
  publishedAt: string;
};

function briefTitle(
  brief: unknown,
  fallback: string,
): { en: string; ar: string } {
  const parsed = studioBriefSchema.safeParse(brief);
  if (parsed.success) return parsed.data.title;
  return { en: fallback, ar: fallback };
}

function briefDocumentIds(brief: unknown): string[] {
  const parsed = studioBriefSchema.safeParse(brief);
  return parsed.success ? parsed.data.documentIds : [];
}

export async function getPublishedPieceBySlug(
  slug: string,
  locale: 'en' | 'ar',
  options: { db?: Db } = {},
): Promise<StudioReaderPiece | null> {
  const db = options.db ?? (await getDb());
  const [piece] = await db
    .select()
    .from(studioPieces)
    .where(
      and(
        eq(studioPieces.slug, slug),
        isNotNull(studioPieces.publishedVersion),
        ne(studioPieces.status, 'hidden'),
        notReplacementCondition(),
      ),
    )
    .limit(1);
  if (!piece || piece.publishedVersion === null) return null;
  const [version] = await db
    .select()
    .from(studioVersions)
    .where(
      and(
        eq(studioVersions.pieceId, piece.id),
        eq(studioVersions.version, piece.publishedVersion),
      ),
    )
    .limit(1);
  if (!version) return null;
  const stored = version.content as { en?: unknown; ar?: unknown };
  const parsed = lessonContentSchema.safeParse(stored[locale]);
  if (!parsed.success) return null;
  const full = parsed.data;
  const content: LessonContentPublic = {
    ...full,
    quiz: full.quiz.map((question) => ({
      id: question.id,
      question: question.question,
      options: question.options,
    })),
  };
  const documentIds = briefDocumentIds(piece.brief);
  const sources =
    documentIds.length > 0
      ? await db
          .select({ title: documents.title, publisher: documents.publisher })
          .from(documents)
          .where(inArray(documents.id, documentIds))
      : [];
  return {
    id: piece.id,
    slug: piece.slug,
    kind: piece.kind,
    categorySlug: piece.categorySlug,
    title: briefTitle(piece.brief, piece.slug),
    content,
    trust: piece.trust,
    publishedAt: (piece.publishedAt ?? piece.createdAt).toISOString(),
    outdatedAfter: piece.outdatedAfter ? String(piece.outdatedAfter) : null,
    sources,
  };
}

export async function listPublishedPiecesForCategory(
  categorySlug: string,
  limit: number = 6,
  options: { db?: Db } = {},
): Promise<StudioFieldPiece[]> {
  const db = options.db ?? (await getDb());
  const rows = await db
    .select({
      id: studioPieces.id,
      slug: studioPieces.slug,
      kind: studioPieces.kind,
      brief: studioPieces.brief,
      publishedAt: studioPieces.publishedAt,
      createdAt: studioPieces.createdAt,
    })
    .from(studioPieces)
    .where(
      and(
        eq(studioPieces.categorySlug, categorySlug),
        isNotNull(studioPieces.publishedVersion),
        ne(studioPieces.status, 'hidden'),
        notReplacementCondition(),
      ),
    )
    .orderBy(desc(studioPieces.publishedAt), desc(studioPieces.createdAt))
    .limit(Math.max(1, Math.min(50, limit)));
  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    kind: row.kind,
    title: briefTitle(row.brief, row.slug),
    publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
  }));
}

/** A studio lesson is read in the academy, everything else in the library. */
export function publishedPieceHref(piece: { kind: string; slug: string }): string {
  return piece.kind === 'lesson'
    ? `/academy/lesson/${piece.slug}`
    : `/library/${piece.slug}`;
}
