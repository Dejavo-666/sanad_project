import 'server-only';
import {
  createAssistantGetRoute,
  createAssistantPostRoute,
} from '@/modules/assistant/http';

export const dynamic = 'force-dynamic';

export const GET = createAssistantGetRoute();
export const POST = createAssistantPostRoute();
