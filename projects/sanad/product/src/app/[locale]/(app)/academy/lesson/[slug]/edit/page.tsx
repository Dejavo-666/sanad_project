import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { routing } from '@/i18n/routing';
import { isAppError } from '@/lib/errors';
import { LessonEditor } from '@/modules/lesson-editor/components/LessonEditor';
import { getEditableLesson } from '@/modules/lesson-editor/service';
import type { LessonEditorLocale } from '@/modules/lesson-editor/types';
import { requireRole } from '@/server/auth';

export const dynamic = 'force-dynamic';

type EditLessonPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

async function requireAdminOrNotFound(): Promise<void> {
  try {
    await requireRole('admin');
  } catch {
    notFound();
  }
}

export default async function EditLessonPage({ params }: EditLessonPageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  await requireAdminOrNotFound();

  let lesson;
  try {
    lesson = await getEditableLesson(slug);
  } catch (error) {
    if (isAppError(error) && error.status === 404) {
      notFound();
    }
    throw error;
  }
  if (!lesson) {
    notFound();
  }

  const pageLocale = locale as LessonEditorLocale;
  const t = await getTranslations('lessonEditor');
  const title = lesson.title[pageLocale] || lesson.slug;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={t('editor.eyebrow')}
        title={t('editor.title', { title })}
        description={t('editor.description')}
        backHref={`/academy/lesson/${slug}`}
        backLabel={t('links.backToLesson')}
      />
      <LessonEditor initial={lesson} uiLocale={pageLocale} />
    </div>
  );
}
