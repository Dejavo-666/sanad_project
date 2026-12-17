import crypto from 'node:crypto';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { eq } from 'drizzle-orm';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  createManualSearchGetRoute,
  createManualSearchPostRoute,
} from '@/modules/manual-search/http';
import {
  setManualSearchJobDepsForTests,
} from '@/modules/manual-search/service';
import {
  annotateManualSearchAnswer,
  type ManualSearchAnswer,
  type ManualSearchView,
} from '@/modules/manual-search/types';
import { ManualSearchPanel } from '@/modules/manual-search/components/ManualSearchPanel';
import { ManualSearchResult } from '@/modules/manual-search/components/ManualSearchResult';
import { SuggestionFrames } from '@/modules/manual-search/components/SuggestionFrames';
import enManualSearch from '../../../../messages/en/manualsearch.json';
import arManualSearch from '../../../../messages/ar/manualsearch.json';
import {
  clearScripts,
  createAi,
  registerScript,
  resetAiForTests,
  type Ai,
} from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import {
  clearJobsRegistryForTests,
  runPendingJobsForTests,
} from '@/server/jobs';

const TEST_SECRET = 'sanad-manual-search-senior-http-ui-secret-0123456789abcdef';
const ENV = {
  APP_URL: 'http://localhost:3000',
  DATA_DIR: '.data',
  AI_PROVIDER: 'scripted' as const,
  ALLOW_TEST_AI: true,
  RELAX_AUTH_LIMITS: false,
  AI_DAILY_BUDGET_USD: 1,
  AI_MODEL_MAIN: 'gemini-4-hydrogen',
  AI_MODEL_LITE: 'gemini-3.5-flash-lite',
  AI_MODEL_EMBED: 'gemini-embedding-2',
  AI_MODEL_IMAGE: 'gemini-3.1-flash-lite-image',
  AI_MODEL_SPEECH: 'gemini-3.8-flash-lite-tts',
};

function makeSessionUser(id: string, email: string): SessionUser {
  return {
    id,
    email,
    name: email.split('@')[0] ?? 'User',
    role: 'user',
    locale: 'en',
    profile: {
      userId: id,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale: 'en',
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date(),
      onboardedAt: new Date(),
      planId: 'free',
    },
  };
}

async function seedUser(db: Db, email: string): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.user).values({ id, name: email, email });
  await db.insert(schema.userProfiles).values({
    userId: id,
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return id;
}

async function seedProject(db: Db, userId: string): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.projects).values({
    id,
    userId,
    title: 'Repair project',
    goal: 'Fix the washing machine',
    kind: 'repair',
    status: 'draft',
  });
  return id;
}

