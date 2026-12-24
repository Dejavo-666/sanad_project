import 'server-only';
import { NextResponse } from 'next/server';
import { apiRoute } from '@/server/http';
import { startPhotoSearch } from '@/modules/search/photo';
import { photoSearchBodySchema } from '@/modules/search/types';

export const dynamic = 'force-dynamic';

export const POST = apiRoute(
  { auth: 'user', body: photoSearchBodySchema },
  async ({ user, body, req }) => {
    const headerLocale = req.headers.get('x-locale')?.trim().toLowerCase();
    const locale =
      headerLocale === 'ar' || headerLocale === 'en' ? headerLocale : undefined;
    const result = await startPhotoSearch(user.id, body.uploadId, {
      ...(locale ? { locale } : {}),
    });
    return NextResponse.json(result, { status: 202 });
  },
);
