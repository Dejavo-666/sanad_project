import {
  createDocumentsListGetRoute,
  createDocumentsPostRoute,
} from '@/modules/documents/http';

export const GET = createDocumentsListGetRoute();
export const POST = createDocumentsPostRoute();
