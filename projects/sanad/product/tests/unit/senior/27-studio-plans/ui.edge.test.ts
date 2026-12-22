import fs from 'node:fs';
import path from 'node:path';
import { createElement, type ComponentProps, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import { GroupPanel } from '@/modules/plans/components/GroupPanel';
import { LimitNotice } from '@/modules/plans/components/LimitNotice';
import type { GroupPayloadView } from '@/modules/plans/components/ui-types';
import { getPlanLimits } from '@/modules/plans/limits';

vi.mock('@/i18n/navigation', async () => {
  const React = await import('react');
  return {
    useRouter: () => ({ push: () => undefined, refresh: () => undefined }),
    usePathname: () => '/',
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
  };
});

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
  children?: ReactNode;
}>;

function readNamespace(locale: 'en' | 'ar', name: string): Record<string, unknown> {
  return JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), 'messages', locale, `${name}.json`),
      'utf8',
    ),
  ) as Record<string, unknown>;
}

function messageText(locale: 'en' | 'ar', namespace: string, key: string): string {
  let current: unknown = readNamespace(locale, namespace);
  for (const part of key.split('.')) {
    current =
      typeof current === 'object' && current !== null
        ? (current as Record<string, unknown>)[part]
        : undefined;
  }
  if (typeof current !== 'string') {
    throw new Error(`Missing message ${namespace}.${key} in ${locale}`);
  }
  return current;
}

function wrap(locale: 'en' | 'ar', element: ReactNode): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale,
        messages: {
          plans: readNamespace(locale, 'plans'),
          ui: readNamespace(locale, 'ui'),
        },
      },
      element,
    ),
  );
}

function textOf(html: string): string {
  return html.replace(/<[^>]+>/g, ' ');
}

function ownerGroup(): GroupPayloadView {
  return {
    role: 'owner',
    organization: {
      id: 'org-al-noor',
      name: 'Al-Noor vocational training centre',
    },
    members: [
      {
        id: 'member-layla',
        displayName: 'Layla Mansour',
        finishedCourses: [
          {
            title: { en: 'Kitchen tap repair', ar: 'إصلاح حنفية المطبخ' },
            completedAt: '2026-03-05T10:00:00.000Z',
          },
        ],
        approvedPracticalTasks: [
          {
            title: { en: 'Tap cartridge practical', ar: 'مهمة عملية للخرطوشة' },
            approvedAt: '2027-04-07T10:00:00.000Z',
          },
        ],
      },
    ],
    invites: [],
    entitlements: {
      planId: 'business',
      source: 'own',
      limits: getPlanLimits('business'),
      unlimited: false,
    },
  };
}

describe('senior plans and group screens', () => {
  it('shows the completion and approval dates for members to the owner', () => {
    const html = wrap('en', createElement(GroupPanel, {
      group: ownerGroup(),
      canCreate: true,
      onReload: () => Promise.resolve(),
    }));
    const text = textOf(html);
    expect(text).toContain('Layla Mansour');
    expect(text).toContain('Kitchen tap repair');
    expect(text).toContain('Tap cartridge practical');
    expect(text).toContain('2026');
    expect(text).toContain('2027');
  });

  it('never renders a member email in the owner group panel', () => {
    const group = ownerGroup();
    const withEmail = {
      ...group,
      members: [{ ...group.members[0]!, email: 'hidden.member@example.com' }],
    } as unknown as GroupPayloadView;
    const html = wrap('ar', createElement(GroupPanel, {
      group: withEmail,
      canCreate: true,
      onReload: () => Promise.resolve(),
    }));
    expect(html).not.toContain('hidden.member@example.com');
  });

  it('renders the Arabic limit notice with Latin digits, a restart time and a plans link', () => {
    const resetsAt = '2027-01-31T21:00:00.000Z';
    const html = wrap(
      'ar',
      createElement(LimitNotice, {
        metric: 'guides',
        limit: 30,
        used: 30,
        resetsAt,
      }),
    );
    expect(html).toContain('data-testid="limit-notice"');
    expect(html).toContain('data-metric="guides"');
    expect(html).toContain('href="/plans"');
    expect(html).toMatch(new RegExp(`datetime="${resetsAt}"`, 'i'));
    expect(html).not.toMatch(/[٠-٩۰-۹]/);
    const text = textOf(html);
    expect(text).toContain(messageText('ar', 'plans', 'limit.title.guides'));
    expect(text).toContain(messageText('ar', 'plans', 'limit.seePlans'));
    expect(text).toContain(messageText('ar', 'plans', 'limit.stillWorks'));
  });
});
