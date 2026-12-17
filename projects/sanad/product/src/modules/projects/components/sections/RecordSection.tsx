import type { ProjectDetailView } from '../../types';

export type RecordSectionProps = {
  project: ProjectDetailView;
};

// Slot for task 18-records-memory: finishing the project and the saved
// record. Returns null until that task fills it.
export async function RecordSection({
  project,
}: RecordSectionProps): Promise<null> {
  void project;
  return null;
}
