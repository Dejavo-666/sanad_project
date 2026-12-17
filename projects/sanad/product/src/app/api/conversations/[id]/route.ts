import {
  createConversationByIdDeleteRoute,
  createConversationByIdGetRoute,
  createConversationByIdPatchRoute,
} from '@/modules/expert/http';

export const GET = createConversationByIdGetRoute();
export const PATCH = createConversationByIdPatchRoute();
export const DELETE = createConversationByIdDeleteRoute();
