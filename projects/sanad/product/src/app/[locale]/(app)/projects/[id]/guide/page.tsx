import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  LinkButton,
  Notice,
  PageHeader,
  RiskBadge,
  Section,
  Tech,
  TrustBadge,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { listFacts } from '@/modules/claims/facts';
import {
  collectManualCheckValues,
  getGuideUntranslatedPaths,
  selectGuideFromState,
} from '@/modules/guides/display';
import {
  getChecklist,
  getGuideState,
  getProgress,
} from '@/modules/guides/service';
import { GuideRiskNotice } from '@/modules/guides/components/GuideRiskNotice';
import { GuideMaterialsPanel } from '@/modules/guides/components/GuideMaterialsPanel';
import {
  GuideField,
  GuideLocaleProvider,
  GuideText,
} from '@/modules/guides/components/GuideText';
import { GuideLanguageSwitch } from '@/modules/regions/components/GuideLanguageSwitch';
import { listPriceNotes } from '@/modules/regions/data';
import { logEvent } from '@/server/log';
import { GuideToolsPanel } from '@/modules/guides/components/GuideToolsPanel';
import { FinishPanel } from '@/modules/guides/components/slots/FinishPanel';
import { GuideNotice } from '@/modules/guides/components/slots/GuideNotice';
import { shouldShowFirstGuideShareNoticeForProject } from '@/modules/fixes/service';
import type { GuidePreparation } from '@/modules/guides/types';
import { ensureRiskAssessment } from '@/modules/projects/components/sections/risk';
import { getProject } from '@/modules/projects/service';
import { maxRiskLevel } from '@/modules/safety/types';
import { isAppError } from '@/lib/errors';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type GuidePageProps = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

const SECTION_IDS = [
  'overview',
  'tools',
  'materials',
  'preparation',
  'steps',
  'problems',
  'final-check',
  'sources',
] as const;

