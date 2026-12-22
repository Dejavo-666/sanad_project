import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AppError } from '@/lib/errors';
import { reportFix } from '@/modules/fixes/service';
import { afterReport } from '@/modules/moderation/service';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const reportBodySchema = z
  .object({
    reason: z.string().trim().max(200).optional(),
    details: z.string().trim().max(2000).nullable().optional(),
    note: z.string().trim().max(2000).nullable().optional(),
  })
  .strict()
  .optional();

export const POST = apiRoute(
  { auth: 'user', body: reportBodySchema },
  async ({ user, params, body }) => {
    const id = params.id?.trim() ?? '';
    if (!id) {
      throw new AppError('not_found', 404);
    }
    const report = await reportFix(user.id, id, body ?? {});
    await afterReport('fix', report.targetId, user.id);
    return NextResponse.json({ report }, { status: 201 });
  },
);
