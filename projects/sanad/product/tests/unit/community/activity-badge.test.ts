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
import { SideNav } from '@/components/shell/SideNav';
import { getNavItems } from '@/config/nav';

function badge(html: string, testId: string): string {
  const match = new RegExp(
    `<span[^>]*data-testid="${testId}"[^>]*>([\\s\\S]*?)</span>`,
  ).exec(html);
  return match?.[1] ?? '';
}

// Review fix (round 1): the Arabic dual form of activity.badge has no number ("جديدان"), so the badge
// showed no count for two new items. The badge now shows the number and keeps the sentence for screen readers.
describe('community activity badge shows the number in every language', () => {
  for (const locale of ['en', 'ar'] as const) {
    for (const count of [1, 2, 3, 11]) {
      it(`shows ${count} in ${locale} on the side nav and the more sheet`, () => {
        state.locale = locale;
        const side = renderToStaticMarkup(
          createElement(SideNav, {
            brandName: 'Sanad',
            items: getNavItems(),
            activeKey: 'home',
            communityActivityCount: count,
          }),
        );
        const bottom = renderToStaticMarkup(
          createElement(BottomNav, { items: getNavItems(), communityActivityCount: count }),
        );
        expect(badge(side, 'community-activity-badge')).toBe(String(count));
        expect(badge(bottom, 'community-activity-badge-more')).toBe(String(count));
        expect(badge(bottom, 'community-activity-badge-mobile')).toBe(String(count));
        expect(side).toContain('class="sr-only"');
        expect(side).toMatch(/aria-hidden="true"[^>]*data-testid="community-activity-badge"/);
      });
    }
  }
});
