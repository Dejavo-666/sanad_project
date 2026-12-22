import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkGroupInviteCode } from '@/modules/plans/invites';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const schema = z.object({ code: z.string().trim().min(1).max(40) }).strict();

export const POST = apiRoute(
  { auth: 'user', body: schema },
  async ({ user, body }) => {
    const preview = await checkGroupInviteCode(user.id, body.code);
    return NextResponse.json({ preview });
  },
);