async function confirmProduct(db: Db, projectId: string): Promise<void> {
  const identificationId = crypto.randomUUID();
  await db.insert(schema.identifications).values({
    id: identificationId,
    projectId,
    version: 1,
    result: {
      itemType: 'Washing machine',
      attributes: [
        {
          key: 'manufacturer',
          label: 'Manufacturer',
          value: 'Bosch',
          confidence: 99,
          basis: 'read_from_label',
          evidence: 'Label',
        },
        {
          key: 'model',
          label: 'Model',
          value: 'WAN28281GB',
          confidence: 99,
          basis: 'read_from_label',
          evidence: 'Label',
        },
        {
          key: 'serial',
          label: 'Serial number',
          value: 'SN-SECRET-778899',
          confidence: 99,
          basis: 'read_from_label',
          evidence: 'Label',
        },
      ],
      candidates: [],
      possibleFaults: [],
      needed: [],
      enoughToProceed: true,
      reasonIfNot: null,
      safetyNow: null,
    },
    status: 'confirmed',
    confirmedByUserAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  await db
    .update(schema.projects)
    .set({ confirmedIdentificationId: identificationId, status: 'ready' })
    .where(eq(schema.projects.id, projectId));
}

function makeAi(db: Db): Ai {
  return createAi({ db, env: ENV });
}

function makeRequest(
  url: string,
  method: 'GET' | 'POST',
  body?: string,
  origin = 'http://localhost:3000',
): Request {
  return new Request(url, {
    method,
    headers: {
      ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
      ...(method === 'POST' ? { origin } : {}),
      'x-locale': 'en',
    },
    ...(body !== undefined ? { body } : {}),
  });
}

const DOMAINS = [
  { domain: 'bosch-home.com', manufacturer: 'Bosch Home Appliances' },
];

function buildSearchView(answer: ManualSearchAnswer): ManualSearchView {
  const annotations = annotateManualSearchAnswer(answer, DOMAINS);
  return {
    id: 'search-1',
    projectId: 'project-1',
    query: 'Bosch WAN28281GB service manual',
    answer,
    links: annotations.links,
    expiresAt: '2027-03-15T10:00:00.000Z',
    createdAt: '2026-12-15T10:00:00.000Z',
    hasOfficialLink: annotations.hasOfficialLink,
    hasRedirectLink: annotations.hasRedirectLink,
    nothingOfficial: annotations.nothingOfficial,
  };
}

function renderWithMessages(
  locale: 'en' | 'ar',
  messages: typeof enManualSearch | typeof arManualSearch,
  element: ReturnType<typeof createElement>,
): string {
  const providerProps = {
    locale,
    messages: { manualsearch: messages },
    children: element,
  };
  return renderToStaticMarkup(
    createElement(NextIntlClientProvider, providerProps),
  );
}

describe('manual search API route senior edge cases', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let userA: string;
  let userB: string;
  let projectA: string;
  let ai: Ai;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    setManualSearchJobDepsForTests(null);
    db = await createTestDb();
    userA = await seedUser(db, 'senior-http-a@example.com');
    userB = await seedUser(db, 'senior-http-b@example.com');
    projectA = await seedProject(db, userA);
    await confirmProduct(db, projectA);
    ai = makeAi(db);
    registerScript('manual.search', () => ({
      text: 'Owner answer sentinel',
      citations: [
        {
          url: 'https://www.bosch-home.com/manual.pdf',
          title: 'Bosch manual',
          start: 0,
          end: 5,
        },
      ],
      suggestionsHtml: ['<div>Suggestion</div>'],
      queries: [],
    }));
  });

  afterEach(() => {
    clearScripts();
    clearJobsRegistryForTests();
    setManualSearchJobDepsForTests(null);
    resetAiForTests();
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  it('returns 401 for unauthenticated GET and POST requests', async () => {
    const get = createManualSearchGetRoute({
      db,
      getSession: async () => null,
    });
    const post = createManualSearchPostRoute({
      db,
      ai,
      getSession: async () => null,
    });

    const getResponse = await get(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'GET',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(getResponse.status).toBe(401);

    const postResponse = await post(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'POST',
        '{}',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(postResponse.status).toBe(401);
  });

  it('rejects a POST from another origin with 403', async () => {
    const post = createManualSearchPostRoute({
      db,
      ai,
      getSession: async () => makeSessionUser(userA, 'senior-http-a@example.com'),
    });
    const response = await post(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'POST',
        '{}',
        'http://evil.example',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(response.status).toBe(403);
  });

  it('rejects unexpected fields in the POST body with 400', async () => {
    const post = createManualSearchPostRoute({
      db,
      ai,
      getSession: async () => makeSessionUser(userA, 'senior-http-a@example.com'),
    });
    const response = await post(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'POST',
        '{"unexpected":true}',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(response.status).toBe(400);
    const payload = (await response.json()) as {
      error: { code: string };
    };
    expect(payload.error.code).toBe('bad_request');
  });

  it('returns 404 when the project id param is missing or blank', async () => {
    const get = createManualSearchGetRoute({
      db,
      getSession: async () => makeSessionUser(userA, 'senior-http-a@example.com'),
    });
    const response = await get(
      makeRequest('http://localhost:3000/api/projects//manual-search', 'GET'),
      { params: Promise.resolve({ id: '   ' }) },
    );
    expect(response.status).toBe(404);
  });

  it('returns 202 then 200 cached with the same stored answer and no second job within seven days', async () => {
    const now = new Date('2026-12-15T10:00:00.000Z');
    setManualSearchJobDepsForTests({ db, ai, now });
    const post = createManualSearchPostRoute({
      db,
      ai,
      now,
      getSession: async () => makeSessionUser(userA, 'senior-http-a@example.com'),
    });

    const firstResponse = await post(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'POST',
        '{}',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(firstResponse.status).toBe(202);
    const firstBody = (await firstResponse.json()) as {
      jobId?: string | null;
      cached?: boolean;
    };
    expect(firstBody.cached).toBe(false);
    expect(firstBody.jobId).toBeTruthy();
    expect(await runPendingJobsForTests({ db })).toBe(1);

    const secondResponse = await post(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'POST',
        '{}',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(secondResponse.status).toBe(200);
    const secondBody = (await secondResponse.json()) as {
      jobId?: string | null;
      cached?: boolean;
      search?: ManualSearchView;
    };
    expect(secondBody.cached).toBe(true);
    expect(secondBody.jobId).toBeNull();
    expect(secondBody.search?.answer.text).toBe('Owner answer sentinel');
    expect(await db.select().from(schema.jobs)).toHaveLength(1);
  });

  it('returns null from GET and deletes the row once the stored result has expired', async () => {
    const now = new Date('2026-12-15T10:00:00.000Z');
    setManualSearchJobDepsForTests({ db, ai, now });
    const post = createManualSearchPostRoute({
      db,
      ai,
      now,
      getSession: async () => makeSessionUser(userA, 'senior-http-a@example.com'),
    });
    const startResponse = await post(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'POST',
        '{}',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(startResponse.status).toBe(202);
    expect(await runPendingJobsForTests({ db })).toBe(1);

    const later = new Date(now.getTime() + 91 * 24 * 60 * 60 * 1000);
    const get = createManualSearchGetRoute({
      db,
      now: later,
      getSession: async () => makeSessionUser(userA, 'senior-http-a@example.com'),
    });
    const response = await get(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'GET',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(response.status).toBe(200);
    const payload = (await response.json()) as {
      search?: ManualSearchView | null;
    };
    expect(payload.search).toBeNull();
    expect(await db.select().from(schema.manualSearches)).toEqual([]);
  });

  it('returns 404 for another user trying to read the stored result', async () => {
    const now = new Date('2026-12-15T10:00:00.000Z');
    setManualSearchJobDepsForTests({ db, ai, now });
    const post = createManualSearchPostRoute({
      db,
      ai,
      now,
      getSession: async () => makeSessionUser(userA, 'senior-http-a@example.com'),
    });
    await post(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'POST',
        '{}',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(await runPendingJobsForTests({ db })).toBe(1);

    const otherGet = createManualSearchGetRoute({
      db,
      now,
      getSession: async () => makeSessionUser(userB, 'senior-http-b@example.com'),
    });
    const response = await otherGet(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'GET',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(response.status).toBe(404);
  });
});

describe('manual search result rendering senior edge cases', () => {
  it('renders the answer as escaped plain text with direct links, separate notes and PDF note', () => {
    const view = buildSearchView({
      text: '<script>window.__manualSearchPwned = true</script>\nBosch answer',
      citations: [
        {
          url: 'https://www.bosch-home.com/manuals/WAN28281GB.pdf',
          title: 'Official Bosch manual',
          start: 0,
          end: 10,
        },
        {
          url: 'https://example.com/manuals/WAN28281GB.pdf',
          title: 'Unconfirmed copy',
          start: 11,
          end: 20,
        },
      ],
      suggestionsHtml: [],
      queries: [],
    });

    const html = renderWithMessages(
      'en',
      enManualSearch,
      createElement(ManualSearchResult, {
        search: view,
        product: {
          itemType: 'Washing machine',
          manufacturer: 'Bosch',
          model: 'WAN28281GB',
          doubt: false,
        },
        projectId: 'project-1',
        locale: 'en',
        onOpenAddManual: () => {},
      }),
    );

    expect(html).toContain('&lt;script&gt;window.__manualSearchPwned = true&lt;/script&gt;');
    expect(html).not.toContain('<script>window.__manualSearchPwned = true</script>');
    expect(html).toContain(
      'href="https://www.bosch-home.com/manuals/WAN28281GB.pdf"',
    );
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).not.toContain('/api/');
    expect(html).toContain('Our note');
    expect(html).toContain('Official site');
    expect(html).toContain('Not confirmed as official');
    expect(html).toContain('PDF file');
    expect(html).toContain('I opened it and it is the right one. Add it');
  });

  it('renders the Arabic nothing-found path with upload and general-guidance explanation', () => {
    const view = buildSearchView({
      text: 'لم نعثر على دليل رسمي لهذا المنتج.',
      citations: [],
      suggestionsHtml: [],
      queries: [],
    });

    const html = renderWithMessages(
      'ar',
      arManualSearch,
      createElement(ManualSearchResult, {
        search: view,
        product: {
          itemType: 'غسالة',
          manufacturer: 'Bosch',
          model: 'WAN28281GB',
          doubt: false,
        },
        projectId: 'project-1',
        locale: 'ar',
        onOpenAddManual: () => {},
      }),
    );

    expect(html).toContain(arManualSearch.nothingFound.title);
    expect(html).toContain(arManualSearch.nothingFound.uploadHint);
    expect(html).toContain(arManualSearch.nothingFound.generalGuidance);
    expect(html).toContain(arManualSearch.nothingFound.upload);
    expect(html).not.toContain('Upload a manual');
    expect(html).not.toContain('No official manual was found');
    expect(html).toContain('manual-search-nothing-upload');
  });

  it('renders the panel without a search button when no product is confirmed', () => {
    const html = renderWithMessages(
      'en',
      enManualSearch,
      createElement(ManualSearchPanel, {
        projectId: 'project-1',
        locale: 'en',
        product: null,
        matchingDocuments: [],
        initialSearch: null,
        onOpenAddManual: () => {},
      }),
    );

    expect(html).toContain(enManualSearch.product.noProduct);
    expect(html).not.toContain('manual-search-start');
  });

  it('renders no suggestion container for an empty list and one sandboxed iframe per block with numbered titles', () => {
    expect(
      renderToStaticMarkup(
        createElement(SuggestionFrames, {
          blocks: [],
          titlePrefix: 'Search suggestions from Google',
        }),
      ),
    ).toBe('');

    const html = renderToStaticMarkup(
      createElement(SuggestionFrames, {
        blocks: ['<div>One</div>', '<div>Two</div>'],
        titlePrefix: 'Search suggestions from Google',
      }),
    );
    expect(html.split('data-testid="manual-search-suggestions"').length - 1).toBe(
      2,
    );
    expect(html).toContain('title="Search suggestions from Google 1"');
    expect(html).toContain('title="Search suggestions from Google 2"');
    expect(html).not.toContain('allow-scripts');
    expect(html).not.toContain('allow-same-origin');
  });
});
