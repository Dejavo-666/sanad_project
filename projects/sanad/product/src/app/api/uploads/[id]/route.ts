import {
  createUploadByIdDeleteRoute,
  createUploadByIdGetRoute,
} from '@/modules/uploads/http';

export const GET = createUploadByIdGetRoute();
export const DELETE = createUploadByIdDeleteRoute();
