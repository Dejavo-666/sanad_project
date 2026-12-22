import { NextResponse } from 'next/server';
import { z } from 'zod';
import { estimateStudioBatchCost } from '@/modules/studio/cost';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const bodySchema = z.object({ count: z.coerce.number().int().min(1).max(10) }).strict();

export const POST = apiRoute(
  { auth: 'admin', body: bodySchema },
  async ({ body }) => {
    return NextResponse.json(await estimateStudioBatchCost({ count: body.count }));
  },
);
