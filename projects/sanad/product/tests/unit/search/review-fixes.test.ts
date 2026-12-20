// Review of task 24, round 1: decimal numbers on token boundaries in SQL word
// search, Arabic-Indic digits in a document title code, and the no-results
// note when search by meaning is off.
import fs from 'node:fs';
import path from 'node:path';
import { createElement, type ComponentType, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import { resetEnvForTests } from '@/lib/env';
import {
  clearSearchEmbeddingCacheForTests,
  search,
} from '@/modules/search/service';
import type { SearchResult } from '@/modules/search/types';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import { seedDocument, seedProject, seedUser } from './helpers';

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
      return React.createElement('a', { href, ...rest }, children);
    },
  };
});

vi.mock('@/modules/uploads/components/UploadButton', () => ({
  UploadButton: () => null,
}));

import { SearchWorkspace } from '@/modules/search/components/SearchWorkspace';

const AI_OFF = {
  available: false,
  reason: 'no_key' as const,
  testMode: false,
};

const ENV_KEYS = [
  'BETTER_AUTH_SECRET',
  'APP_URL',
  'AI_PROVIDER',
  'ALLOW_TEST_AI',
  'GEMINI_API_KEY',
] as const;

describe('search review fixes: numbers and codes in SQL word search', () => {
  const saved = Object.fromEntries(
    ENV_KEYS.map((key) => [key, process.env[key]]),
  ) as Record<(typeof ENV_KEYS)[number], string | undefined>;
  let db: Db;
  let userId: string;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-search-review-fixes-secret-0123456789abcdef';
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'gemini';
    delete process.env.ALLOW_TEST_AI;
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    clearSearchEmbeddingCacheForTests();
    db = await createTestDb();
    userId = await seedUser(db, 'en');
  });

  afterEach(() => {
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    clearSearchEmbeddingCacheForTests();
    for (const key of ENV_KEYS) {
      const value = saved[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  it('finds a decimal written with a comma or point, and never a different number', async () => {
    const commaProject = await seedProject(db, userId, {
      title: 'Boiler pressure keeps dropping',
      goal: 'My combi boiler shows 2,5 bar when cold and drops to 0,5 bar overnight.',
      categorySlug: 'appliances',
    });
    const otherProject = await seedProject(db, userId, {
      title: 'Garden hose reel',
      goal: 'The reel holds 25 metres of hose and the handle is loose.',
      categorySlug: 'appliances',
    });
    const doc = await seedDocument(db, userId, {
      title: 'Boiler user guide',
      chunks: [
        {
          text: 'Top up the system until the gauge reads between 1.0 and 1.5 bar; the boiler locks out at 2.5 bar.',
          pageFrom: 14,
        },
      ],
    });

    for (const query of ['2.5', '2,5', '٢٫٥']) {
      const result = await search(userId, query, {}, {
        db,
        aiStatusOverride: AI_OFF,
      });
      const ids = result.hits.map(
        (hit) => hit.meta.projectId ?? hit.meta.documentId,
      );
      expect(ids, query).toContain(commaProject);
      expect(ids, query).toContain(doc.documentId);
      expect(ids, query).not.toContain(otherProject);
    }

    const whole = await search(userId, '25', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    const wholeIds = whole.hits.map((hit) => hit.meta.projectId);
    expect(wholeIds).toContain(otherProject);
    expect(wholeIds).not.toContain(commaProject);
  });

  it('finds a document whose title writes the model code with Arabic-Indic digits and spaces', async () => {
    const doc = await seedDocument(db, userId, {
      title: 'دليل غسالة بوش WAN ٢٨٢٨١ GB',
      chunks: [
        {
          text: 'نظّف فلتر مضخة التصريف من الفتحة السفلية اليسرى.',
          pageFrom: 22,
        },
      ],
    });
    const result = await search(userId, 'WAN28281GB', {}, {
      db,
      aiStatusOverride: AI_OFF,
    });
    expect(
      result.hits.some(
        (hit) => hit.type === 'document' && hit.meta.documentId === doc.documentId,
      ),
    ).toBe(true);
  });
});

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

function emptyResult(meaningUnavailable: boolean): SearchResult {
  return {
    query: 'غسالتي ما بتصرّف المي',
    groups: [],
    hits: [],
    total: 0,
    limit: 10,
    aiAvailable: !meaningUnavailable,
    meaningUsed: false,
    meaningUnavailable,
    meaningDisabled: false,
  };
}

function renderWorkspace(locale: 'en' | 'ar', result: SearchResult): string {
  return renderToStaticMarkup(
    createElement(
      Provider,
      {
        locale,
        messages: {
          search: readMessages(`${locale}/search.json`),
          ui: readMessages(`${locale}/ui.json`),
          uploads: readMessages(`${locale}/uploads.json`),
        },
      },
      createElement(SearchWorkspace, {
        locale,
        initialQuery: result.query,
        initialResult: result,
        initialFilters: {
          type: '',
          category: '',
          manufacturer: '',
          onlyMine: false,
          sort: 'best',
        },
        categories: [],
      }),
    ),
  );
}

describe('search review fixes: no-results note', () => {
  it('says that search by meaning is off on the no-results card, in both languages', () => {
    const en = renderWorkspace('en', emptyResult(true));
    expect(en).toContain('data-testid="search-no-results"');
    expect(en).toContain(
      'Search by meaning is off right now; results match your words only.',
    );
    const ar = renderWorkspace('ar', emptyResult(true));
    expect(ar).toContain('البحث بالمعنى متوقف الآن، والنتائج تطابق كلماتك فقط.');
    expect(ar).not.toMatch(/ask an adult|اسأل شخصاً بالغاً/i);
  });

  it('shows no note when search by meaning worked', () => {
    const en = renderWorkspace('en', emptyResult(false));
    expect(en).toContain('data-testid="search-no-results"');
    expect(en).not.toContain('data-testid="search-ai-off-note"');
  });
});
