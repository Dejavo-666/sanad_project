import fs from 'node:fs';
import path from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { PublicCertificateView } from '@/modules/skills/types';

// Review item 3: only a practical certificate has a "Review" row; a module or
// level certificate never says "0 reviewers" (or, in Arabic, "not reviewed").
const state = vi.hoisted(() => ({
  locale: 'en' as 'en' | 'ar',
  certificate: null as unknown,
}));

vi.mock('next-intl', () => ({
  hasLocale: (locales: readonly string[], locale: string) =>
    locales.includes(locale),
}));

vi.mock('next-intl/server', async () => {
  const { IntlMessageFormat } = await import('intl-messageformat');
  const fsModule = await import('node:fs');
  const pathModule = await import('node:path');
  return {
    setRequestLocale: () => undefined,
    getTranslations: async (namespace: string) => {
      const data = JSON.parse(
        fsModule.readFileSync(
          pathModule.join(process.cwd(), 'messages', state.locale, 'skills.json'),
          'utf8',
        ),
      ) as Record<string, unknown>;
      expect(namespace).toBe('skills');
      return (key: string, values?: Record<string, string | number>) => {
        let current: unknown = data;
        for (const part of key.split('.')) {
          current = (current as Record<string, unknown> | undefined)?.[part];
        }
        if (typeof current !== 'string') return key;
        return String(new IntlMessageFormat(current, state.locale).format(values));
      };
    },
  };
});

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

vi.mock('@/i18n/routing', () => ({
  routing: { locales: ['en', 'ar'], defaultLocale: 'en' },
}));

vi.mock('@/i18n/navigation', () => ({
  Link: () => null,
  useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
}));

vi.mock('@/modules/skills/components/CertificateVisibilityToggle', () => ({
  CertificateVisibilityToggle: () => null,
}));

vi.mock('@/modules/skills/components/PrintButton', () => ({
  SkillsPrintButton: () => null,
}));

vi.mock('@/server/auth', () => ({
  requirePageUser: async () => ({ id: 'holder-1' }),
}));

vi.mock('next/headers', () => ({
  headers: async () => new Headers(),
}));

vi.mock('@/server/rate-limit', () => ({
  addressRateLimit: async () => ({ allowed: true }),
}));

vi.mock('@/modules/skills/service', () => ({
  lookupPublicCertificate: async () => state.certificate,
  getOwnedCertificateByCode: async () => state.certificate,
}));

import CertificatePage from '@/app/[locale]/(app)/skills/certificate/[code]/page';
import VerifyCertificatePage from '@/app/[locale]/(public)/verify/[code]/page';

function certificate(
  kindKey: PublicCertificateView['kindKey'],
  reviewerCount: number,
): PublicCertificateView {
  return {
    id: 'achievement-1',
    code: 'K7M2PQ9X4RTZ',
    codeFormatted: 'K7M2-PQ9X-4RTZ',
    kind: kindKey === 'practical' ? 'practical' : 'course',
    kindKey,
    title: 'Car basics: tyres and warning lights',
    titleLocalized: {
      en: 'Car basics: tyres and warning lights',
      ar: 'أساسيات السيارة: الإطارات وأضواء التحذير',
    },
    holderName: 'Huda Nasser',
    date: '2026-12-01T10:00:00.000Z',
    reviewerCount,
    statement: 'Issued by Sanad.',
    public: true,
    revokedAt: null,
  };
}

function reviewLabel(locale: 'en' | 'ar'): string {
  const data = JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), 'messages', locale, 'skills.json'),
      'utf8',
    ),
  ) as { certificate: { reviewLabel: string } };
  return data.certificate.reviewLabel;
}

async function renderBoth(locale: 'en' | 'ar'): Promise<string[]> {
  const params = Promise.resolve({ locale, code: 'K7M2PQ9X4RTZ' });
  const owned = (await CertificatePage({ params })) as ReactElement;
  const verify = (await VerifyCertificatePage({
    params: Promise.resolve({ locale, code: 'K7M2PQ9X4RTZ' }),
  })) as ReactElement;
  return [renderToStaticMarkup(owned), renderToStaticMarkup(verify)];
}

describe('certificate review row', () => {
  for (const locale of ['en', 'ar'] as const) {
    it(`has no review row on a finished-module certificate in ${locale}`, async () => {
      state.locale = locale;
      state.certificate = certificate('course_finished', 0);
      for (const html of await renderBoth(locale)) {
        expect(html).not.toContain('review-row');
        expect(html).not.toContain(`>${reviewLabel(locale)}<`);
        expect(html).not.toContain('0 reviewers');
        expect(html).not.toContain('Not reviewed');
        expect(html).not.toContain('لم يراجعه');
        expect(html).not.toContain('راجعه');
      }
    });
  }

  it('shows "Reviewed by 1 reviewer" / "راجعه مراجع واحد" on a practical certificate', async () => {
    state.certificate = certificate('practical', 1);
    state.locale = 'en';
    for (const html of await renderBoth('en')) {
      expect(html).toContain('review-row');
      expect(html).toContain('Reviewed by 1 reviewer');
    }
    state.locale = 'ar';
    for (const html of await renderBoth('ar')) {
      expect(html).toContain('review-row');
      expect(html).toContain('راجعه مراجع واحد');
    }
  });

  it('never prints "0 reviewers" for a count of zero in either language', async () => {
    state.certificate = certificate('practical', 0);
    state.locale = 'en';
    for (const html of await renderBoth('en')) {
      expect(html).not.toContain('0 reviewers');
      expect(html).toContain('Not reviewed by a person yet');
    }
    state.locale = 'ar';
    for (const html of await renderBoth('ar')) {
      expect(html).toContain('لم يراجعه أي مراجع بعد');
    }
  });
});
