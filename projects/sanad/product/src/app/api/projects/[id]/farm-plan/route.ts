import 'server-only';
import { getDb } from '@/db/client';
import { AppError } from '@/lib/errors';
import { generateFarmPlan } from '@/modules/farm/service';
import { farmPlanRequestSchema } from '@/modules/farm/types';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

function requireProjectId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

export const POST = apiRoute(
  { auth: 'user', body: farmPlanRequestSchema },
  async ({ user, params, body }) => {
    const db = await getDb();
    return generateFarmPlan(user.id, requireProjectId(params), body, { db });
  },
);
