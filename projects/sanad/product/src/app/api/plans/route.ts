import { NextResponse } from 'next/server';
import { getPlansPagePayload } from '@/modules/plans/page-data';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const GET = apiRoute({ auth: 'user' }, async ({ user }) => {
  return NextResponse.json(await getPlansPagePayload(user.id));
});
