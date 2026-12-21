import {
  createBookmarksDeleteRoute,
  createBookmarksGetRoute,
  createBookmarksPostRoute,
} from '@/modules/community/http';

export const GET = createBookmarksGetRoute();
export const POST = createBookmarksPostRoute();
export const DELETE = createBookmarksDeleteRoute();
