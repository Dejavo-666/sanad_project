import type { ProjectDetailView } from '@/modules/projects/types';
import type { GuideView } from '../../types';

export type StepAssistantProps = {
  project: ProjectDetailView;
  guide: GuideView;
  stepKey?: string;
};

// Slot for task 17-live-assistant: live help during a step. Returns null
// until that task fills it.
export async function StepAssistant({
  project,
  guide,
  stepKey,
}: StepAssistantProps): Promise<null> {
  void project;
  void guide;
  void stepKey;
  return null;
}
