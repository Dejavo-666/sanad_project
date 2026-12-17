import {
  createChecklistGetRoute,
  createChecklistPutRoute,
} from '@/modules/guides/http';

export const GET = createChecklistGetRoute();
export const PUT = createChecklistPutRoute();
