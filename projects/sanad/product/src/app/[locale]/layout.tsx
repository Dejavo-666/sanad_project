import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/cairo/400.css';
import '@fontsource/cairo/500.css';
import '@fontsource/cairo/600.css';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/noto-sans-arabic/400.css';
import '@fontsource/noto-sans-arabic/500.css';
import '@fontsource/noto-sans-arabic/600.css';
import '@fontsource/tajawal/400.css';
import '@fontsource/tajawal/500.css';
import '@fontsource/tajawal/700.css';
import '@fontsource/almarai/400.css';
import '@fontsource/almarai/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '../globals.css';

import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from 'next-intl/server';
import { notFound } from 'next/navigation';
import { BrandNameProvider } from '@/components/ui/document-title';
import { ToastProvider } from '@/components/ui/toast';
import { getBrandName } from '@/config/brand';
import { selectClientMessages } from '@/i18n/client-messages';
import { getLocaleDirection, routing } from '@/i18n/routing';
import {
  ARABIC_FONT_COOKIE,
  parseArabicFont,
} from '@/modules/preferences/fonts';
import { getDefaultArabicFont } from '@/modules/settings/service';

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: 'common' });

  return {
    // The title comes from each page (components/ui/document-title.tsx).
    description: t('app.description'),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const allMessages = await getMessages();
  const messages = selectClientMessages(
    allMessages as Record<string, unknown>,
  );
  const dir = getLocaleDirection(locale);
  const cookieStore = await cookies();
  const defaultArabicFont = await getDefaultArabicFont();
  const arabicFont = parseArabicFont(
    cookieStore.get(ARABIC_FONT_COOKIE)?.value,
    defaultArabicFont,
  );

  return (
    <html lang={locale} dir={dir} data-ar-font={arabicFont}>
      <body className="min-h-dvh bg-page text-ink antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <BrandNameProvider name={getBrandName(locale)}>
            <ToastProvider>{children}</ToastProvider>
          </BrandNameProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
