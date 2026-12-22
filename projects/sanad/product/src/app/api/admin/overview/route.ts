import { NextResponse } from 'next/server';
import { getAdminOverview } from '@/modules/admin/overview';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const GET = apiRoute({ auth: 'admin' }, async () => {
  return NextResponse.json(await getAdminOverview());
});
