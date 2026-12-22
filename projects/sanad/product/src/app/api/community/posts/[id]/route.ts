import {
  createCommunityPostDeleteRoute,
  createCommunityPostGetRoute,
  createCommunityPostPatchRoute,
} from '@/modules/community/http';

export const GET = createCommunityPostGetRoute();
export const DELETE = createCommunityPostDeleteRoute();
export const PATCH = createCommunityPostPatchRoute();
