import {
  ArrowRight,
  Circle,
  CircleCheck,
  Clock,
  ListChecks,
  Wrench,
} from 'lucide-react';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import {
  Badge,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  LinkButton,
  Notice,
  PageHeader,
  Section,
  Tech,
} from '@/components/ui';
import { routing } from '@/i18n/routing';
import { ModuleTest } from '@/modules/academy/components/ModuleTest';
import { ProgressBar } from '@/modules/academy/components/ProgressBar';
import { getCourseBySlug } from '@/modules/academy/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type CoursePageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function AcademyCoursePage({ params }: CoursePageProps) {
  const { locale, slug } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const user = await requirePageUser({ locale });
  const [t, tLevels, tSkillsPractical, detail] = await Promise.all([
    getTranslations('academy.course'),
    getTranslations('academy.levels'),
    getTranslations('skills.practical'),
    getCourseBySlug(slug, user.id),
  ]);

  if (!detail) {
    notFound();
  }

  const levelKey = String(detail.course.level) as '1' | '2' | '3' | '4';
  const eyebrow = `${tLevels('label', { level: detail.course.level })} — ${tLevels(levelKey)}`;
  const entryAdvice =
    detail.course.level === 1 || !detail.assumedSummary
      ? tLevels('forBeginner')
      : tLevels('assumesPrevious', {
          level: detail.course.level,
          summary: detail.assumedSummary[locale],
        });

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={eyebrow}
        title={detail.course.title[locale]}
        description={detail.course.summary[locale]}
        backHref={`/academy/${detail.category.slug}`}
        backLabel={t('backToField', { field: detail.category.name[locale] })}
        action={
          detail.course.testedOut || detail.course.finished ? (
            <span
              data-testid="module-status-badge"
              data-module-status={
                detail.course.finished ? 'finished' : 'tested_out'
              }
            >
              <Badge
                tone={detail.course.finished ? 'success' : 'info'}
                icon={<CircleCheck className="h-3.5 w-3.5" />}
              >
                {detail.course.finished ? t('moduleFinished') : t('testedOut')}
              </Badge>
            </span>
          ) : undefined
        }
      />

      {detail.course.writtenLessons > 0 ? (
        <Card padding="lg" className="flex flex-col gap-3">
          <ProgressBar
            completed={detail.course.finishedLessons}
            total={detail.course.writtenLessons}
            label={t('progressLabel')}
            summaryText={t('progressSummary', {
              finished: detail.course.finishedLessons,
              written: detail.course.writtenLessons,
            })}
          />
          {detail.course.totalMinutes > 0 ? (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Clock aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
              <span>
                <Tech>
                  {t('totalTimeLabel', { minutes: detail.course.totalMinutes })}
                </Tech>
              </span>
            </p>
          ) : null}
        </Card>
      ) : null}

      <Notice tone="info" title={t('entryAdviceLabel')}>
        {entryAdvice}
      </Notice>

      {detail.objectives.length > 0 ? (
        <Section id="course-objectives" title={t('objectivesHeading')}>
          <Card padding="md">
            <ul className="flex flex-col gap-2 text-sm text-ink">
              {detail.objectives.map((objective, index) => (
                <li key={`objective-${index}`} className="flex items-start gap-2">
                  <ListChecks
                    aria-hidden="true"
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  />
                  <span dir="auto" className="min-w-0 flex-1">
                    {objective[locale]}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </Section>
      ) : null}

      <ModuleTest
        courseId={detail.course.id}
        locale={locale}
        available={detail.course.testAvailable}
        questionCount={detail.course.testQuestionCount}
        testPassed={detail.course.testPassed}
        finished={detail.course.finished}
        bestTestScore={detail.course.bestTestScore}
      />

      <Section id="course-lessons" title={t('lessonsHeading')}>
        <ol className="flex flex-col gap-4">
          {detail.course.lessons.map((lesson, idx) => (
            <li key={lesson.slug}>
              <Card
                as="article"
                padding="md"
                data-lesson-slug={lesson.slug}
                data-lesson-written={lesson.hasContent ? 'true' : 'false'}
              >
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary">
                        <Tech>{idx + 1}</Tech>
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-semibold text-ink">
                          {lesson.title[locale]}
                        </h3>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {lesson.finished ? (
                        <Badge
                          tone="success"
                          icon={<CircleCheck className="h-3.5 w-3.5" />}
                        >
                          {t('finished')}
                        </Badge>
                      ) : lesson.status === 'in_progress' ? (
                        <Badge tone="primary">{t('inProgress')}</Badge>
                      ) : !lesson.hasContent ? (
                        <Badge tone="neutral">{t('notWrittenYet')}</Badge>
                      ) : (
                        <Circle
                          aria-hidden="true"
                          className="h-4 w-4 text-line"
                        />
                      )}

                      {lesson.minutes !== null ? (
                        <Badge
                          tone="neutral"
                          icon={<Clock className="h-3.5 w-3.5" />}
                        >
                          <Tech>
                            {t('minutesLabel', { minutes: lesson.minutes })}
                          </Tech>
                        </Badge>
                      ) : null}

                      {lesson.bestScore !== null ? (
                        <Badge tone="info">
                          <Tech>
                            {t('bestScore', { score: lesson.bestScore })}
                          </Tech>
                        </Badge>
                      ) : null}
                    </div>
                  </div>
                </CardHeader>

                {lesson.objectives.length > 0 ? (
                  <CardContent>
                    <p className="text-xs font-semibold text-muted">
                      {t('objectivesHeading')}
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 ps-5 text-sm text-ink">
                      {lesson.objectives.map((obj, objIdx) => (
                        <li key={`${lesson.slug}-obj-${objIdx}`}>
                          {obj[locale]}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                ) : null}

                {lesson.hasContent ? (
                  <CardFooter>
                    <LinkButton
                      href={`/academy/lesson/${lesson.slug}`}
                      variant={lesson.finished ? 'secondary' : 'primary'}
                      size="md"
                    >
                      <span>
                        {lesson.finished ? t('reviewLesson') : t('openLesson')}
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 rtl:-scale-x-100"
                      />
                    </LinkButton>
                  </CardFooter>
                ) : null}
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      {detail.practicals.length > 0 ? (
        <Section
          id="course-practicals"
          title={t('practicalsHeading')}
          description={t('practicalsDescription')}
        >
          <div className="flex flex-col gap-4">
            {detail.practicals.map((practical) => {
              const projectHref = `/projects/new?text=${encodeURIComponent(
                practical.description[locale],
              )}&category=${encodeURIComponent(practical.field)}`;
              return (
                <Card
                  key={practical.id}
                  as="article"
                  padding="lg"
                  className="flex flex-col gap-4"
                  data-practical-id={practical.id}
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
                    >
                      <Wrench className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 dir="auto" className="text-lg font-semibold text-ink">
                        {practical.title[locale]}
                      </h3>
                      <p dir="auto" className="mt-1 text-sm text-muted">
                        {practical.description[locale]}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <h4 className="text-sm font-semibold text-ink">
                        {t('practicalInstructionsHeading')}
                      </h4>
                      <ol className="mt-2 flex list-decimal flex-col gap-2 ps-5 text-sm text-ink">
                        {practical.instructions[locale].map((item, index) => (
                          <li key={`${practical.id}-step-${index}`} dir="auto">
                            {item}
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div className="flex flex-col gap-4">
                      <div>
                        <h4 className="text-sm font-semibold text-ink">
                          {t('practicalPhotosHeading')}
                        </h4>
                        <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5 text-sm text-ink">
                          {practical.requiredPhotos[locale].map((item, index) => (
                            <li key={`${practical.id}-photo-${index}`} dir="auto">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-ink">
                          {t('practicalMarkingHeading')}
                        </h4>
                        <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5 text-sm text-ink">
                          {practical.markingList[locale].map((item, index) => (
                            <li key={`${practical.id}-mark-${index}`} dir="auto">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <CardFooter className="mt-0 flex flex-wrap gap-3">
                    <LinkButton
                      href={`/skills/record?task=${encodeURIComponent(practical.id)}`}
                      variant="primary"
                      size="md"
                      data-testid="practical-do-task"
                    >
                      <span>{tSkillsPractical('doTask')}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 rtl:-scale-x-100"
                      />
                    </LinkButton>
                    <LinkButton
                      href={projectHref}
                      variant="action"
                      size="md"
                      data-testid="practical-real-project"
                    >
                      <span>{t('practicalRealProject')}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 rtl:-scale-x-100"
                      />
                    </LinkButton>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </Section>
      ) : null}
    </div>
  );
}
