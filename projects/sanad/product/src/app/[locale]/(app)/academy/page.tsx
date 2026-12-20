import type { ReactNode } from 'react';
import {
  ArrowRight,
  Car,
  Clock,
  Droplets,
  GraduationCap,
  Sparkles,
  Tractor,
  WashingMachine,
  Zap,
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
  EmptyState,
  LinkButton,
  PageHeader,
  Section,
  Tech,
} from '@/components/ui';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { ProgressBar } from '@/modules/academy/components/ProgressBar';
import {
  getAcademyProgress,
  listAcademyCategories,
  listRecommendedLessons,
} from '@/modules/academy/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type AcademyPageProps = {
  params: Promise<{ locale: string }>;
};

function renderFieldIcon(icon: string): ReactNode {
  const iconClass = 'h-5 w-5';
  switch (icon) {
    case 'car':
      return <Car aria-hidden="true" className={iconClass} />;
    case 'droplets':
      return <Droplets aria-hidden="true" className={iconClass} />;
    case 'washing-machine':
      return <WashingMachine aria-hidden="true" className={iconClass} />;
    case 'zap':
      return <Zap aria-hidden="true" className={iconClass} />;
    case 'tractor':
      return <Tractor aria-hidden="true" className={iconClass} />;
    default:
      return <GraduationCap aria-hidden="true" className={iconClass} />;
  }
}

export default async function AcademyPage({ params }: AcademyPageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const user = await requirePageUser({ locale });
  const [t, tLevels, tCourse, fields, recommended, progress] = await Promise.all([
    getTranslations('academy.landing'),
    getTranslations('academy.levels'),
    getTranslations('academy.course'),
    listAcademyCategories(user.id),
    listRecommendedLessons(user, 6),
    getAcademyProgress(user.id),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('description')}
      />

      {progress.totalWrittenLessons > 0 ? (
        <Card padding="lg">
          <ProgressBar
            completed={progress.finishedCount}
            total={progress.totalWrittenLessons}
            label={t('progressTitle')}
            summaryText={t('progressSummary', {
              finished: progress.finishedCount,
              written: progress.totalWrittenLessons,
            })}
          />
        </Card>
      ) : null}

      {recommended.length > 0 ? (
        <Section
          id="academy-recommended"
          title={t('recommendedTitle')}
          description={t('recommendedDescription')}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recommended.map((item) => (
              <Card
                key={item.slug}
                as="article"
                padding="md"
                interactive
                className="flex h-full flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="primary">{item.categoryName[locale]}</Badge>
                    <Badge tone="neutral">
                      {tLevels('label', { level: item.level })}
                    </Badge>
                    {item.inUserInterests ? (
                      <Badge
                        tone="info"
                        icon={<Sparkles className="h-3 w-3" />}
                      >
                        {t('inYourInterests')}
                      </Badge>
                    ) : null}
                    {item.recommendationReason === 'project' ? (
                      <Badge tone="action">{t('forYourProject')}</Badge>
                    ) : null}
                  </div>
                  <h3 className="text-base font-semibold text-ink">
                    <Link
                      href={`/academy/lesson/${item.slug}`}
                      className="inline-flex min-h-11 items-center text-ink transition-colors duration-150 hover:text-primary"
                    >
                      {item.title[locale]}
                    </Link>
                  </h3>
                  <p className="text-sm text-muted">
                    {item.courseTitle[locale]}
                  </p>
                  {item.projectTitle ? (
                    <p
                      dir="auto"
                      className="text-sm text-action-hover"
                      data-testid="recommendation-project-line"
                    >
                      {t('workingOnProject', { project: item.projectTitle })}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
                  {item.minutes !== null ? (
                    <span className="inline-flex items-center gap-1">
                      <Clock aria-hidden="true" className="h-3.5 w-3.5" />
                      <Tech>{tCourse('minutesLabel', { minutes: item.minutes })}</Tech>
                    </span>
                  ) : (
                    <span />
                  )}
                  <Link
                    href={`/academy/lesson/${item.slug}`}
                    className="inline-flex min-h-11 items-center gap-1.5 font-medium text-primary hover:underline"
                  >
                    <span>{tCourse('openLesson')}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 rtl:-scale-x-100"
                    />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      <Section
        id="academy-fields"
        title={t('fieldsTitle')}
        description={t('fieldsDescription')}
      >
        {fields.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="h-6 w-6" />}
            title={t('emptyTitle')}
            text={t('emptyText')}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {fields.map((field) => (
              <Card
                key={field.slug}
                as="article"
                padding="md"
                interactive
                className="flex h-full flex-col justify-between gap-4"
                data-field-slug={field.slug}
              >
                <div className="flex flex-col gap-3">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary"
                      >
                        {renderFieldIcon(field.icon)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-semibold text-ink">
                          {field.name[locale]}
                        </h3>
                        <p className="text-xs text-muted">
                          {t('levelsCount', { count: field.levelCount })}
                        </p>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="mt-0 flex flex-col gap-3">
                    <p className="text-sm text-muted">
                      {field.description[locale]}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                      <span>
                        {t('fieldStats', {
                          written: field.writtenLessons,
                          total: field.totalLessons,
                        })}
                      </span>
                    </div>
                    {field.writtenLessons > 0 ? (
                      <ProgressBar
                        completed={field.finishedLessons}
                        total={field.writtenLessons}
                        label={field.name[locale]}
                        summaryText={t('fieldFinished', {
                          finished: field.finishedLessons,
                        })}
                        size="sm"
                      />
                    ) : null}
                  </CardContent>
                </div>

                <CardFooter className="mt-0">
                  <LinkButton
                    href={`/academy/${field.slug}`}
                    variant="primary"
                    size="md"
                    fullWidth
                  >
                    <span>{t('openFieldMap')}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 rtl:-scale-x-100"
                    />
                  </LinkButton>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