export default async function GuidePage({
  params,
  searchParams,
}: GuidePageProps) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const query = await searchParams;
  const t = await getTranslations('workspace');
  const tRegions = await getTranslations('regions');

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
          <CardContent className="mt-0 text-base text-muted">
            {t('errors.guideNotFound')}
          </CardContent>
        </Card>
      </div>
    );
  }

  const risk = await ensureRiskAssessment(project);
  const [progress, checklist, facts, showShareFixesNotice] = await Promise.all([
    getProgress(project.id, {
      userId: user.id,
      guideId: guide.id,
    }),
    getChecklist(project.id, { userId: user.id }),
    listFacts(project.id),
    shouldShowFirstGuideShareNoticeForProject(project.id).catch(() => false),
  ]);

  const content = guide.content;
  const readOnly = !selected.isActive;
  const guideQuery = readOnly
    ? `?guideId=${encodeURIComponent(guide.id)}`
    : '';
  const valuesToCheck = collectManualCheckValues(guide);
  const untranslatedPaths = getGuideUntranslatedPaths(guide);
  const twinGuide =
    state.guides.find(
      (item) =>
        item.id !== guide.id &&
        item.version === guide.version &&
        item.locale !== guide.locale &&
        item.status === 'ready',
    ) ?? null;
  const twinMaterialNames: Record<string, string> = {};
  if (twinGuide) {
    for (const material of twinGuide.content.materials) {
      twinMaterialNames[material.key] = material.name;
    }
  }
  let priceNotes: Awaited<ReturnType<typeof listPriceNotes>> = [];
  const profileCurrency =
    user.profile?.currency ?? (guide.locale === 'ar' ? 'JOD' : 'USD');
  if (user.profile?.country) {
    try {
      priceNotes = await listPriceNotes(user.id, {
        country: user.profile.country,
      });
    } catch (error) {
      logEvent('warn', 'guide.price_notes_failed', {
        projectId: project.id,
        reason: error instanceof Error ? error.name : 'unknown',
      });
      priceNotes = [];
    }
  }
  const continueStepKey =
    progress.continueStepKey ?? content.steps[0]?.key ?? null;
  const continueStepNumber =
    progress.continueStepIndex >= 0
      ? progress.continueStepIndex + 1
      : content.steps.length > 0
        ? 1
        : null;
  const started = progress.started;

  const preparationGroups: Array<{
    key: keyof GuidePreparation;
    label: string;
  }> = [
    { key: 'workspace', label: t('preparation.workspace') },
    { key: 'inspect', label: t('preparation.inspect') },
    { key: 'isolate', label: t('preparation.isolate') },
    { key: 'precautions', label: t('preparation.precautions') },
    { key: 'checkBefore', label: t('preparation.checkBefore') },
    { key: 'unsuitableIf', label: t('preparation.unsuitableIf') },
  ];

  return (
    <GuideLocaleProvider locale={guide.locale} units={user.profile?.units}>
    <div className="flex flex-col gap-6" data-testid="guide-page">
      <PageHeader
        eyebrow={t('guideLabel')}
        title={project.title}
        backHref={`/projects/${project.id}`}
        backLabel={t('backToProject')}
        action={
          <div className="flex flex-wrap items-center gap-2">
            {!readOnly ? (
              <GuideLanguageSwitch
                projectId={project.id}
                currentLocale={guide.locale}
              />
            ) : null}
            {!readOnly && continueStepKey ? (
              <LinkButton
                href={`/projects/${project.id}/guide/step/${encodeURIComponent(continueStepKey)}`}
                variant="action"
                size="lg"
                data-testid="guide-continue-button"
              >
                {started && continueStepNumber
                  ? t('continueAtStep', { step: continueStepNumber })
                  : t('startStep')}
              </LinkButton>
            ) : null}
            <LinkButton
              href={`/projects/${project.id}/guide/print${guideQuery}`}
              variant="secondary"
              data-testid="guide-print-view-link"
            >
              {t('printView')}
            </LinkButton>
          </div>
        }
      />

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">
            {t('versionLabel', { version: guide.version })}
          </Badge>
          <RiskBadge level={maxRiskLevel(guide.riskLevel, risk.level)} />
          <TrustBadge level={guide.trust} />
          {readOnly ? (
            <Badge tone="neutral">{t('oldVersion')}</Badge>
          ) : (
            <Badge tone="success">{t('activeVersion')}</Badge>
          )}
        </div>

        <GuideRiskNotice
          projectId={project.id}
          guideLevel={guide.riskLevel}
          currentLevel={risk.level}
        />

        {readOnly ? (
          <div data-testid="guide-read-only-notice">
            <Notice tone="info">{t('readOnlyNotice')}</Notice>
          </div>
        ) : null}

        {untranslatedPaths.length > 0 ? (
          <div data-testid="guide-untranslated-notice">
            <Notice
              tone="warning"
              title={tRegions('languageSwitch.untranslatedTitle')}
            >
              <p>
                {tRegions('languageSwitch.untranslatedCount', {
                  count: untranslatedPaths.length,
                })}
              </p>
            </Notice>
          </div>
        ) : null}

        <Card padding="md" data-testid="manual-check-values">
          <div className="flex flex-col gap-2">
            <p className="text-base font-semibold text-ink">
              {t('meta.valuesToCheck', { count: valuesToCheck.length })}
            </p>
            {valuesToCheck.length === 0 ? (
              <p className="text-sm text-muted">{t('meta.noValuesToCheck')}</p>
            ) : (
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-muted">
                  {t('meta.valuesLabel')}
                </p>
                <ul
                  data-testid="manual-check-values-list"
                  className="flex list-disc flex-col gap-1 ps-5 text-sm text-ink"
                >
                  {valuesToCheck.map((value) => (
                    <li key={value} className="break-words">
                      <Tech>{value}</Tech>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Card>

        {state.guides.length > 1 ? (
          <details open className="rounded-card border border-line bg-card p-4">
            <summary className="min-h-11 cursor-pointer text-sm font-semibold text-ink">
              {t('versionsTitle')}
            </summary>
            <ul className="mt-2 flex flex-wrap gap-2">
              {state.guides.map((version) => (
                <li key={version.id}>
                  <Link
                    href={
                      state.activeGuide?.id === version.id
                        ? `/projects/${project.id}/guide`
                        : `/projects/${project.id}/guide?guideId=${encodeURIComponent(version.id)}`
                    }
                    prefetch={false}
                    className="inline-flex min-h-11 items-center gap-2 rounded-control border border-line bg-page px-3 text-sm font-medium text-ink hover:border-primary hover:bg-primary-soft"
                  >
                    <span>
                      {t('versionLabel', { version: version.version })} ·{' '}
                      <span lang={version.locale}>
                        {tRegions(`languageSwitch.languageNames.${version.locale}`)}
                      </span>
                    </span>
                    {state.activeGuide?.id === version.id ? (
                      <Badge tone="success">{t('activeVersion')}</Badge>
                    ) : (
                      <Badge tone="neutral">{t('oldVersion')}</Badge>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside className="hidden lg:block lg:w-52 lg:shrink-0 lg:self-stretch">
          <nav
            aria-label={t('sectionMenu')}
            className="sticky top-6 rounded-card border border-line bg-card p-3"
          >
            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-muted">
              {t('sectionsToggle')}
            </p>
            <ul className="flex flex-col gap-1">
              {SECTION_IDS.map((sectionId) => (
                <li key={sectionId}>
                  <a
                    href={`#${sectionId}`}
                    className="flex min-h-10 items-center rounded-control px-2 text-sm font-medium text-ink hover:bg-primary-soft hover:text-primary"
                    data-testid={`section-menu-${sectionId}`}
                  >
                    {t(`sections.${sectionId === 'final-check' ? 'finalCheck' : sectionId}`)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0 flex-1 flex flex-col gap-8">
          <details className="rounded-card border border-line bg-card p-4 lg:hidden">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-ink">
              {t('sectionsToggle')}
            </summary>
            <nav aria-label={t('sectionMenu')} className="mt-2">
              <ul className="flex flex-col gap-1">
                {SECTION_IDS.map((sectionId) => (
                  <li key={sectionId}>
                    <a
                      href={`#${sectionId}`}
                      className="flex min-h-11 items-center rounded-control px-2 text-sm font-medium text-ink hover:bg-primary-soft hover:text-primary"
                      data-testid={`mobile-section-menu-${sectionId}`}
                    >
                      {t(`sections.${sectionId === 'final-check' ? 'finalCheck' : sectionId}`)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </details>

          <Section
            id="overview"
            title={t('sections.overview')}
            className="scroll-mt-24"
          >
            <GuideNotice
              project={project}
              guide={guide}
              showShareFixesNotice={showShareFixesNotice}
            />
            <Card padding="lg">
              <CardContent className="mt-0 flex flex-col gap-4 text-base text-ink">
                <div>
                  <h3 className="text-sm font-semibold text-muted">
                    {t('overview.goal')}
                  </h3>
                  <GuideText
                    text={content.overview.goal}
                    facts={facts}
                    locale={pageLocale}
                  />
                </div>
                {content.overview.finalResult ? (
                  <div>
                    <h3 className="text-sm font-semibold text-muted">
                      {t('overview.finalResult')}
                    </h3>
                    <GuideText
                      text={content.overview.finalResult}
                      facts={facts}
                      locale={pageLocale}
                    />
                  </div>
                ) : null}
                {content.overview.howItWorks ? (
                  <div>
                    <h3 className="text-sm font-semibold text-muted">
                      {t('overview.howItWorks')}
                    </h3>
                    <GuideText
                      text={content.overview.howItWorks}
                      facts={facts}
                      locale={pageLocale}
                    />
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <Badge tone="neutral">
                    {t('overview.difficulty', {
                      level: content.overview.difficulty,
                    })}
                  </Badge>
                  <Badge tone="neutral">
                    <Tech>
                      {t('overview.time', {
                        min: content.overview.timeMinutes[0],
                        max: content.overview.timeMinutes[1],
                      })}
                    </Tech>
                  </Badge>
                </div>
                {content.overview.experience ? (
                  <div>
                    <h3 className="text-sm font-semibold text-muted">
                      {t('overview.experience')}
                    </h3>
                    <GuideText
                      text={content.overview.experience}
                      facts={facts}
                      locale={pageLocale}
                    />
                  </div>
                ) : null}
                {content.overview.limitations.length > 0 ? (
                  <div>
                    <h3 className="text-sm font-semibold text-muted">
                      {t('overview.limitations')}
                    </h3>
                    <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
                      {content.overview.limitations.map((limitation, index) => (
                        <li key={`limitation-${index}`}>
                          <GuideText
                            text={limitation}
                            facts={facts}
                            locale={pageLocale}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </Section>

          <Section
            id="tools"
            title={t('sections.tools')}
            className="scroll-mt-24"
          >
            <GuideToolsPanel
              projectId={project.id}
              guideId={guide.id}
              tools={content.tools}
              initialChecklist={checklist}
              readOnly={readOnly}
              facts={facts}
              locale={pageLocale}
              guideLocale={guide.locale}
              units={user.profile?.units}
            />
          </Section>

          <Section
            id="materials"
            title={t('sections.materials')}
            className="scroll-mt-24"
          >
            <GuideMaterialsPanel
              projectId={project.id}
              guideId={guide.id}
              materials={content.materials}
              initialChecklist={checklist}
              readOnly={readOnly}
              facts={facts}
              locale={pageLocale}
              guideLocale={guide.locale}
              units={user.profile?.units}
              priceNotes={priceNotes}
              currentUserId={user.id}
              userCurrency={profileCurrency}
              userCountry={user.profile?.country ?? null}
              twinMaterialNames={twinMaterialNames}
            />
          </Section>

          <Section
            id="preparation"
            title={t('sections.preparation')}
            className="scroll-mt-24"
          >
            <div className="flex flex-col gap-4">
              {preparationGroups.map((group) => {
                const items = content.preparation[group.key];
                if (!items || items.length === 0) {
                  return null;
                }
                return (
                  <Card key={group.key} padding="md">
                    <CardHeader>
                      <h3 className="text-base font-semibold text-ink">
                        {group.label}
                      </h3>
                    </CardHeader>
                    <CardContent>
                      <ul className="flex list-disc flex-col gap-1.5 ps-5 text-base text-ink">
                        {items.map((item, index) => (
                          <li key={`${group.key}-${index}`}>
                            <GuideText
                              text={item}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </Section>

          <Section
            id="steps"
            title={t('sections.steps')}
            className="scroll-mt-24"
          >
            {content.steps.length === 0 ? (
              <Card padding="md">
                <p className="text-sm text-muted">{t('steps.empty')}</p>
              </Card>
            ) : (
              <ol className="flex flex-col gap-3" data-testid="guide-steps-list">
                {content.steps.map((step, index) => {
                  const stepProgress = progress.byStepKey[step.key];
                  const status = stepProgress?.status ?? 'todo';
                  const isPreview =
                    progress.currentStepIndex >= 0 &&
                    index > progress.currentStepIndex &&
                    status === 'todo';
                  return (
                    <li key={step.key}>
                      <Link
                        href={`/projects/${project.id}/guide/step/${encodeURIComponent(step.key)}${guideQuery}`}
                        prefetch={false}
                        data-testid={`step-link-${step.key}`}
                        data-step-status={status}
                        className="flex min-h-11 flex-col gap-2 rounded-card border border-line bg-card p-4 text-start transition-colors duration-150 hover:border-primary"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-primary">
                              {t('steps.stepProgress', {
                                current: index + 1,
                                total: content.steps.length,
                              })}
                            </p>
                            <h3 className="mt-0.5 text-lg font-semibold text-ink">
                              <GuideText
                                text={step.title}
                                facts={facts}
                                locale={pageLocale}
                                className="text-lg font-semibold text-ink"
                              />
                            </h3>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {isPreview ? (
                              <Badge tone="info">{t('steps.preview')}</Badge>
                            ) : null}
                            <Badge
                              tone={
                                status === 'done'
                                  ? 'success'
                                  : status === 'doing'
                                    ? 'primary'
                                    : 'neutral'
                              }
                            >
                              {t(`steps.status.${status}`)}
                            </Badge>
                          </div>
                        </div>
                        {step.goal ? (
                          <div className="text-sm text-muted">
                            <GuideText
                              text={step.goal}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </div>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            )}
          </Section>

          <Section
            id="problems"
            title={t('sections.problems')}
            className="scroll-mt-24"
          >
            <div className="flex flex-col gap-4">
              {content.troubleshooting.length === 0 ? (
                <Card padding="md">
                  <p className="text-sm text-muted">{t('problems.empty')}</p>
                </Card>
              ) : (
                <div className="flex flex-col gap-2">
                  {content.troubleshooting.map((problem, index) => (
                    <details
                      key={`trouble-${index}`}
                      className="rounded-card border border-line bg-card p-4"
                    >
                      <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-2 text-base font-semibold text-ink">
                        <GuideText
                          text={problem.problem}
                          facts={facts}
                          locale={pageLocale}
                          className="text-base font-semibold text-ink"
                        />
                        <Badge tone={problem.common ? 'warning' : 'neutral'}>
                          {problem.common
                            ? t('problems.common')
                            : t('problems.lessCommon')}
                        </Badge>
                      </summary>
                      <div className="mt-3 flex flex-col gap-3 text-sm text-ink">
                        {problem.signs ? (
                          <div>
                            <h3 className="font-semibold">
                              {t('problems.signs')}
                            </h3>
                            <GuideText
                              text={problem.signs}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </div>
                        ) : null}
                        {problem.causes.length > 0 ? (
                          <div>
                            <h3 className="font-semibold">
                              {t('problems.causes')}
                            </h3>
                            <ul className="list-disc space-y-1 ps-5">
                              {problem.causes.map((cause, causeIndex) => (
                                <li key={`cause-${causeIndex}`}>
                                  <GuideText
                                    text={cause}
                                    facts={facts}
                                    locale={pageLocale}
                                  />
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                        {problem.diagnose.length > 0 ? (
                          <div>
                            <h3 className="font-semibold">
                              {t('problems.diagnose')}
                            </h3>
                            <ul className="list-disc space-y-1 ps-5">
                              {problem.diagnose.map((item, itemIndex) => (
                                <li key={`diagnose-${itemIndex}`}>
                                  <GuideText
                                    text={item}
                                    facts={facts}
                                    locale={pageLocale}
                                  />
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                        {problem.fix.length > 0 ? (
                          <div>
                            <h3 className="font-semibold">
                              {t('problems.fix')}
                            </h3>
                            <ul className="list-disc space-y-1 ps-5">
                              {problem.fix.map((item, itemIndex) => (
                                <li key={`fix-${itemIndex}`}>
                                  <GuideText
                                    text={item}
                                    facts={facts}
                                    locale={pageLocale}
                                  />
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                        {problem.replaceWhen ? (
                          <div>
                            <h3 className="font-semibold">
                              {t('problems.replaceWhen')}
                            </h3>
                            <GuideText
                              text={problem.replaceWhen}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </div>
                        ) : null}
                        {problem.professionalWhen ? (
                          <div>
                            <h3 className="font-semibold">
                              {t('problems.professionalWhen')}
                            </h3>
                            <GuideText
                              text={problem.professionalWhen}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </div>
                        ) : null}
                      </div>
                    </details>
                  ))}
                </div>
              )}

              {content.emergency.stopSigns.length > 0 ||
              content.emergency.actions.length > 0 ? (
                <Card padding="md">
                  <CardHeader>
                    <h3 className="text-base font-semibold text-danger">
                      {t('problems.emergencyTitle')}
                    </h3>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3 text-sm text-ink">
                    {content.emergency.stopSigns.length > 0 ? (
                      <div>
                        <h3 className="font-semibold">
                          {t('problems.stopSigns')}
                        </h3>
                        <ul className="list-disc space-y-1 ps-5">
                          {content.emergency.stopSigns.map((item, index) => (
                            <li key={`stop-sign-${index}`}>
                              <GuideText
                                text={item}
                                facts={facts}
                                locale={pageLocale}
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {content.emergency.actions.length > 0 ? (
                      <div>
                        <h3 className="font-semibold">
                          {t('problems.emergencyActions')}
                        </h3>
                        <ul className="list-disc space-y-1 ps-5">
                          {content.emergency.actions.map((item, index) => (
                            <li key={`emergency-action-${index}`}>
                              <GuideText
                                text={item}
                                facts={facts}
                                locale={pageLocale}
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              ) : null}
            </div>
          </Section>

          <Section
            id="final-check"
            title={t('sections.finalCheck')}
            className="scroll-mt-24"
          >
            <div className="flex flex-col gap-4">
              <Card padding="md">
                <CardContent className="mt-0 flex flex-col gap-4 text-base text-ink">
                  {content.finalCheck.checklist.length > 0 ? (
                    <div>
                      <h3 className="text-sm font-semibold text-muted">
                        {t('finalCheck.checklist')}
                      </h3>
                      <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
                        {content.finalCheck.checklist.map((item) => (
                          <li key={item.key}>
                            <GuideText
                              text={item.text}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {content.finalCheck.tests.length > 0 ? (
                    <div>
                      <h3 className="text-sm font-semibold text-muted">
                        {t('finalCheck.tests')}
                      </h3>
                      <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
                        {content.finalCheck.tests.map((item, index) => (
                          <li key={`final-test-${index}`}>
                            <GuideText
                              text={item}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {content.finalCheck.expected.length > 0 ? (
                    <div>
                      <h3 className="text-sm font-semibold text-muted">
                        {t('finalCheck.expected')}
                      </h3>
                      <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
                        {content.finalCheck.expected.map((item, index) => (
                          <li key={`expected-${index}`}>
                            <GuideText
                              text={item}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {content.finalCheck.wrongSigns.length > 0 ? (
                    <div>
                      <h3 className="text-sm font-semibold text-muted">
                        {t('finalCheck.wrongSigns')}
                      </h3>
                      <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
                        {content.finalCheck.wrongSigns.map((item, index) => (
                          <li key={`wrong-${index}`}>
                            <GuideText
                              text={item}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {content.finalCheck.maintenance.length > 0 ? (
                    <div>
                      <h3 className="text-sm font-semibold text-muted">
                        {t('finalCheck.maintenance')}
                      </h3>
                      <ul className="mt-1 flex list-disc flex-col gap-1.5 ps-5">
                        {content.finalCheck.maintenance.map((item, index) => (
                          <li key={`maintenance-${index}`}>
                            <GuideText
                              text={item}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {content.finalCheck.professionalInspection ? (
                    <div>
                      <h3 className="text-sm font-semibold text-muted">
                        {t('finalCheck.professionalInspection')}
                      </h3>
                      <GuideText
                        text={content.finalCheck.professionalInspection}
                        facts={facts}
                        locale={pageLocale}
                      />
                    </div>
                  ) : null}
                </CardContent>
              </Card>
              <FinishPanel project={project} guide={guide} />
            </div>
          </Section>

          <Section
            id="sources"
            title={t('sections.sources')}
            className="scroll-mt-24"
          >
            {content.sources.length === 0 ? (
              <Card padding="md">
                <p className="text-sm text-muted">{t('sources.noSources')}</p>
              </Card>
            ) : (
              <ul className="flex flex-col gap-2">
                {content.sources.map((source, index) => (
                  <li
                    key={`source-${source.documentId}-${index}`}
                    className="flex flex-wrap items-center gap-2 rounded-card border border-line bg-card p-4 text-sm"
                  >
                    <GuideField
                      text={source.title}
                      facts={facts}
                      locale={pageLocale}
                      as="span"
                      className="font-medium text-ink"
                    />
                    {source.pages ? (
                      <span className="text-muted">
                        <Tech>
                          <GuideField
                            text={source.pages}
                            facts={facts}
                            locale={pageLocale}
                            as="span"
                          />
                        </Tech>
                      </span>
                    ) : null}
                    <TrustBadge level={source.trust} />
                    <a
                      href={`/api/documents/${encodeURIComponent(source.documentId)}/file`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center rounded-control px-2 text-sm font-medium text-primary hover:bg-primary-soft"
                    >
                      {t('sources.open')}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </div>
    </div>
    </GuideLocaleProvider>
  );
}
