import 'server-only';
import { and, asc, eq, isNotNull, isNull } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import { documents, userProfiles } from '@/db/schema';
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';

export type PendingDocumentSource = {
  id: string;
  title: string;
  publisher: string | null;
  sourceUrl: string;
  models: string[];
  sourceType: string;
  createdAt: string;
};

async function verifyAdmin(db: Db, actorId: string): Promise<void> {
  const [actor] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, actorId))
    .limit(1);
  if (!actor || actor.role !== 'admin') {
    throw new AppError('forbidden', 403, { detail: 'admin_required' });
  }
}

export async function listPendingDocumentSources(
  options: { db?: Db } = {},
): Promise<PendingDocumentSource[]> {
  const db = options.db ?? (await getDb());
  const rows = await db
    .select({
      id: documents.id,
      title: documents.title,
      publisher: documents.publisher,
      sourceUrl: documents.sourceUrl,
      models: documents.models,
      sourceType: documents.sourceType,
      createdAt: documents.createdAt,
    })
    .from(documents)
    .where(
      and(
        isNotNull(documents.sourceUrl),
        isNull(documents.verifiedBy),
      ),
    )
    .orderBy(asc(documents.createdAt), asc(documents.id));
  return rows
    .filter((row): row is typeof row & { sourceUrl: string } => Boolean(row.sourceUrl))
    .map((row) => ({
      id: row.id,
      title: row.title,
      publisher: row.publisher,
      sourceUrl: row.sourceUrl,
      models: Array.isArray(row.models) ? row.models : [],
      sourceType: row.sourceType,
      createdAt: row.createdAt.toISOString(),
    }));
}

export async function confirmDocumentSource(
  actorId: string,
  documentId: string,
  options: { db?: Db; now?: Date } = {},
): Promise<{ id: string; verifiedBy: string }> {
  const db = options.db ?? (await getDb());
  const now = options.now ?? new Date();
  await verifyAdmin(db, actorId);
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const [updated] = await txDb
      .update(documents)
      .set({ verifiedBy: actorId, updatedAt: now })
      .where(
        and(
          eq(documents.id, documentId),
          isNotNull(documents.sourceUrl),
          isNull(documents.verifiedBy),
        ),
      )
      .returning({
        id: documents.id,
        title: documents.title,
        sourceUrl: documents.sourceUrl,
      });
    if (!updated) {
      const [exists] = await txDb
        .select({
          id: documents.id,
          sourceUrl: documents.sourceUrl,
          verifiedBy: documents.verifiedBy,
        })
        .from(documents)
        .where(eq(documents.id, documentId))
        .limit(1);
      if (!exists || !exists.sourceUrl) throw new AppError('not_found', 404);
      throw new AppError('conflict', 409, { detail: 'already_verified' });
    }
    await audit(
      {
        actorId,
        action: 'admin.document_source_confirmed',
        target: `document:${updated.id}`,
        data: { sourceUrl: updated.sourceUrl },
      },
      txDb,
    );
    return { id: updated.id, verifiedBy: actorId };
  });
}
