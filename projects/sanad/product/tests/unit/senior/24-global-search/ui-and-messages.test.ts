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
import type { Hit, SearchResult } from '@/modules/search/types';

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

import { SearchBox } from '@/modules/search/components/SearchBox';
import { SearchResults } from '@/modules/search/components/SearchResults';

const Provider = NextIntlClientProvider as unknown as ComponentType<{
  locale: string;
  messages: Record<string, unknown>;
  children?: ReactNode;
}>;

function readMessages(file: string): Record<string, unknown> {
  return JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'messages', file), 'utf8'),
  ) as Record<string, unknown>;
}

const enSearch = readMessages('en/search.json');
const arSearch = readMessages('ar/search.json');
const enUi = readMessages('en/ui.json');
const arUi = readMessages('ar/ui.json');

function wrap(element: ReactNode, locale: 'en' | 'ar'): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale,
        messages: {
          search: locale === 'ar' ? arSearch : enSearch,
          ui: locale === 'ar' ? arUi : enUi,
        },
      },
      element,
    ),
  );
}

function makeResult(hit: Hit): SearchResult {
  return {
    query: 'WAN28281GB',
    groups: [{ key: 'projects', hits: [hit], total: 1, bestScore: hit.score }],
    hits: [hit],
    total: 1,
    limit: 10,
    aiAvailable: false,
    meaningUsed: false,
    meaningUnavailable: true,
    meaningDisabled: false,
  };
}

const hit: Hit = {
  type: 'project',
  title: 'غسالتي بوش WAN28281GB تعطي خطأ E18',
  snippet: 'افتح الفلتر وأزل العملة. طراز الجهاز WAN28281GB.',
  href: '/ar/projects/project-1',
  trust: 'own',
  score: 1200,
  meta: { projectId: 'project-1' },
};

describe('senior search UI and messages edges', () => {
  it('renders result titles and snippets with dir auto in both languages', () => {
    for (const locale of ['en', 'ar'] as const) {
      const html = wrap(
        createElement(SearchResults, { result: makeResult(hit), locale }),
        locale,
      );
      expect(html).toContain('dir="auto"');
      expect(html).toContain('WAN28281GB');
      expect(html).toContain('غسالتي بوش');
    }
  });

  it('wraps model codes in a bdi element inside result text', () => {
    const html = wrap(
      createElement(SearchResults, { result: makeResult(hit), locale: 'ar' }),
      'ar',
    );
    expect(html).toMatch(/<bdi[^>]*>\s*WAN28281GB\s*<\/bdi>/);
  });

  it('renders the search box as a combobox linked to its listbox', () => {
    for (const locale of ['en', 'ar'] as const) {
      const html = wrap(
        createElement(SearchBox, {
          variant: 'page',
          testId: 'search-page-input',
        }),
        locale,
      );
      expect(html).toContain('role="combobox"');
      expect(html).toContain('aria-expanded="false"');
      expect(html).toContain('aria-controls="');
      expect(html).toContain('role="listbox"');
      expect(html).toContain(
        locale === 'en'
          ? 'aria-label="Search everything"'
          : 'aria-label="ابحث في كل شيء"',
      );
    }
  });

  it('announces the suggestion result count in a polite live region', () => {
    for (const locale of ['en', 'ar'] as const) {
      const html = wrap(
        createElement(SearchBox, {
          variant: 'page',
          testId: 'search-page-input',
        }),
        locale,
      );
      expect(html, locale).toMatch(/aria-live="polite"|role="status"/);
    }
  });

  it('keeps the required group names and AI-off note in both languages', () => {
    expect(enSearch.groups).toMatchObject({
      projects: 'Your projects',
      documents: 'Your documents',
      guides: 'Your guides',
      fixes: 'Shared fixes',
      lessons: 'Lessons',
      categories: 'Categories',
      community: 'Community',
    });
    expect(arSearch.groups).toMatchObject({
      projects: 'مشاريعك',
      documents: 'مستنداتك',
      guides: 'أدلّتك',
      fixes: 'حلول مشتركة',
      lessons: 'الدروس',
      categories: 'الفئات',
      community: 'المجتمع',
    });
    expect(enSearch.aiOffNote).toBe(
      'Search by meaning is off right now; results match your words only.',
    );
    expect(arSearch.aiOffNote).toBe(
      'البحث بالمعنى متوقف الآن، والنتائج تطابق كلماتك فقط.',
    );
  });

  it('has the exact English no-results wording and both next actions', () => {
    expect(enSearch.noResults).toMatchObject({
      title: 'Nothing matched “{text}”.',
      askExpert: 'Ask the AI expert',
      startProject: 'Start a project',
    });
    expect(arSearch.noResults).toMatchObject({
      askExpert: 'اسأل الخبير الذكي',
      startProject: 'ابدأ مشروعاً',
    });
  });

  it('uses full Arabic plural forms and a zero branch for result counts', () => {
    const enCount = String(enSearch.resultCount);
    const arCount = String(arSearch.resultCount);
    expect(enCount).toContain('=0 {');
    expect(enCount).toContain('one {');
    expect(enCount).toContain('other {');
    for (const category of ['=0 {', 'one {', 'two {', 'few {', 'many {', 'other {']) {
      expect(arCount, category).toContain(category);
    }
  });
});
