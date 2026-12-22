import 'server-only';
import { ensurePlanJobListener } from './listener';

export function registerPlanJobs(): void {
  ensurePlanJobListener();
}

ensurePlanJobListener();
