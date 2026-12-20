import type { ComponentProps, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { PublicCertificateView } from '@/modules/skills/types';

const state = vi.hoisted(() => ({
  locale: 'en' as 'en' | 'ar',
  certificate: null as PublicCertificateView | null,
  ownedCalls: [] as Array<{ userId: string; code: string; locale: string }>,
  user: { id: 'learner-1', role: 'user' as const },
}));

vi.mock('next-intl', async () => {
  const fsModule = await import('node:fs');
  const pathModule = await import('node:path');
  const readMessages = (): Record<string, unknown> =>
    JSON.parse(
      fsModule.readFileSync(
        pathModule.join(process.cwd(), 'messages', state.locale, 'skills.json'),
        'utf8',
      ),
    ) as Record<string, unknown>;
  return {
    hasLocale: (locales: readonly string[], locale: string) =>
      locales.includes(locale),
    useTranslations: (namespace?: string) => {
      const data = readMessages();
      let root: unknown = data;
      if (namespace) {
        const prefix = namespace.startsWith('skills.')
          ? namespace.slice('skills.'.length)
          : namespace === 'skills'
            ? ''
            : namespace;
        for (const part of prefix.split('.').filter(Boolean)) {
          root =
            typeof root === 'object' && root !== null
              ? (root as Record<string, unknown>)[part]
              : undefined;
        }
      }
      return (key: string, values?: Record<string, string | number>): string => {
        let current: unknown = root;
        for (const part of key.split('.')) {
          current =
            typeof current === 'object' && current !== null
              ? (current as Record<string, unknown>)[part]
              : undefined;
        }
        let text = typeof current === 'string' ? current : key;
        if (values) {
          for (const [name, value] of Object.entries(values)) {
            text = text.replaceAll(`{${name}}`, String(value));
          }
        }
        return text;
      };
    },
    useLocale: () => state.locale,
  };
});

vi.mock('next-intl/server', () => ({
  getTranslations: async (namespace?: string) => {
    const fsModule = await import('node:fs');
    const pathModule = await import('node:path');
    const data = JSON.parse(
      fsModule.readFileSync(
        pathModule.join(process.cwd(), 'messages', state.locale, 'skills.json'),
        'utf8',
      ),
    ) as Record<string, unknown>;
    let root: unknown = data;
    if (namespace && namespace !== 'skills') {
      root = data;
      const prefix = namespace.startsWith('skills.')
        ? namespace.slice('skills.'.length)
        : namespace;
      for (const part of prefix.split('.')) {
        root =
          typeof root === 'object' && root !== null
            ? (root as Record<string, unknown>)[part]
            : undefined;
      }
    }
    return (key: string, values?: Record<string, string | number>): string => {
      let current: unknown = root;
      for (const part of key.split('.')) {
        current =
          typeof current === 'object' && current !== null
            ? (current as Record<string, unknown>)[part]
            : undefined;
      }
      let text = typeof current === 'string' ? current : key;
      if (values) {
        for (const [name, value] of Object.entries(values)) {
          text = text.replaceAll(`{${name}}`, String(value));
        }
      }
      return text;
    };
  },
  setRequestLocale: () => undefined,
}));

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

vi.mock('@/server/auth', () => ({
  requirePageUser: async () => state.user,
}));

vi.mock('@/modules/skills/service', () => ({
  getOwnedCertificateByCode: async (
    userId: string,
    code: string,
    locale: string,
  ) => {
    state.ownedCalls.push({ userId, code, locale });
    return state.certificate;
  },
}));

vi.mock('@/i18n/navigation', async () => {
  const ReactModule = await import('react');
  return {
    Link: function MockLink(
      props: { href?: string; children?: ReactNode } & Record<string, unknown>,
    ) {
      const { href = '#', children, ...rest } = props;
      return ReactModule.createElement(
        'a',
        { href, ...rest } as unknown as ComponentProps<'a'>,
        children,
      );
    },
    useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
    usePathname: () => '/',
  };
});

import CertificatePage from '@/app/[locale]/(app)/skills/certificate/[code]/page';
import { formatSkillDate } from '@/modules/skills/format';

const EN_STATEMENT =
  'Issued by Sanad. This is not a government licence or a recognised vocational qualification.';
const AR_STATEMENT =
  'صادرة عن سند. هذه ليست رخصة حكومية ولا مؤهلًا مهنيًا معترفًا به.';

const TITLE = {
  en: 'Photograph a tyre sidewall and record its size and date codes',
  ar: 'صوّر جانب إطار سيارتك وسجّل رمز المقاس وتاريخ الصنع',
};

const KIND_LABELS = {
  course_finished: { en: 'Module finished', ar: 'وحدة مكتملة' },
  course_tested_out: { en: 'Module tested out', ar: 'وحدة مجتازة بالاختبار' },
  skill: { en: 'Level done', ar: 'مستوى مكتمل' },
  practical: { en: 'Practical task confirmed', ar: 'مهمة عملية مؤكدة' },
} as const;

function certificate(
  overrides: Partial<PublicCertificateView> = {},
): PublicCertificateView {
  const locale = state.locale;
  return {
    id: 'achievement-1',
    code: 'K7M2PQ9X4RTZ',
    codeFormatted: 'K7M2-PQ9X-4RTZ',
    kind: 'practical',
    kindKey: 'practical',
    title: TITLE[locale],
    titleLocalized: TITLE,
    holderName: locale === 'ar' ? 'ليلى منصور' : 'Layla Mansour',
    date: '2026-02-01T10:00:00.000Z',
    reviewerCount: 2,
    statement: locale === 'ar' ? AR_STATEMENT : EN_STATEMENT,
    public: true,
    revokedAt: null,
    ...overrides,
  };
}

describe('senior fresh certificate page', () => {
  it('renders every certificate kind with the exact statement, grouped code and print classes in both languages', async () => {
    const kinds: Array<{
      kindKey: keyof typeof KIND_LABELS;
      kind: PublicCertificateView['kind'];
    }> = [
      { kindKey: 'course_finished', kind: 'course' },
      { kindKey: 'course_tested_out', kind: 'course' },
      { kindKey: 'skill', kind: 'skill' },
      { kindKey: 'practical', kind: 'practical' },
    ];
    for (const locale of ['en', 'ar'] as const) {
      for (const entry of kinds) {
        state.locale = locale;
        state.ownedCalls = [];
        const fixture = certificate({
          kind: entry.kind,
          kindKey: entry.kindKey,
        });
        state.certificate = fixture;
        const element = await CertificatePage({
          params: Promise.resolve({ locale, code: 'k7m2-pq9x-4rtz' }),
        });
        const html = renderToStaticMarkup(element);
        const expectedStatement = locale === 'ar' ? AR_STATEMENT : EN_STATEMENT;
        expect(html, `${locale} ${entry.kindKey}`).toContain(expectedStatement);
        expect(html, `${locale} ${entry.kindKey}`).not.toContain(
          locale === 'ar' ? EN_STATEMENT : AR_STATEMENT,
        );
        expect(html).toContain(fixture.holderName);
        expect(html).toContain(fixture.title);
        expect(html).toContain(formatSkillDate(fixture.date, locale));
        expect(html).toContain(KIND_LABELS[entry.kindKey][locale]);
        expect(html).toContain('data-testid="certificate"');
        expect(html).toContain('data-print-document="true"');
        expect(html).toContain('print:text-[12pt]');
        expect(html).toContain('print:text-[11pt]');
        expect(html).toContain('print:hidden');
        expect(html).toMatch(
          /<bdi[^>]*dir="ltr"[^>]*>K7M2-PQ9X-4RTZ<\/bdi>/,
        );
        expect(html).not.toContain('K7M2PQ9X4RTZ');
        expect(state.ownedCalls).toEqual([
          { userId: 'learner-1', code: 'k7m2-pq9x-4rtz', locale },
        ]);
      }
    }
  });

  it('lets the holder see a hidden certificate with verification switched off and hides missing or revoked certificates', async () => {
    state.locale = 'en';
    state.user = { id: 'learner-1', role: 'user' };
    state.ownedCalls = [];
    state.certificate = certificate({ public: false });
    const hiddenHtml = renderToStaticMarkup(
      await CertificatePage({
        params: Promise.resolve({ locale: 'en', code: 'K7M2-PQ9X-4RTZ' }),
      }),
    );
    expect(hiddenHtml).toContain('data-testid="certificate"');
    expect(hiddenHtml).toMatch(/role="switch"[^>]*aria-checked="false"/);
    expect(hiddenHtml).toContain(
      'Verification for this certificate is switched off.',
    );

    state.certificate = certificate({
      revokedAt: '2026-03-01T10:00:00.000Z',
    });
    await expect(
      CertificatePage({
        params: Promise.resolve({ locale: 'en', code: 'K7M2-PQ9X-4RTZ' }),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');

    state.certificate = null;
    await expect(
      CertificatePage({
        params: Promise.resolve({ locale: 'en', code: 'K7M2-PQ9X-4RTZ' }),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(state.ownedCalls).toEqual([
      { userId: 'learner-1', code: 'K7M2-PQ9X-4RTZ', locale: 'en' },
      { userId: 'learner-1', code: 'K7M2-PQ9X-4RTZ', locale: 'en' },
      { userId: 'learner-1', code: 'K7M2-PQ9X-4RTZ', locale: 'en' },
    ]);
  });
});
