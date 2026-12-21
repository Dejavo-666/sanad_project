import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { LocaleCode } from '@/db/schema';
import { routing } from '@/i18n/routing';
import { SavedPostsSection } from '@/modules/community/components/SavedPostsSection';
import { listSavedPosts } from '@/modules/community/service';
import { SavedDocumentsClient } from '@/modules/documents/components/SavedDocumentsClient';
import { listUserDocuments } from '@/modules/documents/service';
import { requirePageUser } from '@/server/auth';

export const dynamic = 'force-dynamic';

type SavedPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SavedPage({ params }: SavedPageProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const pageLocale = locale as LocaleCode;

  const user = await requirePageUser({ locale: pageLocale });
  const [docs, posts] = await Promise.all([
    listUserDocuments(user.id),
    listSavedPosts(user.id),
  ]);

  return (
    <>
      <SavedDocumentsClient locale={pageLocale} initialDocuments={docs} />
      <SavedPostsSection posts={posts} locale={pageLocale} />
    </>
  );
}
