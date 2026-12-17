import 'server-only';
import { getDb } from '@/db/client';
import { AppError } from '@/lib/errors';
import {
  getFarmDesign,
  saveFarmDesign,
} from '@/modules/farm/service';
import {
  farmDesignPutBodySchema,
} from '@/modules/farm/types';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

function requireProjectId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export const GET = apiRoute(
  { auth: 'user' },
  async ({ user, params }) => {
    const db = await getDb();
    const design = await getFarmDesign(requireProjectId(params), {
      db,
      userId: user.id,
    });
    return { design };
  },
);

export const PUT = apiRoute(
  { auth: 'user', body: farmDesignPutBodySchema },
  async ({ user, params, body }) => {
    const db = await getDb();
    const projectId = requireProjectId(params);
    const rawInputs =
      isRecord(body) && isRecord(body.inputs) ? body.inputs : body;
    const design = await saveFarmDesign(
      user.id,
      projectId,
      rawInputs as Record<string, unknown>,
      { db },
    );
    return { design };
  },
);
