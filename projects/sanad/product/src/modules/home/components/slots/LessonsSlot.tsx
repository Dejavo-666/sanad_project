import { Clock } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Badge, Card, CardContent, LinkButton, Section, Tech } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { listRecommendedLessons } from '@/modules/academy/service';
import type { RecommendedLessonItem } from '@/modules/academy/types';
import { Link } from '@/i18n/navigation';

export type LessonsSlotProps = {
  userId: string;
  interests: readonly string[];
  locale: LocaleCode;
};

export async function LessonsSlot({
  userId,
  interests,
  locale,
}: LessonsSlotProps) {
  const t = await getTranslations('home');
  const lessons = await listRecommendedLessons(
    { id: userId, profile: { interests: [...interests] } },
    3,
  );

  if (lessons.length === 0) {
    return null;
  }

  return (
    <Section
      id="home-lessons"
      title={t('lessonsTitle')}
      description={t('lessonsDescription')}
      action={
        <LinkButton href="/academy" variant="secondary">
          <span>{t('lessonsAll')}</span>
        </LinkButton>
      }
    >
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {lessons.map((lesson) => (
          <LessonItem key={lesson.slug} lesson={lesson} locale={locale} />
        ))}
      </ul>
    </Section>
  );
}

type LessonItemProps = {
  lesson: RecommendedLessonItem;
  locale: LocaleCode;
};

async function LessonItem({ lesson, locale }: LessonItemProps) {
  const t = await getTranslations('home');

  return (
    <li className="min-w-0">
      <Card as="article" padding="md" className="flex h-full flex-col justify-between gap-3">
        <CardContent className="mt-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">{t('lessonsLevel', { level: lesson.level })}</Badge>
            {lesson.inUserInterests ? (
              <Badge tone="success">{t('lessonsInInterests')}</Badge>
            ) : null}
          </div>
          <h3 className="mt-2 min-w-0 text-base font-semibold text-ink">
            <Link
              href={`/academy/lesson/${lesson.slug}`}
              className="inline-flex min-h-11 items-center rounded-control text-ink transition-colors duration-150 hover:text-primary"
            >
              <span className="break-words">{lesson.title[locale]}</span>
            </Link>
          </h3>
          <p className="mt-1 text-sm text-muted">
            {t('lessonsCourse', { course: lesson.courseTitle[locale] })}
          </p>
          {lesson.minutes !== null ? (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
              <Clock aria-hidden="true" className="h-3.5 w-3.5" />
              <Tech>{t('lessonsMinutes', { minutes: lesson.minutes })}</Tech>
            </p>
          ) : null}
        </CardContent>
      </Card>
    </li>
  );
}
