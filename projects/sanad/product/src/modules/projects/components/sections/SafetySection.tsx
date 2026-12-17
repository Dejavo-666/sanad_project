import { hasLocale } from 'next-intl';
import { getLocale } from 'next-intl/server';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { SafetyPanel } from '@/modules/safety/components/SafetyPanel';
import {
  assessRisk,
  getRisk,
  getSafetyChecklist,
} from '@/modules/safety/service';
import { getSessionUser } from '@/server/auth';
import type { ProjectDetailView } from '../../types';

export type SafetySectionProps = {
  project: ProjectDetailView;
};

export async function SafetySection({ project }: SafetySectionProps) {
  const user = await getSessionUser();
  if (!user) {
    return null;
  }

  const rawLocale = await getLocale();
  const locale: LocaleCode = hasLocale(routing.locales, rawLocale)
    ? (rawLocale as LocaleCode)
    : routing.defaultLocale;

  let assessment = await getRisk(project.id);
  if (!assessment) {
    assessment = await assessRisk(project, null, null);
  }
  const checklist = await getSafetyChecklist(project.id);

  return (
    <SafetyPanel
      projectId={project.id}
      locale={locale}
      assessment={assessment}
      checklist={checklist}
      country={user.profile.country ?? null}
    />
  );
}
