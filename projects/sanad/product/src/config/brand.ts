import type { AppLocale } from '@/i18n/routing';

export const BRAND = {
  slug: 'sanad',
  name: {
    en: 'Sanad',
    ar: 'سند',
  },
} as const;

export function getBrandName(locale: AppLocale): string {
  return BRAND.name[locale];
}
