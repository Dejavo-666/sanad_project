import {
  createCommunityCommentDeleteRoute,
  createCommunityCommentPatchRoute,
} from '@/modules/community/http';

export const DELETE = createCommunityCommentDeleteRoute();
export const PATCH = createCommunityCommentPatchRoute();
