import fs from 'node:fs';
import path from 'node:path';
import {
  createElement,
  type ComponentProps,
  type ComponentType,
  type ReactNode,
} from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import { CommentSection } from '@/modules/community/components/CommentSection';
import { PostContent } from '@/modules/community/components/PostContent';
import type {
  CommunityCommentView,
  CommunityMediaView,
  ShareSnapshot,
} from '@/modules/community/types';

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

function readMessages(locale: 'en' | 'ar'): Record<string, unknown> {
  const read = (file: string) =>
    JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'messages', locale, file), 'utf8'),
    ) as Record<string, unknown>;
  return {
    community: read('community.json'),
    ui: read('ui.json'),
  };
}

function lookup(
  messages: Record<string, unknown>,
  namespace: string,
  key: string,
): string {
  let current: unknown = messages[namespace];
  for (const part of key.split('.')) {
    current =
      typeof current === 'object' && current !== null
        ? (current as Record<string, unknown>)[part]
        : undefined;
  }
  return typeof current === 'string' ? current : key;
}

function wrap(element: ReactNode, locale: 'en' | 'ar' = 'en'): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      { locale, messages: readMessages(locale) },
      element,
    ),
  );
}

function media(
  id: string,
  role: CommunityMediaView['role'],
  url: string,
  mime = 'image/jpeg',
): CommunityMediaView {
  return {
    id,
    role,
    position: 0,
    url,
    thumbUrl: null,
    mime,
    width: 800,
    height: 600,
  };
}

describe('senior community post content and comments rendering', () => {
  it('renders a video with controls and metadata, never autoplaying or forcing muted', () => {
    const snapshot: ShareSnapshot = {
      title: 'Shower mixer replacement clip',
      outcome: 'running',
    };
    const html = wrap(
      createElement(PostContent, {
        title: 'Shower mixer replacement clip',
        snapshot,
        sections: [{ key: 'video' }],
        media: [
          media('video-1', 'video', '/api/uploads/video-1', 'video/webm'),
          media('poster-1', 'poster', '/api/uploads/poster-1'),
        ],
        videoDescription: 'Shows water dripping from the hot side of the mixer before repair.',
      }),
    );
    expect(html).toMatch(/<video[^>]*\scontrols/);
    expect(html).toMatch(/<video[^>]*preload="metadata"/);
    expect(html).toMatch(/<video[^>]*poster="\/api\/uploads\/poster-1"/);
    expect(html).not.toMatch(/<video[^>]*autoplay/);
    expect(html).not.toMatch(/<video[^>]*muted/);
    expect(html).toContain('src="/api/uploads/video-1"');
    expect(html).toContain('type="video/webm"');
    expect(html).toContain(
      'Shows water dripping from the hot side of the mixer before repair.',
    );
  });

  it('shows the community trust label and facts with page, document and trust badge', () => {
    const messages = readMessages('en');
    const snapshot: ShareSnapshot = {
      title: 'Replaced the leaking kitchen mixer cartridge',
      outcome: 'solved',
      facts: [
        {
          value: '25 N·m',
          page: 7,
          pages: 24,
          document: 'Grohe Eurosmart mixer manual',
          trust: 'manufacturer',
        },
        {
          value: '35 mm',
          page: null,
          pages: null,
          document: 'Cartridge size sheet',
          trust: 'user_document',
        },
      ],
    };
    const html = wrap(
      createElement(PostContent, {
        title: 'Replaced the leaking kitchen mixer cartridge',
        snapshot,
        sections: [{ key: 'result' }, { key: 'facts' }],
        media: [],
      }),
    );
    expect(html).toContain(lookup(messages, 'community', 'post.notVerified'));
    expect(html).toContain('data-testid="not-verified-label"');
    expect(html).toContain('25 N·m from the manual, page 7 of 24');
    expect(html).toContain('35 mm from the manual');
    expect(html).toContain('Grohe Eurosmart mixer manual');
    expect(html).toContain('Cartridge size sheet');
    expect(html).toContain(lookup(messages, 'ui', 'trust.manufacturer'));
    expect(html).toContain(lookup(messages, 'ui', 'trust.user_document'));
  });

  it('renders HTML, script tags and links in comments as plain text', () => {
    const comment: CommunityCommentView = {
      id: 'comment-1',
      postId: 'post-1',
      parentCommentId: null,
      body: '<script>alert("xss")</script> <img onerror="alert(1)"> https://example.com',
      status: 'published',
      author: { handle: 'omar-fixes', displayName: 'Omar Fixes' },
      createdAt: '2026-12-21T10:00:00.000Z',
      canDelete: false,
      replies: [],
    };
    const html = wrap(
      createElement(CommentSection, {
        postId: 'post-1',
        initialComments: [comment],
      }),
    );
    expect(html).toContain('&lt;script&gt;alert(');
    expect(html).toContain('&lt;/script&gt;');
    expect(html).toContain('&lt;img onerror=');
    expect(html).toContain('https://example.com');
    expect(html).not.toContain('<script>alert');
    expect(html).not.toContain('<img onerror');
    expect(html).not.toContain('href="https://example.com"');
  });

  it('renders rich-text markdown in the post description', () => {
    const snapshot: ShareSnapshot = {
      title: 'Replaced the leaking kitchen mixer cartridge',
      outcome: 'solved',
      description: '**Isolate the supply** first.\n\n- Close the hot valve\n- Close the cold valve',
    };
    const html = wrap(
      createElement(PostContent, {
        title: 'Replaced the leaking kitchen mixer cartridge',
        snapshot,
        sections: [{ key: 'result' }, { key: 'description' }],
        media: [],
      }),
    );
    expect(html).toMatch(/<strong[^>]*>Isolate the supply<\/strong>/);
    expect(html).toContain('<li>Close the hot valve</li>');
  });

  it('renders user-written titles, steps, tools, problems and item names through RichText', () => {
    const snapshot: ShareSnapshot = {
      title: 'Replaced the leaking kitchen mixer cartridge',
      outcome: 'solved',
      steps: [{ title: '**Isolate the supply**', note: null }],
      tools: [
        { name: '**Hex key**', spec: '2.5 mm', quantity: null },
      ],
      problems: [
        {
          problem: '**Hot side drip**',
          cause: 'Worn ceramic cartridge',
          solution: '**Replace the cartridge**',
        },
      ],
      product: '**Grohe Eurosmart**',
    };
    const html = wrap(
      createElement(PostContent, {
        title: '**Mixer cartridge replacement**',
        snapshot,
        sections: [
          { key: 'result' },
          { key: 'steps' },
          { key: 'tools' },
          { key: 'problems' },
          { key: 'product' },
        ],
        media: [],
      }),
    );
    expect(html).toMatch(/<strong[^>]*>Mixer cartridge replacement<\/strong>/);
    expect(html).toMatch(/<strong[^>]*>Isolate the supply<\/strong>/);
    expect(html).toMatch(/<strong[^>]*>Hex key<\/strong>/);
    expect(html).toMatch(/<strong[^>]*>Hot side drip<\/strong>/);
    expect(html).toMatch(/<strong[^>]*>Replace the cartridge<\/strong>/);
    expect(html).toMatch(/<strong[^>]*>Grohe Eurosmart<\/strong>/);
  });
});
