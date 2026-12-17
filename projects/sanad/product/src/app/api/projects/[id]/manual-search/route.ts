import {
  createManualSearchGetRoute,
  createManualSearchPostRoute,
} from '@/modules/manual-search/http';

export const GET = createManualSearchGetRoute();
export const POST = createManualSearchPostRoute();
