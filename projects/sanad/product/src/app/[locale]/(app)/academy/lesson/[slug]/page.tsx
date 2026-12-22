import { BookOpen, History, Pencil } from 'lucide-react';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { EmptyState, LinkButton, Notice, PageHeader } from '@/components/ui';
import { routing } from '@/i18n/routing';
import { LessonReader } from '@/modules/academy/components/LessonReader';
import { getLesson } from '@/modules/academy/service';
import { isLessonHeld } from '@/modules/moderation/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type LessonPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function AcademyLessonPage({ params }: LessonPageProps) {
  const { locale, slug } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const user = await requirePageUser({ locale });
  const [t, tLevels, tEditor, tModeration, lesson] = await Promise.all([
    getTranslations('academy.lesson'),
    getTranslations('academy.levels'),
    getTranslations('lessonEditor'),
    getTranslations('moderation'),
    getLesson(slug, locale, user.id),
  ]);

  if (!lesson) {
    notFound();
  }
  const held = await isLessonHeld(lesson.id);
  const canReview = user.role === 'reviewer' || user.role === 'admin';

  const levelKey = String(lesson.course.level) as '1' | '2' | '3' | '4';
  const eyebrow = `${lesson.category.name[locale]} · ${tLevels('label', { level: lesson.course.level })} — ${tLevels(levelKey)}`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={eyebrow}
        title={lesson.title[locale]}
        backHref={`/academy/course/${lesson.course.slug}`}
        backLabel={t('backToModule', { module: lesson.course.title[locale] })}
        action={
          user.role === 'admin' ? (
            <div className="flex flex-wrap items-center gap-2">
              <LinkButton
                href={`/academy/lesson/${slug}/edit`}
                variant="secondary"
                size="md"
              >
                <Pencil aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{tEditor('links.editLesson')}</span>
              </LinkButton>
              <LinkButton
                href={`/academy/lesson/${slug}/history`}
                variant="secondary"
                size="md"
              >
                <History aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{tEditor('links.history')}</span>
              </LinkButton>
            </div>
          ) : undefined
        }
      />

      {held ? (
        <Notice tone="info" data-testid="held-lesson-notice">
          {tModeration(
            canReview ? 'heldNotice.lessonReviewer' : 'heldNotice.lesson',
          )}
        </Notice>
      ) : null}

      {held && !canReview ? null : lesson.hasContent && lesson.content ? (
        <LessonReader lesson={lesson} locale={locale} isAdmin={user.role === 'admin'} />
      ) : (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title={t('unwrittenTitle')}
          text={t('unwrittenText')}
        />
      )}
    </div>
  );
}
