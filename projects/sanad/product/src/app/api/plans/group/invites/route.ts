import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createGroupInvite, listOpenGroupInvites } from '@/modules/plans/service';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const inviteSchema = z.object({ email: z.string().trim().min(3).max(254) }).strict();

export const GET = apiRoute({ auth: 'user' }, async ({ user }) => {
  const invites = await listOpenGroupInvites(user.id);
  return NextResponse.json({ invites });
});

export const POST = apiRoute(
  { auth: 'user', body: inviteSchema },
  async ({ user, body }) => {
    const invite = await createGroupInvite(user.id, body.email);
    return NextResponse.json({ invite }, { status: 201 });
  },
);
