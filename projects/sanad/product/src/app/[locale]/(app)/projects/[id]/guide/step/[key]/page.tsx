import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Card, PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { listFacts } from '@/modules/claims/facts';
import {
  selectGuideFromState,
  stepHasUntranslatedParts,
} from '@/modules/guides/display';
import {
  getChecklist,
  getGuideState,
  getProgress,
} from '@/modules/guides/service';
import { StepWorkspace } from '@/modules/guides/components/StepWorkspace';
import { StepAssistant } from '@/modules/guides/components/slots/StepAssistant';
import { StepVisuals } from '@/modules/guides/components/slots/StepVisuals';
import { getProject } from '@/modules/projects/service';
import { ensureRiskAssessment } from '@/modules/projects/components/sections/risk';
import { isAppError } from '@/lib/errors';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type StepPageProps = {
  params: Promise<{ locale: string; id: string; key: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function GuideStepPage({
  params,
  searchParams,
}: StepPageProps) {
  const { locale, id, key } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const query = await searchParams;
  const t = await getTranslations('workspace');

  let stepKey = key;
  try {
    stepKey = decodeURIComponent(key);
  } catch {
    stepKey = key;
  }

  let project;
  let state;
  try {
    [project, state] = await Promise.all([
      getProject(user.id, id),
      getGuideState(user.id, id),
    ]);
  } catch (error) {
    if (isAppError(error) && error.code === 'not_found') {
      notFound();
    }
    throw error;
  }

  const selected = selectGuideFromState(state, {
    guideId: firstParam(query.guideId),
    version: firstParam(query.version),
  });
  if (selected.notFound) {
    notFound();
  }
  const guide = selected.guide;
  if (!guide) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <PageHeader
          eyebrow={t('guideLabel')}
          title={project.title}
          backHref={`/projects/${project.id}`}
          backLabel={t('backToProject')}
        />
        <Card padding="lg">
          <p className="text-base text-muted">{t('errors.guideNotFound')}</p>
        </Card>
      </div>
    );
  }

  const step = guide.content.steps.find((item) => item.key === stepKey);
  if (!step) {
    notFound();
  }

  // First the level, then the boxes: a new assessment writes the boxes again.
  const risk = await ensureRiskAssessment(project);
  const [progress, checklist, facts] = await Promise.all([
    getProgress(project.id, { userId: user.id, guideId: guide.id }),
    getChecklist(project.id, { userId: user.id }),
    listFacts(project.id),
  ]);

  const safetyItems = risk.requirements.map((requirement) => ({
    itemKey: requirement.itemKey,
    label:
      pageLocale === 'ar'
        ? requirement.text.ar || requirement.text.en
        : requirement.text.en || requirement.text.ar,
  }));

  const readOnly = !selected.isActive;
  const untranslatedStep = stepHasUntranslatedParts(guide, step.key);

  return (
    <StepWorkspace
      project={project}
      guide={guide}
      stepKey={step.key}
      locale={pageLocale}
      country={user.profile.country ?? null}
      units={user.profile?.units}
      facts={facts}
      initialProgress={progress}
      initialChecklist={checklist}
      safetyItems={safetyItems}
      currentRiskLevel={risk.level}
      readOnly={readOnly}
      untranslatedStep={untranslatedStep}
      visualsSlot={
        <StepVisuals
          project={project}
          guide={guide}
          stepKey={step.key}
          readOnly={readOnly}
        />
      }
      assistantSlot={
        <StepAssistant project={project} guide={guide} stepKey={step.key} />
      }
    />
  );
}
