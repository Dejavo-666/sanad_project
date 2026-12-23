import { NextResponse } from 'next/server';
import { z } from 'zod';
import { listAdminLessons } from '@/modules/studio/lessons';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const querySchema = z.object({
  category: z.string().max(120).optional(),
  reportedOnly: z.enum(['0', '1']).optional(),
  outdatedOnly: z.enum(['0', '1']).optional(),
  page: z.coerce.number().int().min(1).optional(),
});

export const GET = apiRoute(
  { auth: 'reviewer', query: querySchema },
  async ({ query }) => {
    const result = await listAdminLessons({
      page: query.page,
      categorySlug: query.category,
      reportedOnly: query.reportedOnly === '1',
      outdatedOnly: query.outdatedOnly === '1',
    });
    return NextResponse.json(result);
  },
);
