import 'server-only';
import { z } from 'zod';
import { apiRoute } from '@/server/http';
import { search, suggestSearchForUser } from '@/modules/search/service';
import { SEARCH_DEFAULT_LIMIT, SEARCH_SHOW_ALL_LIMIT } from '@/modules/search/types';

export const dynamic = 'force-dynamic';

const searchQuerySchema = z.object({
  q: z.string().max(4000).optional(),
  mode: z.enum(['search', 'suggest']).optional(),
  locale: z.enum(['en', 'ar']).optional(),
  type: z.string().max(80).optional(),
  category: z.string().max(140).optional(),
  manufacturer: z.string().max(180).optional(),
  onlyMine: z.enum(['1', 'true', '0', 'false']).optional(),
  sort: z.enum(['best', 'newest']).optional(),
  limit: z.string().regex(/^\d+$/).optional(),
  wordsOnly: z.enum(['1', 'true', '0', 'false']).optional(),
});

export const GET = apiRoute(
  { auth: 'user', query: searchQuerySchema },
  async ({ user, query, req }) => {
    const text = query.q ?? '';
    const headerLocale = req.headers.get('x-locale')?.trim().toLowerCase();
    const locale =
      query.locale ??
      (headerLocale === 'ar' || headerLocale === 'en' ? headerLocale : undefined);
    if (query.mode === 'suggest') {
      const suggestions = await suggestSearchForUser(user, text, {
        ...(locale ? { locale } : {}),
      });
      return { suggestions };
    }
    const parsedLimit = query.limit ? Number.parseInt(query.limit, 10) : null;
    const limit =
      parsedLimit !== null && Number.isFinite(parsedLimit)
        ? Math.max(1, Math.min(SEARCH_SHOW_ALL_LIMIT, parsedLimit))
        : SEARCH_DEFAULT_LIMIT;
    const onlyMine = query.onlyMine === '1' || query.onlyMine === 'true';
    const wordsOnly = query.wordsOnly === '1' || query.wordsOnly === 'true';
    return search(
      user,
      text,
      {
        type: query.type,
        category: query.category,
        manufacturer: query.manufacturer,
        onlyMine,
        sort: query.sort,
      },
      { limit, disableMeaning: wordsOnly, ...(locale ? { locale } : {}) },
    );
  },
);
