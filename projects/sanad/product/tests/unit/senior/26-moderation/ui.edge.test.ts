import fs from 'node:fs';
import path from 'node:path';
import { createElement, type ComponentProps, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import { PostContent } from '@/modules/community/components/PostContent';
import { AuthorModerationPanel } from '@/modules/moderation/components/AuthorModerationPanel';
import { QueueEvidence } from '@/modules/moderation/components/ModerationQueueParts';
import type { ModerationCaseQueueItem } from '@/modules/moderation/types';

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

function wrap(element: ReactNode, locale: 'en' | 'ar' = 'en'): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale,
        messages: {
          moderation: readNamespace(locale, 'moderation'),
          community: readNamespace(locale, 'community'),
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

function messageText(
  locale: 'en' | 'ar',
  namespace: string,
  key: string,
): string {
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

describe('senior moderation UI and messages', () => {
  it('uses one digit system across the Arabic queue evidence', () => {
    const item: ModerationCaseQueueItem = {
      id: 'case-1',
      targetType: 'post',
      targetId: 'post-1',
      version: 1,
      status: 'waiting',
      trigger: 'submitted',
      outcome: null,
      reason: null,
      quick: {
        safetyLevel: 'low',
        safetyRuleIds: [],
        claims: [],
        contacts: [],
        links: [],
        repeated: false,
        bannedWords: [],
      },
      ai: {
        categories: [
          {
            kind: 'dangerous_advice',
            severity: 3,
            quote: 'swap the breaker',
            why: 'Unsafe advice.',
          },
        ],
        technicalIssues: [
          {
            claim: 'Tighten to 25 N·m',
            problem: 'No source for the value.',
            confidence: 0.95,
          },
        ],
        suggestion: 'Remove the unsafe step.',
      },
      aiError: null,
      createdAt: '2026-12-21T10:00:00.000Z',
      updatedAt: '2026-12-21T10:00:00.000Z',
      authorHandle: 'rana-fixes',
      authorDisplayName: 'Rana Fixes',
      isOwn: false,
      reviewRequested: false,
      allowedHumanActions: ['publish', 'limit', 'reject', 'remove', 'warn', 'dismiss'],
      reports: { count: 0, items: [] },
      target: { title: 'Kitchen tap tip', link: '/community/post-1' },
    };
    const html = wrap(createElement(QueueEvidence, { item }), 'ar');
    const text = textOf(html);
    const localized = text.match(/[٠-٩۰-۹]/g) ?? [];
    const latin = text.match(/[0-9]/g) ?? [];
    expect(localized.length + latin.length).toBeGreaterThan(0);
    expect(localized.length === 0 || latin.length === 0).toBe(true);
  });

  it('shows the reason for a removed post to its author', () => {
    const moderation = {
      status: 'removed' as const,
      reason: { code: 'spam', why: 'Repeated advertising in comments.' },
      canEdit: false,
      canRequestReview: false,
      reviewRequested: false,
    };
    const html = wrap(
      createElement(AuthorModerationPanel, {
        postId: 'post-1',
        kind: 'tip',
        moderation,
        initialTitle: 'Repeated advertising',
        initialBody: 'Buy my tools at my shop.',
        initialVideoDescription: null,
        initialShare: { title: 'Repeated advertising', outcome: 'running' },
      }),
      'en',
    );
    expect(html).toContain('Repeated advertising in comments.');
    expect(html).toContain(messageText('en', 'moderation', 'reasons.spam'));
    expect(html).toContain(messageText('en', 'moderation', 'author.reasonTitle'));
  });

  it('replaces the not-verified label with the expert badge on a verified post in both languages', () => {
    for (const locale of ['en', 'ar'] as const) {
      const html = wrap(
        createElement(PostContent, {
          title: 'Replaced the leaking kitchen mixer cartridge',
          snapshot: {
            title: 'Replaced the leaking kitchen mixer cartridge',
            outcome: 'solved',
          },
          sections: [{ key: 'result' }],
          media: [],
          verified: true,
        }),
        locale,
      );
      expect(html).toContain(messageText(locale, 'moderation', 'verify.badge'));
      expect(html).not.toContain(messageText(locale, 'community', 'post.notVerified'));
      expect(html).not.toContain('data-testid="not-verified-label"');
    }
  });

  it('has every moderation status, reason and queue action key in both languages', () => {
    const statuses = [
      'checking',
      'waiting',
      'published',
      'limited',
      'rejected',
      'removed',
      'held',
    ];
    const reasons = [
      'dangerous_advice',
      'wrong_technical',
      'abuse',
      'sexual',
      'violence',
      'spam',
      'private_data',
      'off_topic',
      'illegal',
      'professional_only',
      'high_risk',
      'contact_details',
      'link',
      'repeated',
      'banned_words',
      'ai_unavailable',
      'reports',
      'reviewer',
    ];
    const actions = [
      'publish',
      'limit',
      'reject',
      'remove',
      'warn',
      'suspend',
      'dismiss',
      'release',
    ];
    for (const locale of ['en', 'ar'] as const) {
      for (const key of statuses) {
        expect(messageText(locale, 'moderation', `status.${key}`).length).toBeGreaterThan(0);
      }
      for (const key of reasons) {
        expect(messageText(locale, 'moderation', `reasons.${key}`).length).toBeGreaterThan(0);
      }
      for (const key of actions) {
        expect(
          messageText(locale, 'moderation', `queue.actions.${key}`).length,
        ).toBeGreaterThan(0);
      }
    }
  });
});
