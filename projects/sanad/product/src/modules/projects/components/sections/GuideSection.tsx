import type { ProjectDetailView } from '../../types';

export type GuideSectionProps = {
  project: ProjectDetailView;
};

// Slot for task 15-workspace: the project's step-by-step guide screen.
// Returns null until that task fills it.
export async function GuideSection({
  project,
}: GuideSectionProps): Promise<null> {
  void project;
  return null;
}
