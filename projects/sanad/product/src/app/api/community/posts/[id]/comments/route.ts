import {
  createCommunityPostCommentsGetRoute,
  createCommunityPostCommentsPostRoute,
} from '@/modules/community/http';

export const GET = createCommunityPostCommentsGetRoute();
export const POST = createCommunityPostCommentsPostRoute();
