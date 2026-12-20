import {
  createAchievementVisibilityPatchRoute,
  createAchievementsGetRoute,
} from '@/modules/skills/http';

export const GET = createAchievementsGetRoute();
export const PATCH = createAchievementVisibilityPatchRoute();
export const PUT = createAchievementVisibilityPatchRoute();
