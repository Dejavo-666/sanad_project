import 'server-only';
import { cache } from 'react';
import { assessRisk, getRisk } from '@/modules/safety/service';
import type { RiskAssessment } from '@/modules/safety/types';
import type { ProjectDetailView } from '../../types';

/**
 * The project's risk assessment for this request: the stored one, or a new
 * one made once. SafetySection and GuideSection both read the risk through
 * this helper, so the page never runs two assessments at the same time
 * (a second, concurrent assessment empties the safety checklist).
 * The page passes the same `project` object to both sections, so React's
 * per-request cache shares one call between them.
 */
export const ensureRiskAssessment = cache(
  async (project: ProjectDetailView): Promise<RiskAssessment> =>
    (await getRisk(project.id)) ?? (await assessRisk(project, null, null)),
);
