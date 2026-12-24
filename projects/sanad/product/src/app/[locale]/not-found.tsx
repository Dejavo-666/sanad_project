import { getTranslations } from 'next-intl/server';
import { DocumentTitle } from '@/components/ui/document-title';
import { Link } from '@/i18n/navigation';

export default async function NotFoundPage() {
  const t = await getTranslations('common');

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[1120px] items-center justify-center p-6">
      <section className="w-full max-w-[68ch] rounded-card border border-line bg-card p-6 text-start sm:p-8">
        <DocumentTitle parts={[t('notFound.title')]} />
        <p className="font-mono text-sm font-medium text-muted">
          <bdi dir="ltr">{t('notFound.code')}</bdi>
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-ink">
          {t('notFound.title')}
        </h1>
        <p className="mt-3 text-base text-muted">{t('notFound.description')}</p>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover"
          >
            {t('notFound.backHome')}
          </Link>
        </div>
      </section>
    </main>
  );
}
