import { NextResponse } from 'next/server';
import { z } from 'zod';
import { listAdminFixes } from '@/modules/studio/fixes-admin';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const querySchema = z.object({
  category: z.string().max(120).optional(),
  reportedOnly: z.enum(['0', '1']).optional(),
  status: z.enum(['active', 'hidden', 'review']).optional(),
  page: z.coerce.number().int().min(1).optional(),
});

export const GET = apiRoute(
  { auth: 'reviewer', query: querySchema },
  async ({ query }) => {
    return NextResponse.json(
      await listAdminFixes({
        page: query.page,
        categorySlug: query.category,
        reportedOnly: query.reportedOnly === '1',
        status: query.status,
      }),
    );
  },
);
