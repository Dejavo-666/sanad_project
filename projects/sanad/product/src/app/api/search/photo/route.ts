import 'server-only';
import { NextResponse } from 'next/server';
import { apiRoute } from '@/server/http';
import { startPhotoSearch } from '@/modules/search/photo';
import { photoSearchBodySchema } from '@/modules/search/types';

export const dynamic = 'force-dynamic';

export const POST = apiRoute(
  { auth: 'user', body: photoSearchBodySchema },
  async ({ user, body }) => {
    const result = await startPhotoSearch(user.id, body.uploadId);
    return NextResponse.json(result, { status: 202 });
  },
);
