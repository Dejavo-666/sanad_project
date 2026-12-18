import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  type ComponentProps,
  type ReactNode,
} from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FixView as FixLibraryView } from '@/modules/fixes/types';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import arFixes from '../../../../messages/ar/fixes.json';
import enFixes from '../../../../messages/en/fixes.json';

const state = vi.hoisted(() => ({
  locale: 'en' as 'en' | 'ar',
  fix: null as unknown,
}));

vi.mock('next-intl', async () => {
  const enFixesModule = await import('../../../../messages/en/fixes.json');
  const arFixesModule = await import('../../../../messages/ar/fixes.json');
  const enUiModule = await import('../../../../messages/en/ui.json');
  const arUiModule = await import('../../../../messages/ar/ui.json');
  const bundles: Record<string, Record<string, unknown>> = {
    en: { fixes: enFixesModule.default, ui: enUiModule.default },
    ar: { fixes: arFixesModule.default, ui: arUiModule.default },
  };
  const lookup = (bundle: unknown, keys: string[]): unknown => {
    let current: unknown = bundle;
    for (const key of keys) {
      if (typeof current !== 'object' || current === null) {
        return undefined;
      }
      current = (current as Record<string, unknown>)[key];
    }
    return current;
  };
  const makeT = (locale: string, namespace?: string) => {
    return (key: string, values?: Record<string, string | number>): string => {
      const keys = [
        ...(namespace ? namespace.split('.') : []),
        ...key.split('.'),
      ];
      const found = lookup(bundles[locale === 'ar' ? 'ar' : 'en'], keys);
      let text = typeof found === 'string' ? found : namespace ? `${namespace}.${key}` : key;
      if (values) {
        for (const [name, value] of Object.entries(values)) {
          text = text.split(`{${name}}`).join(String(value));
        }
      }
      return text;
    };
  };
  return {
    hasLocale: (_locales: readonly string[], locale: string) =>
      locale === 'en' || locale === 'ar',
    useLocale: () => state.locale,
    useTranslations: (namespace?: string) => makeT(state.locale, namespace),
  };
});

