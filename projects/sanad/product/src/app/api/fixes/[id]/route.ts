import { AppError } from '@/lib/errors';
import { getFix } from '@/modules/fixes/service';
import { apiRoute } from '@/server/http';

export const dynamic = 'force-dynamic';

export const GET = apiRoute(
  { auth: 'user' },
  async ({ params }) => {
    const id = params.id?.trim() ?? '';
    if (!id) {
      throw new AppError('not_found', 404);
    }
    const fix = await getFix(id);
    if (!fix) {
      throw new AppError('not_found', 404);
    }
    return { fix };
  },
);
