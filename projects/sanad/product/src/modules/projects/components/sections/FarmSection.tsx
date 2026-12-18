import { hasLocale } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { LinkButton, Section } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { FarmPlanner } from '@/modules/farm/components/FarmPlanner';
import { getFarmDesign } from '@/modules/farm/service';
import { getGuideState } from '@/modules/guides/service';
import { getSessionUser } from '@/server/auth';
import type { ProjectDetailView } from '../../types';

export type FarmSectionProps = {
  project: ProjectDetailView;
};

export async function FarmSection({ project }: FarmSectionProps) {
  const user = await getSessionUser();
  if (!user) {
    return null;
  }
  const rawLocale = await getLocale();
  const locale: LocaleCode = hasLocale(routing.locales, rawLocale)
    ? (rawLocale as LocaleCode)
    : routing.defaultLocale;
  const t = await getTranslations('farm');

  const [design, guideState] = await Promise.all([
    getFarmDesign(project.id, { userId: user.id }).catch(() => null),
    getGuideState(user.id, project.id).catch(() => ({
      guide: null,
      activeGuide: null,
      latest: null,
      guides: [],
    })),
  ]);
  const activeGuide = guideState.activeGuide
    ? {
        id: guideState.activeGuide.id,
        version: guideState.activeGuide.version,
      }
    : null;

  return (
    <Section
      id="project-farm"
      title={t('title')}
      description={t('intro')}
      action={
        <LinkButton
          href={`/projects/${project.id}/farm`}
          variant="secondary"
          data-testid="farm-open-page"
        >
          {t('openFarmPage')}
        </LinkButton>
      }
    >
      <FarmPlanner
        projectId={project.id}
        locale={locale}
        initialDesign={design}
        activeGuide={activeGuide}
      />
    </Section>
  );
}
