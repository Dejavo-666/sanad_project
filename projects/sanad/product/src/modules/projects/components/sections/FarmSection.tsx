import type { ProjectDetailView } from '../../types';

export type FarmSectionProps = {
  project: ProjectDetailView;
};

// Slot for task 19-irrigation: farm planning, calculations and layout
// drawing. Rendered only for agriculture projects; returns null until that
// task fills it.
export async function FarmSection({
  project,
}: FarmSectionProps): Promise<null> {
  void project;
  return null;
}
