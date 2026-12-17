import type { ProjectDetailView } from '@/modules/projects/types';
import type { GuideView } from '../../types';

export type StepVisualsProps = {
  project: ProjectDetailView;
  guide: GuideView;
  stepKey?: string;
};

// Slot for task 16-visuals: annotated photos, diagrams, illustrations and
// manual pages for a step. Returns null until that task fills it.
export async function StepVisuals({
  project,
  guide,
  stepKey,
}: StepVisualsProps): Promise<null> {
  void project;
  void guide;
  void stepKey;
  return null;
}
