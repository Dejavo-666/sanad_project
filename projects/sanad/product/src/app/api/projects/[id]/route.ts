import {
  createProjectByIdDeleteRoute,
  createProjectByIdGetRoute,
  createProjectByIdPatchRoute,
} from '@/modules/projects/http';

export const GET = createProjectByIdGetRoute();
export const PATCH = createProjectByIdPatchRoute();
export const DELETE = createProjectByIdDeleteRoute();
