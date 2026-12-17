import { ArrowRight, Circle, CircleCheck, Clock } from 'lucide-react';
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
  PageHeader,
  Section,
  Tech,
} from '@/components/ui';
import { routing } from '@/i18n/routing';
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
  const [t, tLevels, detail] = await Promise.all([
    getTranslations('academy.course'),
    getTranslations('academy.levels'),
    getCourseBySlug(slug, user.id),
  ]);

  if (!detail) {
    notFound();
  }

  const levelKey = String(detail.course.level) as '1' | '2' | '3' | '4';
  const eyebrow = `${tLevels('label', { level: detail.course.level })} — ${tLevels(levelKey)}`;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={eyebrow}
        title={detail.course.title[locale]}
        description={detail.course.summary[locale]}
        backHref={`/academy/${detail.category.slug}`}
        backLabel={t('backToField', { field: detail.category.name[locale] })}
      />

      {detail.course.writtenLessons > 0 ? (
        <Card padding="lg">
          <ProgressBar
            completed={detail.course.finishedLessons}
            total={detail.course.writtenLessons}
            label={t('progressLabel')}
            summaryText={t('progressSummary', {
              finished: detail.course.finishedLessons,
              written: detail.course.writtenLessons,
            })}
          />
        </Card>
      ) : null}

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
    </div>
  );
}
