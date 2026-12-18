import { submitRegionReport } from '@/modules/regions/service';
import { regionReportInputSchema } from '@/modules/regions/types';
import { apiRoute } from '@/server/http';

export const POST = apiRoute(
  { auth: 'user', body: regionReportInputSchema },
  async ({ user, body }) => {
    const report = await submitRegionReport(user.id, body);
    return { ok: true, report };
  },
);
