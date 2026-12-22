import { NextResponse } from 'next/server';
import { AppError } from '@/lib/errors';
import { markStudioReportLookedAt } from '@/modules/studio/reports';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const POST = apiRoute(
  { auth: 'reviewer' },
  async ({ user, params }) => {
    const reportId = params.reportId ?? '';
    if (!reportId) throw new AppError('not_found', 404);
    const result = await markStudioReportLookedAt(reportId, user.id);
    if (params.id && result.targetId !== params.id) {
      throw new AppError('not_found', 404);
    }
    return NextResponse.json(result);
  },
);
