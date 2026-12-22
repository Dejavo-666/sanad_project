import {
  createFollowsDeleteRoute,
  createFollowsPostRoute,
} from '@/modules/community/http';

export const POST = createFollowsPostRoute();
export const DELETE = createFollowsDeleteRoute();
