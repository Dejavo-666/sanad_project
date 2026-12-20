import { createTranslator } from 'use-intl/core';
import { describe, expect, it } from 'vitest';
import arRegions from '../../../messages/ar/regions.json';

// The unit tests replace next-intl with a stub that has no plural rules, so the
// Arabic plural forms are checked with next-intl's own message formatter (use-intl).

const t = createTranslator({
  locale: 'ar',
  messages: { regions: arRegions },
  namespace: 'regions',
});

describe('Arabic counts in the regional messages', () => {
  it('uses the dual for 2, the plural for 3 to 10 and the singular accusative for 11 or more', () => {
    expect(t('prices.missingCount', { count: 2 })).toContain('عنصران');
    expect(t('prices.missingCount', { count: 3 })).toContain('3 عناصر');
    expect(t('prices.missingCount', { count: 11 })).toContain('11 عنصراً');
    expect(t('prices.missingCount', { count: 100 })).toContain('100 عنصر لا');

    expect(t('languageSwitch.untranslatedCount', { count: 2 })).toContain('جزءان');
    expect(t('languageSwitch.untranslatedCount', { count: 3 })).toContain(
      '3 أجزاء',
    );
    expect(t('languageSwitch.untranslatedCount', { count: 11 })).toContain(
      '11 جزءاً',
    );
  });
});
