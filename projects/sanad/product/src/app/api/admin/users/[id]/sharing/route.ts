import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  pauseSharingByAdmin,
  resumeSharingByAdmin,
} from '@/modules/admin/users';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const bodySchema = z
  .union([
    z
      .object({
        action: z.literal('pause'),
        days: z.union([z.literal(1), z.literal(7), z.literal(30)]),
        reason: z.string().trim().min(3).max(500),
      })
      .strict(),
    z.object({ action: z.literal('resume') }).strict(),
  ]);

export const POST = apiRoute(
  { auth: 'admin', body: bodySchema },
  async ({ user, body, params }) => {
    const targetId = params.id ?? '';
    if (body.action === 'pause') {
      const result = await pauseSharingByAdmin(user.id, targetId, body.days, body.reason);
      return NextResponse.json(result);
    }
    const result = await resumeSharingByAdmin(user.id, targetId);
    return NextResponse.json(result);
  },
);
