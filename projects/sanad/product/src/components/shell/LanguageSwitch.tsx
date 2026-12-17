'use client';

import { Suspense, useSyncExternalStore } from 'react';
import { Globe } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { cn } from '@/lib/cn';

export type LanguageSwitchProps = {
  className?: string;
};

const SWITCH_CLASSES =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-line bg-card px-3.5 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:border-primary hover:bg-primary-soft hover:text-primary';

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function buildQueryObject(
  searchParams: ReturnType<typeof useSearchParams>,
): Record<string, string | string[]> | null {
  const entries = Array.from(searchParams.entries());
  if (entries.length === 0) {
    return null;
  }

  const query: Record<string, string | string[]> = {};
  for (const [key, value] of entries) {
    const existing = query[key];
    if (existing === undefined) {
      query[key] = value;
    } else if (Array.isArray(existing)) {
      existing.push(value);
    } else {
      query[key] = [existing, value];
    }
  }
  return query;
}

function LanguageSwitchPlaceholder({ className }: LanguageSwitchProps) {
  const locale = useLocale();
  const t = useTranslations('common');
  const nextLocale: AppLocale = locale === 'ar' ? 'en' : 'ar';

  return (
    <span lang={nextLocale} className={cn(SWITCH_CLASSES, className)}>
      <Globe aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
      <span>{t('language.switchTo')}</span>
    </span>
  );
}

function LanguageSwitchWithQuery({ className }: LanguageSwitchProps) {
  const isClient = useIsClient();
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations('common');
  const nextLocale: AppLocale = locale === 'ar' ? 'en' : 'ar';

  if (!isClient) {
    return <LanguageSwitchPlaceholder className={className} />;
  }

  const query = buildQueryObject(searchParams);

  return (
    <Link
      href={query ? { pathname, query } : pathname}
      locale={nextLocale}
      hrefLang={nextLocale}
      lang={nextLocale}
      className={cn(SWITCH_CLASSES, className)}
    >
      <Globe aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
      <span>{t('language.switchTo')}</span>
    </Link>
  );
}

export function LanguageSwitch({ className }: LanguageSwitchProps) {
  return (
    <Suspense fallback={<LanguageSwitchPlaceholder className={className} />}>
      <LanguageSwitchWithQuery className={className} />
    </Suspense>
  );
}
