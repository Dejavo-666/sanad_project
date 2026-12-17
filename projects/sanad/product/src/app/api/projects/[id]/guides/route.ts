import 'server-only';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/db/client';
import { AppError } from '@/lib/errors';
import { getGuideState, requestGuide } from '@/modules/guides/service';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const guideRequestSchema = z
  .object({
    fresh: z.boolean().optional(),
  })
  .strict()
  .optional();

function requireProjectId(params: Record<string, string>): string {
  const id = params.id?.trim();
  if (!id) {
    throw new AppError('not_found', 404);
  }
  return id;
}

export const GET = apiRoute(
  { auth: 'user' },
  async ({ user, params }) => {
    const db = await getDb();
    return getGuideState(user.id, requireProjectId(params), { db });
  },
);

export const POST = apiRoute(
  { auth: 'user', body: guideRequestSchema },
  async ({ user, params, body }) => {
    const db = await getDb();
    const result = await requestGuide(
      user.id,
      requireProjectId(params),
      { fresh: body?.fresh === true },
      { db },
    );
    return NextResponse.json(result, { status: 202 });
  },
);
