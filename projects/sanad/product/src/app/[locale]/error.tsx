'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { DocumentTitle } from '@/components/ui/document-title';
import { Link } from '@/i18n/navigation';

type LocaleErrorProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function LocaleError({ error, retry }: LocaleErrorProps) {
  const t = useTranslations('common');

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[1120px] items-center justify-center p-6">
      <section className="w-full max-w-[68ch] rounded-card border border-line bg-card p-6 text-start sm:p-8">
        <DocumentTitle parts={[t('error.title')]} />
        <h1 className="text-2xl font-semibold text-ink">{t('error.title')}</h1>
        <p className="mt-3 text-base text-muted">{t('error.description')}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-control bg-primary px-5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover"
          >
            {t('error.retry')}
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-card px-5 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary"
          >
            {t('error.backHome')}
          </Link>
        </div>
      </section>
    </main>
  );
}
