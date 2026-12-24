import type { ComponentProps, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { PublicCertificateView } from '@/modules/skills/types';

const state = vi.hoisted(() => ({
  locale: 'en' as 'en' | 'ar',
  certificate: null as PublicCertificateView | null,
  lookupCalls: [] as string[],
  allowed: true,
  addressKey: '203.0.113.9',
  rateLimitCalls: [] as Array<{
    key: string;
    limit: number;
    windowSeconds: number;
  }>,
}));

vi.mock('next-intl', () => ({
  hasLocale: (locales: readonly string[], locale: string) =>
    locales.includes(locale),
  useTranslations: () => (key: string) => key,
  useLocale: () => state.locale,
}));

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

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-real-ip': state.addressKey }),
}));

vi.mock('@/server/rate-limit', () => ({
  addressRateLimit: async (
    name: string,
    limit: number,
    windowSeconds: number,
    options: { headers?: Headers },
  ) => {
    const key = `${name}:${options.headers?.get('x-real-ip')}`;
    state.rateLimitCalls.push({ key, limit, windowSeconds });
    return {
      allowed: state.allowed,
      count: state.allowed ? 1 : limit + 1,
      limit,
      remaining: state.allowed ? limit - 1 : 0,
      resetAt: new Date('2026-12-20T12:01:00.000Z'),
      retryAfterSeconds: 60,
    };
  },
}));

vi.mock('@/modules/skills/service', () => ({
  lookupPublicCertificate: async (code: string, locale: string) => {
    state.lookupCalls.push(`${locale}:${code}`);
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

import VerifyCertificatePage from '@/app/[locale]/(public)/verify/[code]/page';
import VerifyNotFoundPage from '@/app/[locale]/(public)/verify/[code]/not-found';
import { formatSkillDate } from '@/modules/skills/format';
import {
  SKILLS_VERIFY_RATE_LIMIT,
  SKILLS_VERIFY_WINDOW_SECONDS,
} from '@/modules/skills/types';

const EN_STATEMENT =
  'Issued by Sanad. This is not a government licence or a recognised vocational qualification.';
const AR_STATEMENT =
  'صادرة عن سند. هذه ليست رخصة حكومية ولا مؤهلًا مهنيًا معترفًا به.';

const TITLE = {
  en: 'Photograph a tyre sidewall and record its size and date codes',
  ar: 'صوّر جانب إطار سيارتك وسجّل رمز المقاس وتاريخ الصنع',
};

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
    holderName: locale === 'ar' ? 'نور صالح' : 'Noor Saleh',
    date: '2026-02-01T10:00:00.000Z',
    reviewerCount: 2,
    statement: locale === 'ar' ? AR_STATEMENT : EN_STATEMENT,
    public: true,
    revokedAt: null,
    ...overrides,
  };
}

describe('senior fresh public verify page', () => {
  it('limits verification codes per address and stops looking up the code when the limit is reached', async () => {
    state.locale = 'en';
    state.allowed = true;
    state.lookupCalls = [];
    state.rateLimitCalls = [];
    state.certificate = certificate();
    const html = renderToStaticMarkup(
      await VerifyCertificatePage({
        params: Promise.resolve({ locale: 'en', code: 'K7M2-PQ9X-4RTZ' }),
      }),
    );
    expect(html).toContain('data-testid="verify-certificate"');
    expect(state.rateLimitCalls).toEqual([
      {
        key: 'skills-verify:203.0.113.9',
        limit: SKILLS_VERIFY_RATE_LIMIT,
        windowSeconds: SKILLS_VERIFY_WINDOW_SECONDS,
      },
    ]);
    expect(state.lookupCalls).toEqual(['en:K7M2-PQ9X-4RTZ']);

    state.allowed = false;
    state.lookupCalls = [];
    await expect(
      VerifyCertificatePage({
        params: Promise.resolve({ locale: 'en', code: 'K7M2-PQ9X-4RTZ' }),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(state.lookupCalls).toEqual([]);
    expect(state.rateLimitCalls).toHaveLength(2);
  });

  it('ignores requests for an unknown locale before using the rate limit or the lookup', async () => {
    state.allowed = true;
    state.lookupCalls = [];
    state.rateLimitCalls = [];
    await expect(
      VerifyCertificatePage({
        params: Promise.resolve({ locale: 'fr', code: 'K7M2-PQ9X-4RTZ' }),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(state.rateLimitCalls).toEqual([]);
    expect(state.lookupCalls).toEqual([]);
  });

  it('shows only the public certificate fields and exact statement in both languages', async () => {
    const extraFields = {
      id: 'private-achievement-id',
      holderEmail: 'noor.private@example.com',
      reviewerNames: ['Private Reviewer'],
      feedback: 'private feedback that must not be shown',
    };
    for (const locale of ['en', 'ar'] as const) {
      state.locale = locale;
      state.allowed = true;
      state.lookupCalls = [];
      const fixture = {
        ...certificate(),
        ...extraFields,
      } as unknown as PublicCertificateView;
      state.certificate = fixture;
      const html = renderToStaticMarkup(
        await VerifyCertificatePage({
          params: Promise.resolve({ locale, code: 'K7M2-PQ9X-4RTZ' }),
        }),
      );
      const expectedStatement = locale === 'ar' ? AR_STATEMENT : EN_STATEMENT;
      const otherStatement = locale === 'ar' ? EN_STATEMENT : AR_STATEMENT;
      expect(html, locale).toContain(expectedStatement);
      expect(html, locale).not.toContain(otherStatement);
      expect(html).toContain(fixture.holderName);
      expect(html).toContain(fixture.title);
      expect(html).not.toContain(locale === 'ar' ? TITLE.en : TITLE.ar);
      expect(html).toContain(
        locale === 'ar' ? 'مهمة عملية مؤكدة' : 'Practical task confirmed',
      );
      expect(html).toContain(formatSkillDate(fixture.date, locale));
      expect(html).toContain('data-testid="verify-certificate"');
      expect(html).toContain('data-testid="verify-statement"');
      expect(html).not.toContain('noor.private@example.com');
      expect(html).not.toContain('Private Reviewer');
      expect(html).not.toContain('private feedback that must not be shown');
      expect(html).not.toContain('private-achievement-id');
    }
  });

  it('returns the same not-found result for an unknown code and renders the not-found page in both languages', async () => {
    state.locale = 'en';
    state.allowed = true;
    state.lookupCalls = [];
    state.certificate = null;
    await expect(
      VerifyCertificatePage({
        params: Promise.resolve({ locale: 'en', code: 'ABCDEFGH2345' }),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(state.lookupCalls).toEqual(['en:ABCDEFGH2345']);

    const expected = {
      en: {
        title: 'No certificate with this code',
        text: 'Check the code and try again. Hidden or withdrawn certificates do not verify.',
        back: 'Back to Sanad',
      },
      ar: {
        title: 'لا توجد شهادة بهذا الرمز',
        text: 'تحقق من الرمز وحاول مرة أخرى. الشهادات المخفية أو المسحوبة لا تتحقق.',
        back: 'العودة إلى سند',
      },
    } as const;
    for (const locale of ['en', 'ar'] as const) {
      state.locale = locale;
      const html = renderToStaticMarkup(await VerifyNotFoundPage());
      expect(html).toContain('data-testid="verify-not-found"');
      expect(html).toContain(expected[locale].title);
      expect(html).toContain(expected[locale].text);
      expect(html).toContain(expected[locale].back);
      expect(html).toContain('href="/"');
    }
  });
});
