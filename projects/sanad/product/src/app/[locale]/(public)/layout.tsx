import type { ReactNode } from 'react';
import { hasLocale } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { LanguageSwitch } from '@/components/shell/LanguageSwitch';
import { TestModeBanner } from '@/components/shell/TestModeBanner';
import { getBrandName } from '@/config/brand';
import { Link } from '@/i18n/navigation';
import { routing, type AppLocale } from '@/i18n/routing';

type PublicLayoutProps = {
  children: ReactNode;
};

export default async function PublicLayout({ children }: PublicLayoutProps) {
  const rawLocale = await getLocale();
  const locale: AppLocale = hasLocale(routing.locales, rawLocale)
    ? rawLocale
    : routing.defaultLocale;
  const t = await getTranslations('nav');
  const brandName = getBrandName(locale);

  return (
    <div className="flex min-h-dvh flex-col bg-page text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-control focus:bg-primary focus:px-4 focus:text-sm focus:font-medium focus:text-on-solid"
      >
        {t('skipToContent')}
      </a>

      <TestModeBanner />

      <header className="border-b border-line bg-card">
        <div className="mx-auto flex min-h-14 w-full max-w-[1120px] flex-wrap items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-control pe-2 text-lg font-semibold text-ink transition-colors duration-150 hover:text-primary"
          >
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-sm font-semibold text-on-solid"
            >
              {brandName.slice(0, 1)}
            </span>
            <span>{brandName}</span>
          </Link>

          <LanguageSwitch />
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col items-center justify-center px-4 py-8 focus:outline-none sm:px-6"
      >
        {children}
      </main>
    </div>
  );
}
