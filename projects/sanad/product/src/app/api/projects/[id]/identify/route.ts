import {
  createProjectIdentifyGetRoute,
  createProjectIdentifyPostRoute,
} from '@/modules/identification/http';

export const GET = createProjectIdentifyGetRoute();
export const POST = createProjectIdentifyPostRoute();
