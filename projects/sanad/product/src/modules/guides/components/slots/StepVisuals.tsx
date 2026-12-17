import type { ProjectDetailView } from '@/modules/projects/types';
import { aiStatus } from '@/server/ai';
import { getStepVisuals } from '@/modules/visuals/service';
import { VisualsPanel } from '@/modules/visuals/components/VisualsPanel';
import type { VisualView } from '@/modules/visuals/types';
import type { GuideView } from '../../types';

export type StepVisualsProps = {
  project: ProjectDetailView;
  guide: GuideView;
  stepKey?: string;
  readOnly?: boolean;
};

// Slot for task 16-visuals: annotated photos, diagrams, illustrations and
// manual pages for a step.
export async function StepVisuals({
  project,
  guide,
  stepKey,
  readOnly = false,
}: StepVisualsProps) {
  if (!stepKey) {
    return null;
  }
  let visuals: VisualView[] = [];
  try {
    visuals = await getStepVisuals(project.id, guide.id, stepKey);
  } catch {
    return null;
  }
  const status = aiStatus();
  return (
    <VisualsPanel
      projectId={project.id}
      guideId={guide.id}
      stepKey={stepKey}
      visuals={visuals}
      locale={guide.locale}
      readOnly={readOnly}
      aiAvailable={status.available}
      aiReason={status.reason ?? null}
      canAutoRequest={!readOnly && guide.status === 'ready'}
    />
  );
}
