import { createElement, type ComponentProps, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ locale: 'ar' as 'en' | 'ar' }));

vi.mock('next-intl', async () => {
  const { IntlMessageFormat } = await import('intl-messageformat');
  const fsModule = await import('node:fs');
  const pathModule = await import('node:path');
  const loadMessages = (): Record<string, unknown> => {
    const dir = pathModule.join(process.cwd(), 'messages', state.locale);
    const merged: Record<string, unknown> = {};
    for (const name of fsModule.readdirSync(dir)) {
      if (!name.endsWith('.json')) continue;
      merged[name.slice(0, -5)] = JSON.parse(
        fsModule.readFileSync(pathModule.join(dir, name), 'utf8'),
      ) as Record<string, unknown>;
    }
    return merged;
  };
  return {
    useLocale: () => state.locale,
    useTranslations: (namespace?: string) => {
      const all = loadMessages();
      const root = namespace ? all[namespace] : all;
      return (key: string, values?: Record<string, string | number>): string => {
        let current: unknown = root;
        for (const part of key.split('.')) {
          current =
            typeof current === 'object' && current !== null
              ? (current as Record<string, unknown>)[part]
              : undefined;
        }
        if (typeof current !== 'string') return key;
        try {
          return String(
            new IntlMessageFormat(current, state.locale).format(values ?? {}),
          );
        } catch {
          return current;
        }
      };
    },
    useFormatter: () => ({
      dateTime: () => '21 Dec 2026',
      number: (value: number) => String(value),
    }),
  };
});

vi.mock('@/i18n/navigation', async () => {
  const React = await import('react');
  return {
    Link: function MockLink(
      props: { href?: string; children?: ReactNode } & Record<string, unknown>,
    ) {
      const { href = '#', children, prefetch: _prefetch, ...rest } = props;
      void _prefetch;
      return React.createElement(
        'a',
        { href, ...rest } as unknown as ComponentProps<'a'>,
        children,
      );
    },
    useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
    usePathname: () => '/community',
  };
});

import { BottomNav } from '@/components/shell/BottomNav';
import { getNavItems } from '@/config/nav';

function badgeText(html: string, testId: string): string {
  const match = new RegExp(
    `<span[^>]*data-testid="${testId}"[^>]*>([\\s\\S]*?)</span>`,
  ).exec(html);
  return match?.[1] ?? '';
}

describe('senior community shell activity badges', () => {
  it('shows the same count digits in the phone activity badge as in the more sheet', () => {
    state.locale = 'ar';
    const html = renderToStaticMarkup(
      createElement(BottomNav, { items: getNavItems(), communityActivityCount: 3 }),
    );
    const moreText = badgeText(html, 'community-activity-badge-more');
    const mobileText = badgeText(html, 'community-activity-badge-mobile');
    const moreDigits = moreText.match(/[0-9٠-٩۰-۹]+/)?.[0];
    expect(moreDigits).toBe('3');
    expect(mobileText).toBe(moreDigits);
  });
});