vi.mock('next-intl/server', async () => {
  const enFixesModule = await import('../../../../messages/en/fixes.json');
  const arFixesModule = await import('../../../../messages/ar/fixes.json');
  const enUiModule = await import('../../../../messages/en/ui.json');
  const arUiModule = await import('../../../../messages/ar/ui.json');
  const bundles: Record<string, Record<string, unknown>> = {
    en: { fixes: enFixesModule.default, ui: enUiModule.default },
    ar: { fixes: arFixesModule.default, ui: arUiModule.default },
  };
  const lookup = (bundle: unknown, keys: string[]): unknown => {
    let current: unknown = bundle;
    for (const key of keys) {
      if (typeof current !== 'object' || current === null) {
        return undefined;
      }
      current = (current as Record<string, unknown>)[key];
    }
    return current;
  };
  const makeT = (locale: string, namespace?: string) => {
    return (key: string, values?: Record<string, string | number>): string => {
      const keys = [
        ...(namespace ? namespace.split('.') : []),
        ...key.split('.'),
      ];
      const found = lookup(bundles[locale === 'ar' ? 'ar' : 'en'], keys);
      let text = typeof found === 'string' ? found : namespace ? `${namespace}.${key}` : key;
      if (values) {
        for (const [name, value] of Object.entries(values)) {
          text = text.split(`{${name}}`).join(String(value));
        }
      }
      return text;
    };
  };
  return {
    getTranslations: async (namespace?: string) =>
      makeT(state.locale, namespace),
    setRequestLocale: () => undefined,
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

vi.mock('@/i18n/navigation', async () => {
  const { createElement: mockCreateElement } = await import('react');
  return {
    useRouter: () => ({
      push: () => undefined,
      refresh: () => undefined,
    }),
    Link: function MockLink(
      props: { href?: string; children?: ReactNode } & Record<
        string,
        unknown
      >,
    ) {
      const { href = '#', children, prefetch: _prefetch, ...rest } = props;
      void _prefetch;
      return mockCreateElement(
        'a',
        { href, ...rest } as unknown as ComponentProps<'a'>,
        children,
      );
    },
  };
});

vi.mock('@/server/auth', () => ({
  requirePageUser: async () => ({ id: 'user-1' }),
}));

vi.mock('@/modules/fixes/service', () => ({
  getFix: async () => state.fix,
}));

import FixPage from '@/app/[locale]/(app)/fixes/[id]/page';

function fixtureContent(): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', 'plumbing.en.json'),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

function makeFix(overrides: Partial<FixLibraryView> = {}): FixLibraryView {
  return {
    id: 'fix-1',
    categorySlug: 'plumbing',
    productType: 'Kitchen tap',
    manufacturer: 'WAN',
    modelKey: 'wan28281gb',
    faultKey: 'Kitchen tap leaking at the spout base',
    symptoms: ['Water drips from the spout base'],
    topics: [],
    locale: 'en',
    content: fixtureContent(),
    riskLevel: 'low',
    trust: 'general_ai',
    uses: 1,
    solved: 2,
    notSolved: 1,
    status: 'active',
    version: 1,
    createdAt: '2026-12-17T00:00:00.000Z',
    updatedAt: '2026-12-17T00:00:00.000Z',
    ...overrides,
  };
}

describe('senior fix library fresh fix page checks', () => {
  beforeEach(() => {
    state.locale = 'en';
    state.fix = null;
  });

  it('renders the English fix page with need and check markers resolved', async () => {
    state.locale = 'en';
    const content = fixtureContent();
    content.overview.goal =
      'Tighten {{need:Valve body torque}} and check {{check}}.';
    const fix = makeFix({
      faultKey: 'Leak at {{need:Valve body torque}}',
      productType: 'Kitchen {{check}} tap',
      content,
    });
    state.fix = fix;

    const element = await FixPage({
      params: Promise.resolve({ locale: 'en', id: fix.id }),
    });
    const html = renderToStaticMarkup(element);

    expect(html).not.toContain('{{');
    expect(html).toContain(enFixes.page.needValue);
    expect(html).toContain(enFixes.page.startProject);
    expect(html).toContain(enFixes.page.reportButton);
    expect(html).toContain('data-testid="fix-page"');
  });

  it('renders the Arabic fix page with Arabic labels and markers', async () => {
    state.locale = 'ar';
    const content = fixtureContent();
    content.overview.goal =
      'أدر {{need:Valve body torque}} وتحقق من {{check}}.';
    const fix = makeFix({
      locale: 'ar',
      productType: 'حنفية مطبخ',
      faultKey: 'تسريب الحنفية في المطبخ',
      symptoms: ['ينقط الماء من الصنبور'],
      content,
    });
    state.fix = fix;

    const element = await FixPage({
      params: Promise.resolve({ locale: 'ar', id: fix.id }),
    });
    const html = renderToStaticMarkup(element);

    expect(html).not.toContain('{{');
    expect(html).toContain(arFixes.page.needValue);
    expect(html).toContain(arFixes.page.startProject);
    expect(html).toContain(arFixes.page.reportButton);
    expect(html).toContain(arFixes.page.back);
    expect(html).not.toContain(enFixes.page.startProject);
    expect(html).not.toContain(enFixes.page.reportButton);
  });

  it('answers not found for a missing, hidden or review fix', async () => {
    state.locale = 'en';
    state.fix = null;
    await expect(
      FixPage({
        params: Promise.resolve({ locale: 'en', id: 'missing-fix' }),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('answers not found for an unsupported locale', async () => {
    state.locale = 'en';
    state.fix = makeFix();
    await expect(
      FixPage({
        params: Promise.resolve({ locale: 'fr', id: 'fix-1' }),
      }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
  });
});
