import {
  createProjectDocumentsDeleteRoute,
  createProjectDocumentsGetRoute,
  createProjectDocumentsPostRoute,
} from '@/modules/documents/http';

export const GET = createProjectDocumentsGetRoute();
export const POST = createProjectDocumentsPostRoute();
export const DELETE = createProjectDocumentsDeleteRoute();
