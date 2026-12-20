import { getRegionPack, submitRegionReport } from '@/modules/regions/service';
import { regionReportInputSchema } from '@/modules/regions/types';
import { apiRoute } from '@/server/http';

export const GET = apiRoute(
  { auth: 'public' },
  async ({ params }) => {
    const pack = getRegionPack(params.country);
    return { ...pack, pack };
  },
);

export const POST = apiRoute(
  { auth: 'user', body: regionReportInputSchema },
  async ({ user, body, params }) => {
    const report = await submitRegionReport(user.id, {
      ...body,
      country: body.country ?? params.country,
    });
    return { ok: true, report };
  },
);
