import {
  createCommunityBlocksDeleteRoute,
  createCommunityBlocksPostRoute,
} from '@/modules/community/http';

export const POST = createCommunityBlocksPostRoute();
export const DELETE = createCommunityBlocksDeleteRoute();
