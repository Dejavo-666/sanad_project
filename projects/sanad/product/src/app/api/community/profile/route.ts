import {
  createCommunityProfileGetRoute,
  createCommunityProfilePatchRoute,
  createCommunityProfilePostRoute,
} from '@/modules/community/http';

export const GET = createCommunityProfileGetRoute();
export const POST = createCommunityProfilePostRoute();
export const PATCH = createCommunityProfilePatchRoute();
