import { ArrowRight, CircleCheck, Award } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  LinkButton,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { formatPublicCode } from '../rules';
import type { SkillCategoryProfile } from '../types';
import { MissingRequirementsList } from './MissingRequirementsList';

export type SkillCategoryCardProps = {
  category: SkillCategoryProfile;
  locale: LocaleCode;
};

export async function SkillCategoryCard({
  category,
  locale,
}: SkillCategoryCardProps) {
  const t = await getTranslations('skills');
  const nextStepTitle =
    category.nextStep.targetKind === 'competency'
      ? t('category.nextStepCompetency')
      : t('category.nextStepLevel');

  return (
    <Card
      as="article"
      padding="lg"
      className="flex min-w-0 flex-col gap-5"
      data-testid={`skill-category-${category.slug}`}
      data-skill-level={category.level}
    >
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 dir="auto" className="text-lg font-semibold text-ink">
              {category.name[locale]}
            </h3>
            <p dir="auto" className="mt-1 max-w-[68ch] text-sm text-muted">
              {category.description[locale]}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span data-testid="skill-level" data-level={category.level}>
              <Badge tone="primary" icon={<Award className="h-3.5 w-3.5" />}>
                {t(`levels.${category.level}`)}
              </Badge>
            </span>
            {category.competency.demonstrated ? (
              <span data-testid="competency-badge">
                <Badge
                  tone="success"
                  icon={<CircleCheck className="h-3.5 w-3.5" />}
                >
                  {t('competency.withTasks', {
                    tasks: category.competency.tasks
                      .map((task) => task.title[locale])
                      .join(locale === 'ar' ? '، ' : ', '),
                  })}
                </Badge>
              </span>
            ) : null}
          </div>
        </div>
      </CardHeader>

      <CardContent className="mt-0 flex flex-col gap-4 text-sm">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="min-w-0" data-testid="finished-modules">
            <p className="font-semibold text-ink">
              {t('category.finishedModules')} (
              <Tech>{category.finishedModules.length}</Tech>)
            </p>
            {category.finishedModules.length === 0 ? (
              <p className="mt-1 text-muted">{t('category.noFinishedModules')}</p>
            ) : (
              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-ink">
                {category.finishedModules.map((module) => (
                  <li key={module.slug} dir="auto" className="break-words">
                    {module.title[locale]}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="min-w-0" data-testid="tested-out-modules">
            <p className="font-semibold text-ink">
              {t('category.testedOutModules')} (
              <Tech>{category.testedOutModules.length}</Tech>)
            </p>
            {category.testedOutModules.length === 0 ? (
              <p className="mt-1 text-muted">
                {t('category.noTestedOutModules')}
              </p>
            ) : (
              <ul className="mt-1 flex list-disc flex-col gap-1 ps-5 text-ink">
                {category.testedOutModules.map((module) => (
                  <li key={module.slug} dir="auto" className="break-words">
                    {module.title[locale]}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1" data-testid="category-projects">
          <p className="font-semibold text-ink">
            {t('category.projectsLabel')}
          </p>
          <p className="text-muted">
            {t('category.projectsSummary', {
              started: category.projects.started,
              completed: category.projects.completed,
              solved: category.projects.solved,
            })}
          </p>
        </div>

        <div className="flex flex-col gap-2" data-testid="approved-tasks">
          <p className="font-semibold text-ink">
            {t('category.approvedTasks')} (
            <Tech>{category.approvedTasks.length}</Tech>)
          </p>
          {category.approvedTasks.length === 0 ? (
            <p className="text-muted">{t('category.noApprovedTasks')}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {category.approvedTasks.map((task) => (
                <li
                  key={task.submissionId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-page p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p dir="auto" className="break-words font-medium text-ink">
                      {task.title[locale]}
                    </p>
                    <p className="text-xs text-muted">
                      {t('category.taskLevel', { level: task.level })}
                    </p>
                  </div>
                  {task.publicCode ? (
                    <Link
                      href={`/skills/certificate/${encodeURIComponent(task.publicCode)}`}
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                    >
                      <span>{t('category.viewCertificate')}</span>
                      <Tech mono>{formatPublicCode(task.publicCode)}</Tech>
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div
          className="flex flex-col gap-2 rounded-card border border-line bg-page p-4"
          data-testid="next-step"
        >
          <p className="font-semibold text-ink">{t('category.nextStep')}</p>
          {category.nextStep.missing.length === 0 ? (
            <p className="text-muted">{t('category.allDone')}</p>
          ) : (
            <>
              <p className="text-muted">{nextStepTitle}</p>
              <MissingRequirementsList
                items={category.nextStep.missing}
                locale={locale}
              />
              {category.nextStep.href ? (
                <div>
                  <LinkButton
                    href={category.nextStep.href}
                    variant="secondary"
                    size="md"
                  >
                    <span>{t('category.nextStepLink')}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 rtl:-scale-x-100"
                    />
                  </LinkButton>
                </div>
              ) : null}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
