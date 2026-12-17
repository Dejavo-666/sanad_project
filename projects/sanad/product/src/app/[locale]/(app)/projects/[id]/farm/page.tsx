import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader, Section } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { isAppError } from '@/lib/errors';
import { FarmCostSheet } from '@/modules/farm/components/FarmCostSheet';
import { FarmPlanPanel } from '@/modules/farm/components/FarmPlanPanel';
import { FarmPlanner } from '@/modules/farm/components/FarmPlanner';
import { getFarmDesign } from '@/modules/farm/service';
import { getGuideState } from '@/modules/guides/service';
import { getProject } from '@/modules/projects/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type FarmPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function FarmPage({ params }: FarmPageProps) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const t = await getTranslations('farm');

  let project;
  let design;
  try {
    [project, design] = await Promise.all([
      getProject(user.id, id),
      getFarmDesign(id, { userId: user.id }),
    ]);
  } catch (error) {
    if (isAppError(error) && error.code === 'not_found') {
      notFound();
    }
    throw error;
  }
  const guideState = await getGuideState(user.id, id).catch(() => ({
    guide: null,
    activeGuide: null,
    latest: null,
    guides: [],
  }));
  const activeGuide = guideState.activeGuide
    ? {
        id: guideState.activeGuide.id,
        version: guideState.activeGuide.version,
      }
    : null;

  return (
    <div className="flex flex-col gap-8" data-testid="farm-page">
      <PageHeader
        eyebrow={t('eyebrow')}
        title={project.title}
        backHref={`/projects/${project.id}`}
        backLabel={t('backToProject')}
      />

      <Section id="farm-planner" title={t('title')} description={t('intro')}>
        <FarmPlanner
          projectId={project.id}
          locale={pageLocale}
          initialDesign={design}
          activeGuide={activeGuide}
        />
      </Section>

      <FarmCostSheet locale={pageLocale} />

      <FarmPlanPanel projectId={project.id} locale={pageLocale} />
    </div>
  );
}
