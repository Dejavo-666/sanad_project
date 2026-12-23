import { NextResponse } from 'next/server';
import { confirmDocumentSource } from '@/modules/admin/sources';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const POST = apiRoute(
  { auth: 'admin' },
  async ({ user, params }) => {
    const result = await confirmDocumentSource(user.id, params.id ?? '');
    return NextResponse.json(result);
  },
);
