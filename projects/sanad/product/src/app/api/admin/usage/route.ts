import { NextResponse } from 'next/server';
import { getAiUsageReport } from '@/modules/admin/usage';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const GET = apiRoute({ auth: 'admin' }, async () => {
  return NextResponse.json(await getAiUsageReport());
});
