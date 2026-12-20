'use client';

import { useTranslations } from 'next-intl';
import type { LocaleCode } from '@/db/schema';

// The language name after a guide version in the version list ("· العربية").
export function GuideLanguageLabel({ locale }: { locale?: LocaleCode }) {
  const tRegions = useTranslations('regions');
  if (!locale) {
    return null;
  }
  return (
    <span lang={locale} className="font-normal text-muted">
      {' '}· {tRegions(`languageSwitch.languageNames.${locale}`)}
    </span>
  );
}
