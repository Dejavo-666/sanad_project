import 'server-only';
import { cache } from 'react';
import { ensureCurrentRisk } from '@/modules/safety/service';
import type { RiskAssessment } from '@/modules/safety/types';
import type { ProjectDetailView } from '../../types';

/**
 * The project's risk assessment for this request: the stored one, or a new one
 * when there is none or the job has changed since (description, confirmed
 * product, irrigation plan). Every section reads the risk through this helper
 * and reads the ticked boxes after it, because a new assessment writes them
 * again. The page passes the same `project` object to its sections, so React's
 * per-request cache shares one call between them; requests at the same time
 * share one assessment in `ensureCurrentRisk`.
 */
export const ensureRiskAssessment = cache(
  (project: ProjectDetailView): Promise<RiskAssessment> =>
    ensureCurrentRisk(project.id),
);
