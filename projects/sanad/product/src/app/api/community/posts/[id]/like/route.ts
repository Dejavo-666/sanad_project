import {
  createCommunityPostLikeRoute,
  createCommunityPostUnreactRoute,
} from '@/modules/community/http';

export const POST = createCommunityPostLikeRoute();
export const DELETE = createCommunityPostUnreactRoute();
