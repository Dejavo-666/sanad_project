import 'server-only';
import { calculateDesign } from '@/modules/farm/service';
import { farmCalculateBodySchema } from '@/modules/farm/types';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export const POST = apiRoute(
  { auth: 'user', body: farmCalculateBodySchema },
  async ({ body }) => {
    const raw =
      isRecord(body) &&
      isRecord(body.inputs) &&
      !('land' in body) &&
      !('lengthM' in body) &&
      !('waterSource' in body) &&
      !('cropId' in body)
        ? body.inputs
        : body;
    return calculateDesign(raw);
  },
);
