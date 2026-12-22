import { NextResponse } from 'next/server';
import { listPendingDocumentSources } from '@/modules/admin/sources';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const GET = apiRoute({ auth: 'admin' }, async () => {
  const sources = await listPendingDocumentSources();
  return NextResponse.json({ sources });
});
