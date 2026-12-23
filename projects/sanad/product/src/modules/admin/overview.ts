import 'server-only';
import { count, eq } from 'drizzle-orm';
import { getDb, type Db } from '@/db/client';
import {
  moderationCases,
  practicalSubmissions,
} from '@/db/schema';
import { listPendingRegional } from '@/modules/regions/data';
import { listAdminLessons } from '@/modules/studio/lessons';
import { listStudioPieces } from '@/modules/studio/list-pieces';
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
    [waitingPieces, waitingLessons],
    reviewsRow,
    regional,
    domains,
    sources,
  ] = await Promise.all([
    db
      .select({ value: count() })
      .from(moderationCases)
      .where(eq(moderationCases.status, 'waiting')),
    // The same two lists that the page behind the card shows.
    Promise.all([
      listStudioPieces({ includeOutdated: true, pageSize: 1 }, { db }),
      listAdminLessons({ waitingOnly: true, pageSize: 1 }, { db }),
    ]),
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
    contentWaiting: waitingPieces.total + waitingLessons.total,
    reviewsWaiting: Number(reviewsRow[0]?.value ?? 0),
    regionalWaiting: regional.suppliers.length + regional.priceNotes.length,
    domainsCount: domains.length,
    sourcesWaiting: sources.length,
  };
}
