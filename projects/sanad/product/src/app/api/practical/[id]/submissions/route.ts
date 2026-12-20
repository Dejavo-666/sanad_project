import {
  createPracticalSubmitPostRoute,
  createPracticalSubmissionsGetRoute,
} from '@/modules/skills/http';

export const GET = createPracticalSubmissionsGetRoute();
export const POST = createPracticalSubmitPostRoute();
