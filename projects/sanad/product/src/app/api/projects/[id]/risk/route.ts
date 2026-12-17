import {
  createProjectRiskGetRoute,
  createProjectRiskPatchRoute,
  createProjectRiskPostRoute,
} from '@/modules/safety/http';

export const GET = createProjectRiskGetRoute();
export const POST = createProjectRiskPostRoute();
export const PATCH = createProjectRiskPatchRoute();
export const PUT = createProjectRiskPatchRoute();
