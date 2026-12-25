import 'server-only';
import type { ProjectDetailView } from '@/modules/projects/types';
import { listFacts } from '@/modules/claims/facts';
import { getProjectConversation } from '@/modules/assistant/service';
import {
  AssistantPanel,
  type AssistantSafetyItem,
} from '@/modules/assistant/components/AssistantPanel';
import { getChecklist } from '@/modules/guides/progress';
import { ensureRiskAssessment } from '@/modules/projects/components/sections/risk';
import { aiStatus } from '@/server/ai';
import { getSessionUser } from '@/server/auth';
import type { GuideView } from '../../types';

export type StepAssistantProps = {
  project: ProjectDetailView;
  guide: GuideView;
  stepKey?: string;
};

export async function StepAssistant({
  project,
  guide,
  stepKey,
}: StepAssistantProps) {
  if (!stepKey) {
    return null;
  }
  let user;
  try {
    user = await getSessionUser();
  } catch {
    return null;
  }
  if (!user) {
    return null;
  }

  // First the level, then the boxes: a new assessment writes the boxes again.
  const risk = await ensureRiskAssessment(project).catch(() => null);
  const [conversation, facts, checklist] = await Promise.all([
    getProjectConversation(user.id, project.id).catch(() => null),
    listFacts(project.id).catch(() => []),
    getChecklist(project.id, { userId: user.id }).catch(() => []),
  ]);
  if (!conversation) {
    return null;
  }

  const safetyItems: AssistantSafetyItem[] =
    risk?.level === 'high'
      ? (risk.requirements ?? []).map((requirement) => ({
          itemKey: requirement.itemKey,
          label:
            guide.locale === 'ar'
              ? requirement.text.ar || requirement.text.en
              : requirement.text.en || requirement.text.ar,
          checked: checklist.some(
            (item) =>
              item.kind === 'safety' &&
              item.itemKey === requirement.itemKey &&
              item.checked,
          ),
        }))
      : [];
  const status = aiStatus();

  return (
    <AssistantPanel
      projectId={project.id}
      locale={guide.locale}
      variant="step"
      stepKey={stepKey}
      guideId={guide.id}
      initialConversation={conversation}
      facts={facts}
      aiStatus={status}
      country={user.profile.country ?? null}
      safetyItems={safetyItems}
    />
  );
}
