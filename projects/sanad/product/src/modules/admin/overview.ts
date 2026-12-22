import 'server-only';
import { count, eq, inArray } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  moderationCases,
  practicalSubmissions,
  studioPieces,
} from '@/db/schema';
import { listPendingRegional } from '@/modules/regions/data';
import { listPendingDocumentSources } from './sources';
import { listManufacturerDomains } from './domains';

export type AdminOverview = {
  moderationWaiting: number;
  contentWaiting: number;
  reviewsWaiting: number;
  regionalWaiting: number;
  domainsCount: number;
  sourcesWaiting: number;
};

export async function getAdminOverview(
  options: { db?: Db } = {},
): Promise<AdminOverview> {
  const db = options.db ?? (await getDb());
  const [
    moderationRow,
    contentRow,
    reviewsRow,
    regional,
    domains,
    sources,
  ] = await Promise.all([
    db
      .select({ value: count() })
      .from(moderationCases)
      .where(eq(moderationCases.status, 'waiting')),
    db
      .select({ value: count() })
      .from(studioPieces)
      .where(inArray(studioPieces.status, ['review', 'returned'])),
    db
      .select({ value: count() })
      .from(practicalSubmissions)
      .where(eq(practicalSubmissions.status, 'submitted')),
    listPendingRegional({ db }),
    listManufacturerDomains({ db }),
    listPendingDocumentSources({ db }),
  ]);
  return {
    moderationWaiting: Number(moderationRow[0]?.value ?? 0),
    contentWaiting: Number(contentRow[0]?.value ?? 0),
    reviewsWaiting: Number(reviewsRow[0]?.value ?? 0),
    regionalWaiting: regional.suppliers.length + regional.priceNotes.length,
    domainsCount: domains.length,
    sourcesWaiting: sources.length,
  };
}
