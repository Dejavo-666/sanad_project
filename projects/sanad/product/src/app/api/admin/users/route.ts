import { NextResponse } from 'next/server';
import { z } from 'zod';
import { listAdminUsers } from '@/modules/admin/users';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const querySchema = z.object({
  q: z.string().max(200).optional(),
  page: z.coerce.number().int().min(1).optional(),
});

export const GET = apiRoute(
  { auth: 'admin', query: querySchema },
  async ({ query }) => {
    const result = await listAdminUsers({ query: query.q ?? '', page: query.page ?? 1 });
    return NextResponse.json(result);
  },
);
