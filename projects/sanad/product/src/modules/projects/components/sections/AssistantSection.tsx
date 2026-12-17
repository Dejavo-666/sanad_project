import type { ProjectDetailView } from '../../types';

export type AssistantSectionProps = {
  project: ProjectDetailView;
};

// Slot for task 17-live-assistant: live help during a step. Returns null
// until that task fills it.
export async function AssistantSection({
  project,
}: AssistantSectionProps): Promise<null> {
  void project;
  return null;
}
