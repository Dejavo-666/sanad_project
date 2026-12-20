import {
  listPendingRegional,
  reviewRegionalItem,
} from '@/modules/regions/service';
import { adminRegionalPatchSchema } from '@/modules/regions/types';
import { apiRoute } from '@/server/http';

export const GET = apiRoute({ auth: 'admin' }, async () => {
  const pending = await listPendingRegional();
  return {
    suppliers: pending.suppliers,
    priceNotes: pending.priceNotes,
    prices: pending.priceNotes,
  };
});

export const PATCH = apiRoute(
  { auth: 'admin', body: adminRegionalPatchSchema },
  async ({ user, body }) => {
    const result = await reviewRegionalItem(user.id, body);
    return { ok: true, ...result };
  },
);
