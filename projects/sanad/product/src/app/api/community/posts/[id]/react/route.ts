import {
  createCommunityPostReactRoute,
  createCommunityPostUnreactRoute,
} from '@/modules/community/http';

export const POST = createCommunityPostReactRoute();
export const DELETE = createCommunityPostUnreactRoute();
