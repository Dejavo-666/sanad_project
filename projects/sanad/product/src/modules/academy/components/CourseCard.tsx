'use client';

import { ChevronRight, Circle, CircleCheck, Clock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  Badge,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  LinkButton,
  Tech,
} from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import type { CourseModuleCardData } from '../types';
import { ProgressBar } from './ProgressBar';

export type CourseCardProps = {
  course: CourseModuleCardData;
  locale: LocaleCode;
};

export function CourseCard({ course, locale }: CourseCardProps) {
  const t = useTranslations('academy.fieldMap');

  return (
    <Card
      as="article"
      padding="md"
      className="flex h-full flex-col justify-between gap-4"
      data-course-slug={course.slug}
      data-module-status={
        course.finished ? 'finished' : course.testedOut ? 'tested_out' : 'open'
      }
    >
      <div className="flex flex-col gap-3">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="min-w-0 flex-1 text-lg font-semibold text-ink">
              <Link
                href={`/academy/course/${course.slug}`}
                className="inline-flex min-h-11 items-center rounded-control text-ink transition-colors duration-150 hover:text-primary"
              >
                {course.title[locale]}
              </Link>
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              {course.finished ? (
                <Badge
                  tone="success"
                  icon={<CircleCheck className="h-3.5 w-3.5" />}
                >
                  {t('moduleFinished')}
                </Badge>
              ) : course.testedOut ? (
                <Badge
                  tone="info"
                  icon={<CircleCheck className="h-3.5 w-3.5" />}
                >
                  {t('testedOut')}
                </Badge>
              ) : null}
              {course.totalMinutes > 0 ? (
                <Badge
                  tone="neutral"
                  icon={<Clock className="h-3.5 w-3.5" />}
                >
                  <Tech>{t('minutesShort', { minutes: course.totalMinutes })}</Tech>
                </Badge>
              ) : null}
            </div>
          </div>
          <p className="text-sm text-muted">{course.summary[locale]}</p>
        </CardHeader>

        {course.writtenLessons > 0 ? (
          <ProgressBar
            completed={course.finishedLessons}
            total={course.writtenLessons}
            label={course.title[locale]}
            summaryText={t('levelProgress', {
              finished: course.finishedLessons,
              written: course.writtenLessons,
            })}
            size="sm"
          />
        ) : null}

        <CardContent className="mt-1">
          <ul className="flex flex-col divide-y divide-line">
            {course.lessons.map((lesson) => {
              if (!lesson.hasContent) {
                return (
                  <li
                    key={lesson.slug}
                    className="flex min-h-11 items-center justify-between gap-3 py-2 text-start text-sm text-muted"
                    data-lesson-slug={lesson.slug}
                    data-lesson-written="false"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-2.5">
                      <Circle
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-line"
                      />
                      <span className="min-w-0 break-words">
                        {lesson.title[locale]}
                      </span>
                    </span>
                    <Badge tone="neutral" className="shrink-0">
                      {t('notWrittenYet')}
                    </Badge>
                  </li>
                );
              }

              return (
                <li
                  key={lesson.slug}
                  data-lesson-slug={lesson.slug}
                  data-lesson-written="true"
                  data-lesson-finished={lesson.finished ? 'true' : 'false'}
                >
                  <Link
                    href={`/academy/lesson/${lesson.slug}`}
                    className="group flex min-h-11 items-center justify-between gap-3 rounded-control px-2 py-2 text-start text-sm transition-colors duration-150 hover:bg-primary-soft"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-2.5">
                      {lesson.finished ? (
                        <CircleCheck
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-success"
                        />
                      ) : (
                        <Circle
                          aria-hidden="true"
                          className="h-4 w-4 shrink-0 text-muted group-hover:text-primary"
                        />
                      )}
                      <span className="min-w-0 break-words font-medium text-ink group-hover:text-primary">
                        {lesson.title[locale]}
                      </span>
                    </span>

                    <span className="flex shrink-0 items-center gap-2">
                      {lesson.finished ? (
                        <Badge tone="success">{t('finished')}</Badge>
                      ) : null}
                      {lesson.minutes !== null ? (
                        <span className="text-xs text-muted">
                          <Tech>
                            {t('minutesShort', { minutes: lesson.minutes })}
                          </Tech>
                        </span>
                      ) : null}
                      <ChevronRight
                        aria-hidden="true"
                        className="h-4 w-4 text-muted transition-colors duration-150 group-hover:text-primary rtl:-scale-x-100"
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </div>

      <CardFooter className="mt-0 justify-between">
        <LinkButton
          href={`/academy/course/${course.slug}`}
          variant="secondary"
          size="md"
        >
          <span>{t('openModule')}</span>
          <ChevronRight
            aria-hidden="true"
            className="h-4 w-4 rtl:-scale-x-100"
          />
        </LinkButton>
      </CardFooter>
    </Card>
  );
}
