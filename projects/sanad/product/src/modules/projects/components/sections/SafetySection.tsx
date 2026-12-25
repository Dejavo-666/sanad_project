import { hasLocale } from 'next-intl';
import { getLocale } from 'next-intl/server';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { SafetyPanel } from '@/modules/safety/components/SafetyPanel';
import { SafetyCheckAgain } from '@/modules/safety/components/SafetyCheckAgain';
import { getSafetyChecklist } from '@/modules/safety/service';
import { isAppError } from '@/lib/errors';
import { getSessionUser } from '@/server/auth';
import type { ProjectDetailView } from '../../types';
import { ensureRiskAssessment } from './risk';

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

  let assessment;
  try {
    assessment = await ensureRiskAssessment(project);
  } catch (error) {
    // The job changed every time it was checked: nothing is shown as its level.
    if (isAppError(error) && error.code === 'conflict') {
      return <SafetyCheckAgain />;
    }
    throw error;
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
