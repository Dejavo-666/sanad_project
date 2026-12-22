import { NextResponse } from 'next/server';
import { removeManufacturerDomain } from '@/modules/admin/domains';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const DELETE = apiRoute(
  { auth: 'admin' },
  async ({ user, params }) => {
    const removed = await removeManufacturerDomain(user.id, params.domain ?? '');
    return NextResponse.json(removed);
  },
);
