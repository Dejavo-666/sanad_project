import {
  createProjectsListGetRoute,
  createProjectsPostRoute,
} from '@/modules/projects/http';

export const GET = createProjectsListGetRoute();
export const POST = createProjectsPostRoute();
