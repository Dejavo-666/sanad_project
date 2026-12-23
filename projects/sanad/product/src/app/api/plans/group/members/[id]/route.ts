import { NextResponse } from 'next/server';
import { removeGroupMember } from '@/modules/plans/groups';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const DELETE = apiRoute(
  { auth: 'user' },
  async ({ user, params }) => {
    const result = await removeGroupMember(user.id, params.id ?? '');
    return NextResponse.json(result);
  },
);
