import {
  createReviewDecisionPostRoute,
  createReviewDetailGetRoute,
} from '@/modules/skills/http';

export const GET = createReviewDetailGetRoute();
export const POST = createReviewDecisionPostRoute();
export const PATCH = createReviewDecisionPostRoute();
export const PUT = createReviewDecisionPostRoute();
