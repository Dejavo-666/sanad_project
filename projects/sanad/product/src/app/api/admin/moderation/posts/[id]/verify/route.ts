import {
  createAdminModerationVerifyDeleteRoute,
  createAdminModerationVerifyPostRoute,
} from '@/modules/moderation/http';

export const POST = createAdminModerationVerifyPostRoute();
export const DELETE = createAdminModerationVerifyDeleteRoute();
