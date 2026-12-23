import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { FileText } from 'lucide-react';
import { Card, EmptyState, PageHeader } from '@/components/ui';
import type { LocaleCode } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { listPublishedPiecesForCategory, publishedPieceHref } from '@/modules/studio/reader';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type LibraryListPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ field?: string }>;
};

export default async function LibraryListPage({ params, searchParams }: LibraryListPageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  await requirePageUser({ locale });
  const pageLocale = locale as LocaleCode;
  const { field } = await searchParams;
  const t = await getTranslations('studio');
  const pieces = field ? await listPublishedPiecesForCategory(field, 50) : [];
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6" data-testid="library-list-page">
      <PageHeader title={t('library.sectionTitle')} />
      {pieces.length === 0 ? (
        <EmptyState icon={<FileText aria-hidden="true" className="h-6 w-6" />} title={t('library.empty')} text={t('library.emptyHelp')} />
      ) : (
        <ul className="flex flex-col gap-3">
          {pieces.map((piece) => (
            <li key={piece.id}>
              <Link href={publishedPieceHref(piece)} className="block">
                <Card padding="md" className="flex flex-col gap-1">
                  <span className="text-base font-semibold text-ink">
                    {piece.title[pageLocale]}
                  </span>
                  <span className="text-sm text-muted">{t(`kinds.${piece.kind}`)}</span>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
