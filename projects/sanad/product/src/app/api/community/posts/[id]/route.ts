import {
  createCommunityPostDeleteRoute,
  createCommunityPostGetRoute,
} from '@/modules/community/http';

export const GET = createCommunityPostGetRoute();
export const DELETE = createCommunityPostDeleteRoute();
