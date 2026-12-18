import { NextResponse } from 'next/server';
import { requestGuideTranslation } from '@/modules/regions/service';
import { translateGuideBodySchema } from '@/modules/regions/types';
import { apiRoute } from '@/server/http';

export const POST = apiRoute(
  { auth: 'user', body: translateGuideBodySchema },
  async ({ user, body }) => {
    const result = await requestGuideTranslation(
      user.id,
      body.projectId,
      body.targetLocale,
    );
    if (result.status === 'queued') {
      return NextResponse.json({ jobId: result.jobId }, { status: 202 });
    }
    if (result.status === 'switched') {
      return NextResponse.json({ status: 'switched' });
    }
    return NextResponse.json({ status: 'active' });
  },
);
