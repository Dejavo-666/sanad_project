import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
  Badge,
  Card,
  CardContent,
  LinkButton,
  PageHeader,
  RiskBadge,
  Section,
  Tech,
  TrustBadge,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { listFacts } from '@/modules/claims/facts';
import {
  collectManualCheckValues,
  selectGuideFromState,
} from '@/modules/guides/display';
import { getGuideState } from '@/modules/guides/service';
import {
  GuideField,
  GuideLocaleProvider,
  GuideText,
} from '@/modules/guides/components/GuideText';
import { GuideRiskNotice } from '@/modules/guides/components/GuideRiskNotice';
import { PrintButton } from '@/modules/guides/components/PrintButton';
import type { GuidePreparation } from '@/modules/guides/types';
import { ensureRiskAssessment } from '@/modules/projects/components/sections/risk';
import { getProject } from '@/modules/projects/service';
import { maxRiskLevel } from '@/modules/safety/types';
import { isAppError } from '@/lib/errors';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type GuidePrintPageProps = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function GuidePrintPage({
  params,
  searchParams,
}: GuidePrintPageProps) {
  const { locale, id } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;
  const user = await requirePageUser({ locale: pageLocale });
  const query = await searchParams;
  const t = await getTranslations('workspace');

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
          eyebrow={t('print.title')}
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

  const risk = await ensureRiskAssessment(project);
  const facts = await listFacts(project.id);
  const content = guide.content;
  const guideQuery = selected.isActive
    ? ''
    : `?guideId=${encodeURIComponent(guide.id)}`;
  const valuesToCheck = collectManualCheckValues(guide);

  const prepGroups: Array<{ key: keyof GuidePreparation; label: string }> = [
    { key: 'workspace', label: t('preparation.workspace') },
    { key: 'inspect', label: t('preparation.inspect') },
    { key: 'isolate', label: t('preparation.isolate') },
    { key: 'precautions', label: t('preparation.precautions') },
    { key: 'checkBefore', label: t('preparation.checkBefore') },
    { key: 'unsuitableIf', label: t('preparation.unsuitableIf') },
  ];

  return (
    <GuideLocaleProvider locale={guide.locale} units={user.profile?.units}>
    <div
      className="mx-auto flex w-full max-w-4xl flex-col gap-6"
      data-testid="print-view"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <LinkButton
          href={`/projects/${project.id}/guide${guideQuery}`}
          variant="secondary"
        >
          {t('print.back')}
        </LinkButton>
        <PrintButton />
      </div>

      <PageHeader
        eyebrow={t('print.title')}
        title={project.title}
        description={`${t('versionLabel', { version: guide.version })}`}
        backHref={`/projects/${project.id}/guide${guideQuery}`}
        backLabel={t('print.back')}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="primary">
          {t('versionLabel', { version: guide.version })}
        </Badge>
        <RiskBadge level={maxRiskLevel(guide.riskLevel, risk.level)} />
        <TrustBadge level={guide.trust} />
      </div>

      <GuideRiskNotice
        projectId={project.id}
        guideLevel={guide.riskLevel}
        currentLevel={risk.level}
      />

      <Card padding="md" data-testid="print-check-values">
        <p className="text-base font-semibold text-ink">
          {t('meta.valuesToCheck', { count: valuesToCheck.length })}
        </p>
        {valuesToCheck.length === 0 ? (
          <p className="text-sm text-muted">{t('meta.noValuesToCheck')}</p>
        ) : (
          <ul className="mt-2 flex list-disc flex-col gap-1 ps-5 text-sm text-ink">
            {valuesToCheck.map((value) => (
              <li key={value} className="break-words">
                <Tech>{value}</Tech>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Section title={t('sections.overview')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-3 text-base text-ink">
            <p>
              <strong>{t('overview.goal')}:</strong>{' '}
            </p>
            <GuideText
              text={content.overview.goal}
              facts={facts}
              locale={pageLocale}
            />
            {content.overview.finalResult ? (
              <>
                <p className="font-semibold">{t('overview.finalResult')}</p>
                <GuideText
                  text={content.overview.finalResult}
                  facts={facts}
                  locale={pageLocale}
                />
              </>
            ) : null}
            {content.overview.howItWorks ? (
              <>
                <p className="font-semibold">{t('overview.howItWorks')}</p>
                <GuideText
                  text={content.overview.howItWorks}
                  facts={facts}
                  locale={pageLocale}
                />
              </>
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
            {content.overview.limitations.length > 0 ? (
              <ul className="list-disc space-y-1 ps-5">
                {content.overview.limitations.map((item, index) => (
                  <li key={`print-limit-${index}`}>
                    <GuideText text={item} facts={facts} locale={pageLocale} />
                  </li>
                ))}
              </ul>
            ) : null}
          </CardContent>
        </Card>
      </Section>

      <Section id="print-tools" title={t('print.tools')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-3 text-base text-ink">
            {content.tools.length === 0 ? (
              <p className="text-sm text-muted">{t('tools.empty')}</p>
            ) : (
              content.tools.map((tool) => (
                <div
                  key={tool.key}
                  data-testid="print-tool"
                  className="border-b border-line pb-3 last:border-b-0 last:pb-0"
                >
                  <p className="font-semibold">
                    <GuideField
                      text={tool.name}
                      facts={facts}
                      locale={pageLocale}
                      as="span"
                    />
                    {tool.size ? (
                      <>
                        {' '}
                        <Tech>
                          <GuideField
                            text={tool.size}
                            facts={facts}
                            locale={pageLocale}
                            as="span"
                          />
                        </Tech>
                      </>
                    ) : null}
                  </p>
                  <GuideField
                    text={tool.purpose}
                    facts={facts}
                    locale={pageLocale}
                    as="p"
                    className="text-sm text-muted"
                  />
                  {tool.why ? (
                    <GuideField
                      text={tool.why}
                      facts={facts}
                      locale={pageLocale}
                      as="p"
                      className="text-sm text-muted"
                    />
                  ) : null}
                  {tool.alternatives.length > 0 ? (
                    <p className="text-sm text-muted">
                      {t('tools.alternatives')}:{' '}
                      {tool.alternatives.map((alternative, index) => (
                        <span key={`${tool.key}-alt-${index}`}>
                          {index > 0 ? ', ' : null}
                          <GuideField
                            text={alternative}
                            facts={facts}
                            locale={pageLocale}
                            as="span"
                          />
                        </span>
                      ))}
                    </p>
                  ) : null}
                  {tool.buyingTips ? (
                    <GuideField
                      text={tool.buyingTips}
                      facts={facts}
                      locale={pageLocale}
                      as="p"
                      className="text-sm text-muted"
                    />
                  ) : null}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </Section>

      <Section title={t('print.materials')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-3 text-base text-ink">
            {content.materials.length === 0 ? (
              <p className="text-sm text-muted">{t('materials.empty')}</p>
            ) : (
              content.materials.map((material) => (
                <div
                  key={material.key}
                  data-testid="print-material"
                  className="border-b border-line pb-3 last:border-b-0 last:pb-0"
                >
                  <p className="font-semibold">
                    <GuideField
                      text={material.name}
                      facts={facts}
                      locale={pageLocale}
                      as="span"
                    />{' '}
                    <Tech>
                      <GuideField
                        text={String(material.quantity ?? '')}
                        facts={facts}
                        locale={pageLocale}
                        as="span"
                      />{' '}
                      <GuideField
                        text={material.unit}
                        facts={facts}
                        locale={pageLocale}
                        as="span"
                      />
                    </Tech>
                  </p>
                  {material.spec ? (
                    <GuideField
                      text={material.spec}
                      facts={facts}
                      locale={pageLocale}
                      as="p"
                      className="text-sm text-muted"
                    />
                  ) : null}
                  {material.compatibility ? (
                    <GuideField
                      text={material.compatibility}
                      facts={facts}
                      locale={pageLocale}
                      as="p"
                      className="text-sm text-muted"
                    />
                  ) : null}
                  {material.note ? (
                    <GuideField
                      text={material.note}
                      facts={facts}
                      locale={pageLocale}
                      as="p"
                      className="text-sm text-muted"
                    />
                  ) : null}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </Section>

      <Section title={t('sections.preparation')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-3 text-base text-ink">
            {prepGroups.map((group) => {
              const items = content.preparation[group.key];
              if (!items || items.length === 0) {
                return null;
              }
              return (
                <div key={group.key}>
                  <p className="font-semibold">{group.label}</p>
                  <ul className="list-disc space-y-1 ps-5">
                    {items.map((item, index) => (
                      <li key={`print-prep-${group.key}-${index}`}>
                        <GuideText
                          text={item}
                          facts={facts}
                          locale={pageLocale}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </Section>

      <Section title={t('print.steps')}>
        <div className="flex flex-col gap-4">
          {content.steps.length === 0 ? (
            <p className="text-sm text-muted">{t('steps.empty')}</p>
          ) : (
            content.steps.map((step, index) => (
              <Card
                key={step.key}
                padding="lg"
                data-testid="print-step"
                data-step-key={step.key}
              >
                <div className="flex flex-col gap-3 text-base text-ink">
                  <div>
                    <p className="text-sm font-semibold text-primary">
                      {t('steps.stepProgress', {
                        current: index + 1,
                        total: content.steps.length,
                      })}
                    </p>
                    <h3 className="text-xl font-semibold">
                      <GuideText
                        text={step.title}
                        facts={facts}
                        locale={pageLocale}
                        className="text-xl font-semibold"
                      />
                    </h3>
                    {step.goal ? (
                      <GuideText
                        text={step.goal}
                        facts={facts}
                        locale={pageLocale}
                        className="text-sm text-muted"
                      />
                    ) : null}
                  </div>
                  {step.warnings.length > 0 ? (
                    <div>
                      <p className="font-semibold">{t('step.warnings')}</p>
                      <ul className="list-disc space-y-1 ps-5">
                        {step.warnings.map((warning, warningIndex) => (
                          <li key={`print-warning-${warningIndex}`}>
                            <GuideText
                              text={warning}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <div>
                    <p className="font-semibold">{t('step.instructions')}</p>
                    <ol className="list-decimal space-y-2 ps-6">
                      {step.instructions.map((instruction, instructionIndex) => (
                        <li key={`print-instruction-${instructionIndex}`}>
                          <GuideText
                            text={instruction}
                            facts={facts}
                            locale={pageLocale}
                          />
                        </li>
                      ))}
                    </ol>
                  </div>
                  {step.observe ? (
                    <div>
                      <p className="font-semibold">{t('step.youShouldSee')}</p>
                      <GuideText
                        text={step.observe}
                        facts={facts}
                        locale={pageLocale}
                      />
                    </div>
                  ) : null}
                  <div>
                    <p className="font-semibold">{t('step.doneWhen')}</p>
                    <GuideText
                      text={step.doneWhen}
                      facts={facts}
                      locale={pageLocale}
                    />
                  </div>
                  {step.mistakes.length > 0 ? (
                    <div>
                      <p className="font-semibold">{t('step.mistakes')}</p>
                      <ul className="list-disc space-y-1 ps-5">
                        {step.mistakes.map((mistake, mistakeIndex) => (
                          <li key={`print-mistake-${mistakeIndex}`}>
                            <GuideText
                              text={mistake}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {step.problems.length > 0 ? (
                    <div>
                      <p className="font-semibold">
                        {t('step.ifSomethingGoesWrong')}
                      </p>
                      <ul className="flex flex-col gap-2">
                        {step.problems.map((problem, problemIndex) => (
                          <li key={`print-problem-${problemIndex}`}>
                            <GuideText
                              text={problem.sign}
                              facts={facts}
                              locale={pageLocale}
                              className="font-medium"
                            />
                            <GuideText
                              text={`${problem.cause}: ${problem.action}`}
                              facts={facts}
                              locale={pageLocale}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </Card>
            ))
          )}
        </div>
      </Section>

      <Section title={t('sections.problems')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-4 text-base text-ink">
            {content.troubleshooting.length === 0 ? (
              <p className="text-sm text-muted">{t('problems.empty')}</p>
            ) : (
              content.troubleshooting.map((problem, index) => (
                <div key={`print-trouble-${index}`} className="flex flex-col gap-1">
                  <GuideText
                    text={problem.problem}
                    facts={facts}
                    locale={pageLocale}
                    className="font-semibold"
                  />
                  {problem.signs ? (
                    <GuideText
                      text={problem.signs}
                      facts={facts}
                      locale={pageLocale}
                    />
                  ) : null}
                  {[...problem.causes, ...problem.diagnose, ...problem.fix].length >
                  0 ? (
                    <ul className="list-disc space-y-1 ps-5 text-sm text-muted">
                      {[
                        ...problem.causes,
                        ...problem.diagnose,
                        ...problem.fix,
                      ].map((item, itemIndex) => (
                        <li key={`print-trouble-item-${itemIndex}`}>
                          <GuideText
                            text={item}
                            facts={facts}
                            locale={pageLocale}
                          />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </Section>

      <Section title={t('sections.finalCheck')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-3 text-base text-ink">
            <ul className="list-disc space-y-1 ps-5">
              {content.finalCheck.checklist.map((item) => (
                <li key={`print-final-${item.key}`}>
                  <GuideText text={item.text} facts={facts} locale={pageLocale} />
                </li>
              ))}
            </ul>
            <ul className="list-disc space-y-1 ps-5">
              {[
                ...content.finalCheck.tests,
                ...content.finalCheck.expected,
                ...content.finalCheck.wrongSigns,
                ...content.finalCheck.maintenance,
              ].map((item, index) => (
                <li key={`print-final-extra-${index}`}>
                  <GuideText text={item} facts={facts} locale={pageLocale} />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </Section>

      <Section id="print-sources" title={t('print.sources')}>
        <Card padding="lg">
          <CardContent className="mt-0 flex flex-col gap-2 text-base text-ink">
            {content.sources.length === 0 ? (
              <p className="text-sm text-muted">{t('sources.noSources')}</p>
            ) : (
              content.sources.map((source, index) => (
                <div
                  key={`print-source-${source.documentId}-${index}`}
                  data-testid="print-source"
                  className="flex flex-wrap items-center gap-2"
                >
                  <GuideField
                    text={source.title}
                    facts={facts}
                    locale={pageLocale}
                    as="span"
                    className="font-medium"
                  />
                  {source.pages ? (
                    <Tech>
                      <GuideField
                        text={source.pages}
                        facts={facts}
                        locale={pageLocale}
                        as="span"
                      />
                    </Tech>
                  ) : null}
                  <TrustBadge level={source.trust} />
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </Section>
    </div>
    </GuideLocaleProvider>
  );
}
