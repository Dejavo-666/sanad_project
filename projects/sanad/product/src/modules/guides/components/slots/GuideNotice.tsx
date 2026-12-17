import type { ProjectDetailView } from '@/modules/projects/types';
import type { GuideView } from '../../types';

export type GuideNoticeProps = {
  project: ProjectDetailView;
  guide: GuideView;
  stepKey?: string;
};

// Slot for task 29-fix-library: notice at the top of the guide overview,
// below the title. Returns null until that task fills it.
export async function GuideNotice({
  project,
  guide,
  stepKey,
}: GuideNoticeProps): Promise<null> {
  void project;
  void guide;
  void stepKey;
  return null;
}
