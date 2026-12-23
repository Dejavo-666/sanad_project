import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createStudioPieces,
  listStudioPieces,
} from '@/modules/studio/service';
import { listAdminLessons } from '@/modules/studio/lessons';
import { listAdminFixes } from '@/modules/studio/fixes-admin';
import { studioBatchInputSchema, STUDIO_KINDS, STUDIO_STATUSES } from '@/modules/studio/types';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

const querySchema = z.object({
  tab: z.enum(['review', 'pieces', 'lessons', 'fixes']).optional(),
  kind: z.enum(STUDIO_KINDS).optional(),
  category: z.string().max(120).optional(),
  status: z.enum(STUDIO_STATUSES).optional(),
  reportedOnly: z.enum(['0', '1']).optional(),
  page: z.coerce.number().int().min(1).optional(),
});

export const GET = apiRoute(
  { auth: 'reviewer', query: querySchema },
  async ({ query }) => {
    if (query.tab === 'lessons') {
      return NextResponse.json(
        await listAdminLessons({
          page: query.page,
          categorySlug: query.category,
          reportedOnly: query.reportedOnly === '1',
        }),
      );
    }
    if (query.tab === 'fixes') {
      return NextResponse.json(
        await listAdminFixes({
          page: query.page,
          categorySlug: query.category,
          reportedOnly: query.reportedOnly === '1',
          status: query.status,
        }),
      );
    }
    const result = await listStudioPieces({
      kind: query.kind,
      categorySlug: query.category,
      status: query.tab === 'review' ? undefined : query.status,
      reportedOnly: query.reportedOnly === '1',
      includeOutdated: query.tab === 'review',
      page: query.page,
    });
    return NextResponse.json(result);
  },
);

export const POST = apiRoute(
  { auth: 'admin', body: studioBatchInputSchema },
  async ({ user, body }) => {
    const inputs = 'pieces' in body ? body.pieces : [body];
    const pieces = await createStudioPieces(inputs, user.id);
    return NextResponse.json({ pieces }, { status: 201 });
  },
);
