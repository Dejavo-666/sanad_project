import { NextResponse } from 'next/server';
import { z } from 'zod';
import { joinGroupWithCode } from '@/modules/plans/invites';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const schema = z
  .object({
    code: z.string().trim().min(1).max(40),
    agreed: z.boolean(),
  })
  .strict();

export const POST = apiRoute(
  { auth: 'user', body: schema },
  async ({ user, body }) => {
    const result = await joinGroupWithCode(user.id, body.code, {
      agreed: body.agreed,
    });
    return NextResponse.json(result, { status: 201 });
  },
);
