import {
  createConversationsGetRoute,
  createConversationsPostRoute,
} from '@/modules/expert/http';

export const GET = createConversationsGetRoute();
export const POST = createConversationsPostRoute();
