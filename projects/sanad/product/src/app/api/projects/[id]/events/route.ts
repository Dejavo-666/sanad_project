import {
  createProjectEventsGetRoute,
  createProjectEventsPostRoute,
} from '@/modules/projects/http';

export const GET = createProjectEventsGetRoute();
export const POST = createProjectEventsPostRoute();
