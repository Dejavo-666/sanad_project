import type { ProjectDetailView } from '@/modules/projects/types';
import type { GuideView } from '../../types';

export type FinishPanelProps = {
  project: ProjectDetailView;
  guide: GuideView;
  stepKey?: string;
};

// Slot for task 18-records-memory: finishing the project and saving the
// record. Returns null until that task fills it.
export async function FinishPanel({
  project,
  guide,
  stepKey,
}: FinishPanelProps): Promise<null> {
  void project;
  void guide;
  void stepKey;
  return null;
}
