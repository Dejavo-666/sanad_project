import crypto from 'node:crypto';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { eq } from 'drizzle-orm';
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
} from '@/modules/manual-search/jobs';
import {
  annotateManualSearchAnswer,
  type ManualSearchAnswer,
  type ManualSearchView,
} from '@/modules/manual-search/types';
import { SuggestionFrames } from '@/modules/manual-search/components/SuggestionFrames';
import { clearScripts, createAi, registerScript, resetAiForTests, type Ai } from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { clearJobsRegistryForTests, runPendingJobsForTests } from '@/server/jobs';

const TEST_SECRET = 'sanad-manual-search-http-ui-test-secret-0123456789abcdef';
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

function makeRequest(url: string, method: 'GET' | 'POST', body?: string): Request {
  return new Request(url, {
    method,
    headers: {
      ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
      ...(method === 'POST' ? { origin: 'http://localhost:3000' } : {}),
      'x-locale': 'en',
    },
    ...(body !== undefined ? { body } : {}),
  });
}

describe('manual search API routes', () => {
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
    userA = await seedUser(db, 'a@example.com');
    userB = await seedUser(db, 'b@example.com');
    projectA = await seedProject(db, userA);
    await confirmProduct(db, projectA);
    ai = makeAi(db);
    registerScript('manual.search', () => ({
      text: 'Only the owner can see this answer',
      citations: [
        {
          url: 'https://www.bosch-home.com/manual.pdf',
          title: 'Bosch manual',
          start: 0,
          end: 5,
        },
      ],
      suggestionsHtml: ['<div>suggestion</div>'],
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

  it('starts a job only for the owner with a confirmed product and returns the stored answer only to the owner', async () => {
    const now = new Date('2026-12-15T10:00:00.000Z');
    setManualSearchJobDepsForTests({ db, ai, now });
    const post = createManualSearchPostRoute({
      db,
      ai,
      now,
      getSession: async () => makeSessionUser(userA, 'a@example.com'),
    });
    const get = createManualSearchGetRoute({
      db,
      now,
      getSession: async () => makeSessionUser(userA, 'a@example.com'),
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
    const started = (await startResponse.json()) as { jobId?: string };
    expect(started.jobId).toBeTruthy();

    await runPendingJobsForTests({ db });

    const getResponse = await get(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'GET',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(getResponse.status).toBe(200);
    const payload = (await getResponse.json()) as {
      search: ManualSearchView | null;
    };
    expect(payload.search?.answer.text).toBe(
      'Only the owner can see this answer',
    );

    // Another user gets 404 on both GET and POST.
    const otherGet = createManualSearchGetRoute({
      db,
      now,
      getSession: async () => makeSessionUser(userB, 'b@example.com'),
    });
    const otherResponse = await otherGet(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'GET',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(otherResponse.status).toBe(404);

    const otherPost = createManualSearchPostRoute({
      db,
      ai,
      now,
      getSession: async () => makeSessionUser(userB, 'b@example.com'),
    });
    const otherPostResponse = await otherPost(
      makeRequest(
        `http://localhost:3000/api/projects/${projectA}/manual-search`,
        'POST',
        '{}',
      ),
      { params: Promise.resolve({ id: projectA }) },
    );
    expect(otherPostResponse.status).toBe(404);

    // Unconfirmed project refuses to start.
    const projectB = await seedProject(db, userB);
    const postB = createManualSearchPostRoute({
      db,
      ai,
      now,
      getSession: async () => makeSessionUser(userB, 'b@example.com'),
    });
    const noProductResponse = await postB(
      makeRequest(
        `http://localhost:3000/api/projects/${projectB}/manual-search`,
        'POST',
        '{}',
      ),
      { params: Promise.resolve({ id: projectB }) },
    );
    expect(noProductResponse.status).toBe(400);
    const noProductBody = (await noProductResponse.json()) as {
      error: { code: string; details: { detail: string } };
    };
    expect(noProductBody.error.code).toBe('bad_request');
    expect(noProductBody.error.details.detail).toBe('no_confirmed_product');
  });
});

describe('manual search result display', () => {
  const domains = [
    { domain: 'bosch-home.com', manufacturer: 'Bosch Home Appliances' },
  ];

  function buildSearch(answer: ManualSearchAnswer): ManualSearchView {
    const annotations = annotateManualSearchAnswer(answer, domains);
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

  it('renders every suggestion block unchanged in a sandboxed iframe that cannot run scripts in our page', () => {
    const blocks = [
      '<div><script>window.parent.pwned = true;</script><p>First suggestion</p></div>',
      '<div><p>Second suggestion</p></div>',
    ];
    const html = renderToStaticMarkup(
      createElement(SuggestionFrames, {
        blocks,
        titlePrefix: 'Search suggestions from Google',
      }),
    );
    expect(html).toContain(
      'sandbox="allow-popups allow-popups-to-escape-sandbox"',
    );
    expect(html).not.toContain('allow-scripts');
    expect(html).not.toContain('allow-same-origin');
    expect(html.split('data-testid="manual-search-suggestions"').length - 1).toBe(
      2,
    );
    expect(html).toContain('First suggestion');
    expect(html).toContain('Second suggestion');
    expect(html).not.toContain(
      '<script>window.parent.pwned = true;</script>',
    );
    expect(html).toContain('&lt;script&gt;window.parent.pwned = true;&lt;/script&gt;');
  });

  it('marks results with no citations or only non-official links as nothing official found', () => {
    const empty = buildSearch({
      text: 'No official manual was found for this model.',
      citations: [],
      suggestionsHtml: [],
      queries: [],
    });
    expect(empty.nothingOfficial).toBe(true);
    expect(empty.hasOfficialLink).toBe(false);

    const nonOfficial = buildSearch({
      text: 'Only a related model page was found.',
      citations: [
        {
          url: 'https://example.com/other.pdf',
          title: 'Other model',
          start: 0,
          end: 5,
        },
      ],
      suggestionsHtml: [],
      queries: [],
    });
    expect(nonOfficial.nothingOfficial).toBe(true);
  });
});
