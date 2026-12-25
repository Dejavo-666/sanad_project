import 'server-only';
import { hasLocale } from 'next-intl';
import { getLocale } from 'next-intl/server';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { listFacts } from '@/modules/claims/facts';
import { getProjectConversation } from '@/modules/assistant/service';
import {
  AssistantPanel,
  type AssistantSafetyItem,
} from '@/modules/assistant/components/AssistantPanel';
import { getChecklist } from '@/modules/guides/progress';
import { getActiveGuide } from '@/modules/guides/service';
import { aiStatus } from '@/server/ai';
import { getSessionUser } from '@/server/auth';
import type { ProjectDetailView } from '../../types';
import { ensureRiskAssessment } from './risk';

export type AssistantSectionProps = {
  project: ProjectDetailView;
};

export async function AssistantSection({ project }: AssistantSectionProps) {
  let user;
  try {
    user = await getSessionUser();
  } catch {
    return null;
  }
  if (!user) {
    return null;
  }

  let rawLocale: string = routing.defaultLocale;
  try {
    rawLocale = await getLocale();
  } catch {
    rawLocale = routing.defaultLocale;
  }
  const locale: LocaleCode = hasLocale(routing.locales, rawLocale)
    ? (rawLocale as LocaleCode)
    : routing.defaultLocale;

  // First the level, then the boxes: a new assessment writes the boxes again.
  const risk = await ensureRiskAssessment(project).catch(() => null);
  const [conversation, facts, checklist, activeGuide] =
    await Promise.all([
      getProjectConversation(user.id, project.id).catch(() => null),
      listFacts(project.id).catch(() => []),
      getChecklist(project.id, { userId: user.id }).catch(() => []),
      getActiveGuide(user.id, project.id).catch(() => null),
    ]);
  if (!conversation) {
    return null;
  }

  const safetyItems: AssistantSafetyItem[] =
    risk?.level === 'high'
      ? (risk.requirements ?? []).map((requirement) => ({
          itemKey: requirement.itemKey,
          label:
            locale === 'ar'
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
      locale={locale}
      variant="project"
      guideId={activeGuide?.id ?? null}
      initialConversation={conversation}
      facts={facts}
      aiStatus={status}
      country={user.profile.country ?? null}
      safetyItems={safetyItems}
    />
  );
}
