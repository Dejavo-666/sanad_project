import 'server-only';
import { and, asc, eq, inArray } from 'drizzle-orm';
import type { Db } from '@/db/client';
import { documentPages, documents } from '@/db/schema';

export type StudioDocumentContext = {
  id: string;
  title: string;
  publisher: string | null;
  text: string;
};

export async function loadStudioDocumentContext(
  db: Db,
  ownerId: string | null,
  documentIds: readonly string[],
): Promise<StudioDocumentContext[]> {
  if (!ownerId || documentIds.length === 0) return [];
  const allowedIds = Array.from(new Set(documentIds)).slice(0, 5);
  const rows = await db
    .select({
      id: documents.id,
      title: documents.title,
      publisher: documents.publisher,
    })
    .from(documents)
    .where(
      and(
        eq(documents.ownerId, ownerId),
        inArray(documents.id, allowedIds),
        eq(documents.status, 'ready'),
      ),
    );
  const result: StudioDocumentContext[] = [];
  for (const row of rows) {
    const pages = await db
      .select({ page: documentPages.page, text: documentPages.text })
      .from(documentPages)
      .where(eq(documentPages.documentId, row.id))
      .orderBy(asc(documentPages.page))
      .limit(120);
    const text = pages
      .map((page) => `[Page ${page.page}]\n${page.text}`)
      .join('\n\n')
      .slice(0, 14_000);
    result.push({ id: row.id, title: row.title, publisher: row.publisher, text });
  }
  return result;
}
