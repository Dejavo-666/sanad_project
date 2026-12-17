import {
  createDocumentByIdDeleteRoute,
  createDocumentByIdGetRoute,
  createDocumentByIdPatchRoute,
} from '@/modules/documents/http';

export const GET = createDocumentByIdGetRoute();
export const PATCH = createDocumentByIdPatchRoute();
export const DELETE = createDocumentByIdDeleteRoute();
