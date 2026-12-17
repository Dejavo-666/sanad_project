import {
  createRecordDeleteRoute,
  createRecordGetRoute,
  createRecordPatchRoute,
} from '@/modules/records/http';

export const GET = createRecordGetRoute();
export const PATCH = createRecordPatchRoute();
export const DELETE = createRecordDeleteRoute();
