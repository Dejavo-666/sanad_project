import { NextResponse } from 'next/server';
import { leaveGroup } from '@/modules/plans/groups';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const POST = apiRoute({ auth: 'user' }, async ({ user }) => {
  const result = await leaveGroup(user.id);
  return NextResponse.json(result);
});
