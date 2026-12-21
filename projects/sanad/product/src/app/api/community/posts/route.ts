import {
  createCommunityPostsGetRoute,
  createCommunityPostsPostRoute,
} from '@/modules/community/http';

export const GET = createCommunityPostsGetRoute();
export const POST = createCommunityPostsPostRoute();
