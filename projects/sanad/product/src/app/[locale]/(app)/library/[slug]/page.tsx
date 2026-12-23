import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Card, PageHeader, TrustBadge } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { redirect } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { LessonBody } from '@/modules/academy/components/LessonBody';
import { StudioReportButton } from '@/modules/studio/components/StudioReportButton';
import { formatDate } from '@/modules/plans/components/format';
import { getPublishedPieceBySlug, publishedPieceHref } from '@/modules/studio/reader';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type LibraryPiecePageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function LibraryPiecePage({ params }: LibraryPiecePageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  await requirePageUser({ locale });
  const pageLocale = locale as LocaleCode;
  const t = await getTranslations('studio');
  const piece = await getPublishedPieceBySlug(slug, pageLocale);
  if (!piece) {
    notFound();
  }
  if (piece.kind === 'lesson') {
    // A studio lesson lives in the academy, with its exercise, quiz and progress.
    redirect({ href: publishedPieceHref(piece), locale: pageLocale });
  }
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6" data-testid="studio-piece-page">
      <PageHeader
        eyebrow={t('library.eyebrow')}
        title={piece.title[pageLocale]}
        description={t('library.updated', {
          date: formatDate(piece.publishedAt, pageLocale),
        })}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TrustBadge level={piece.trust} />
        <StudioReportButton pieceId={piece.id} />
      </div>
      <LessonBody content={piece.content} />
      {piece.sources.length > 0 ? (
        <Card padding="lg" className="flex flex-col gap-2" data-testid="studio-piece-sources">
          <h2 className="text-lg font-semibold text-ink">{t('library.sources')}</h2>
          <p className="text-sm text-muted">{t('library.sourcesNote')}</p>
          <ul className="list-disc space-y-1 ps-5 text-sm text-ink">
            {piece.sources.map((source, index) => (
              <li key={`${source.title}-${index}`}>
                <bdi>{source.title}</bdi>
                {source.publisher ? <> (<bdi>{source.publisher}</bdi>)</> : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
