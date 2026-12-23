import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { and, asc, eq } from 'drizzle-orm';
import { PageHeader } from '@/components/ui';
import { getDb } from '@/db/client';
import { courses, documents, lessons } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { getTopCategories } from '@/modules/accounts/service';
import { StudioNewPieceForm } from '@/modules/studio/components/StudioNewPieceForm';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type NewPiecePageProps = { params: Promise<{ locale: string }> };

export default async function StudioNewPiecePage({ params }: NewPiecePageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const user = await requirePageUser({ locale });
  if (user.role !== 'admin') notFound();
  const db = await getDb();
  const [t, categories, docs, moduleRows, lessonRows] = await Promise.all([
    getTranslations('studio'),
    getTopCategories(),
    db
      .select({ id: documents.id, title: documents.title })
      .from(documents)
      .where(and(eq(documents.ownerId, user.id), eq(documents.status, 'ready')))
      .orderBy(asc(documents.title))
      .limit(100),
    db
      .select({
        slug: courses.slug,
        title: courses.title,
        categorySlug: courses.categorySlug,
        level: courses.level,
      })
      .from(courses)
      .orderBy(asc(courses.level), asc(courses.sort), asc(courses.slug))
      .limit(500),
    db
      .select({
        slug: lessons.slug,
        title: lessons.title,
        categorySlug: courses.categorySlug,
        level: courses.level,
      })
      .from(lessons)
      .innerJoin(courses, eq(lessons.courseId, courses.id))
      .orderBy(asc(courses.level), asc(courses.sort), asc(lessons.sort))
      .limit(1000),
  ]);
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <PageHeader
        title={t('form.title')}
        description={t('form.description')}
        backHref="/admin/content"
        backLabel={t('review.backToList')}
      />
      <StudioNewPieceForm
        categories={categories.map((item) => ({ slug: item.slug, name: item.name }))}
        documents={docs.filter((doc) => doc.title.trim().length > 0)}
        modules={moduleRows}
        lessons={lessonRows}
      />
    </div>
  );
}
