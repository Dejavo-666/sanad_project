import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  createAssistantGetRoute,
  createAssistantPostRoute,
} from '@/modules/assistant/http';
import { setAssistantJobDepsForTests } from '@/modules/assistant/service';
import type { SessionUser } from '@/server/auth';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  MemoryStorage,
  makeAi,
  seedGuide,
  seedProject,
  seedUpload,
  seedUser,
} from '../../assistant/helpers';
import { baseAnswer, runAnswerJob, sendAsk } from './helpers';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-assistant-senior-http-secret-0123456789abcd';

function makeSessionUser(
  id: string,
  locale: 'en' | 'ar' = 'en',
): SessionUser {
  return {
    id,
    email: `${id}@example.com`,
    name: 'Senior Assistant Route User',
    role: 'user',
    locale,
    profile: {
      userId: id,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale,
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date('2026-12-14T00:00:00.000Z'),
      onboardedAt: new Date('2026-12-14T00:00:00.000Z'),
      planId: 'free',
    },
  };
}

function request(
  method: 'GET' | 'POST',
  requestPath: string,
  body?: unknown,
  options: { origin?: string | null } = {},
): Request {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-locale': 'en',
  };
  if (options.origin !== null) {
    headers.Origin = options.origin ?? ORIGIN;
  }
  return new Request(`${ORIGIN}${requestPath}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function context(params: Record<string, string>) {
  return { params: Promise.resolve(params) };
}

describe('senior assistant HTTP edge cases', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;
  let storage: MemoryStorage;
  let currentSession: SessionUser | null;

  beforeAll(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = ORIGIN;
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    db = await createTestDb();
  });

  beforeEach(async () => {
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    setAssistantJobDepsForTests(null);
    await db.delete(schema.user);
    storage = new MemoryStorage();
    currentSession = null;
  });

  afterEach(() => {
    setAssistantJobDepsForTests(null);
    clearScripts();
    clearJobsRegistryForTests();
    resetAiForTests();
  });

  afterAll(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  function makeRoutes(ai = makeAi(() => baseAnswer()).ai) {
    return {
      GET: createAssistantGetRoute({
        db,
        storage,
        getSession: async () => currentSession,
      }),
      POST: createAssistantPostRoute({
        db,
        storage,
        ai,
        getSession: async () => currentSession,
      }),
    };
  }

  it('requires sign-in and rejects a cross-origin POST', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const { GET, POST } = makeRoutes();
    const getResponse = await GET(
      request('GET', `/api/projects/${projectId}/assistant`),
      context({ id: projectId }),
    );
    expect(getResponse.status).toBe(401);
    const postResponse = await POST(
      request('POST', `/api/projects/${projectId}/assistant`, {
        action: 'ask',
        text: 'Hello',
      }),
      context({ id: projectId }),
    );
    expect(postResponse.status).toBe(401);

    currentSession = makeSessionUser(userId);
    const crossOrigin = await POST(
      request(
        'POST',
        `/api/projects/${projectId}/assistant`,
        { action: 'ask', text: 'Hello' },
        { origin: 'https://evil.example' },
      ),
      context({ id: projectId }),
    );
    expect(crossOrigin.status).toBe(403);
  });

  it('answers 404 for every action on another user project', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const projectA = await seedProject(db, userA);
    const guideA = await seedGuide(db, projectA);
    const uploadA = await seedUpload(db, storage, userA);
    const { ai } = makeAi(() => baseAnswer());
    const sent = await sendAsk(
      db,
      storage,
      userA,
      projectA,
      'What should I check now?',
      guideA.id,
      'fit_cartridge',
      ai,
    );
    const answer = await runAnswerJob(
      db,
      userA,
      projectA,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guideA.id,
    );
    const routes = makeRoutes(ai);
    currentSession = makeSessionUser(userB);
    const path = `/api/projects/${projectA}/assistant`;
    const responses = [
      await routes.GET(
        request('GET', path),
        context({ id: projectA }),
      ),
      await routes.POST(
        request('POST', path, { action: 'ask', text: 'Show me anything' }),
        context({ id: projectA }),
      ),
      await routes.POST(
        request('POST', path, {
          action: 'check',
          text: 'Check this',
          uploadIds: [uploadA],
        }),
        context({ id: projectA }),
      ),
      await routes.POST(
        request('POST', path, {
          action: 'feedback',
          messageId: answer.id,
          helpful: true,
        }),
        context({ id: projectA }),
      ),
      await routes.POST(
        request('POST', path, {
          action: 'add_to_guide',
          messageId: answer.id,
          kind: 'extra_step',
        }),
        context({ id: projectA }),
      ),
    ];
    for (const response of responses) {
      expect(response.status).toBe(404);
    }
    const guideRows = await db
      .select()
      .from(schema.guides)
      .where(eq(schema.guides.projectId, projectA));
    expect(guideRows).toHaveLength(1);
    const jobRows = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.projectId, projectA));
    expect(jobRows.filter((row) => row.userId === userB)).toEqual([]);
  });

  it('returns the owner conversation from GET', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    currentSession = makeSessionUser(userId);
    const { GET } = makeRoutes();
    const response = await GET(
      request('GET', `/api/projects/${projectId}/assistant`),
      context({ id: projectId }),
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      conversation: { id: string; projectId: string; messages: unknown[] };
    };
    expect(body.conversation.projectId).toBe(projectId);
    expect(body.conversation.messages).toEqual([]);
  });

  it('queues an answer job from POST ask', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    currentSession = makeSessionUser(userId);
    const { POST } = makeRoutes();
    const path = `/api/projects/${projectId}/assistant`;
    const response = await POST(
      request('POST', path, {
        action: 'ask',
        text: 'What should I check now?',
        stepKey: 'fit_cartridge',
        guideId: guide.id,
      }),
      context({ id: projectId }),
    );
    expect(response.status).toBe(202);
    const body = (await response.json()) as {
      jobId: string | null;
      message: { id: string; role: string; text: string };
    };
    expect(typeof body.jobId).toBe('string');
    expect(body.message.role).toBe('user');
    expect(body.message.text).toBe('What should I check now?');
    const jobRows = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.projectId, projectId));
    expect(jobRows).toHaveLength(1);
    expect(jobRows[0]?.type).toBe('assistant.answer');
    expect(jobRows[0]?.status).toBe('queued');
  });

  it('requires an image for check and queues a check job with one', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const imageId = await seedUpload(db, storage, userId);
    const documentId = await seedUpload(db, storage, userId, {
      kind: 'document',
    });
    currentSession = makeSessionUser(userId);
    const { POST } = makeRoutes();
    const path = `/api/projects/${projectId}/assistant`;
    const noPhoto = await POST(
      request('POST', path, { action: 'check', text: 'Check this' }),
      context({ id: projectId }),
    );
    expect(noPhoto.status).toBe(400);
    const documentOnly = await POST(
      request('POST', path, {
        action: 'check',
        text: 'Check this',
        uploadIds: [documentId],
      }),
      context({ id: projectId }),
    );
    expect(documentOnly.status).toBe(400);
    const withPhoto = await POST(
      request('POST', path, {
        action: 'check',
        text: 'Check this',
        uploadIds: [imageId],
        stepKey: 'fit_cartridge',
        guideId: guide.id,
      }),
      context({ id: projectId }),
    );
    expect(withPhoto.status).toBe(202);
    const body = (await withPhoto.json()) as { jobId: string | null };
    expect(typeof body.jobId).toBe('string');
    const jobRows = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.projectId, projectId));
    expect(jobRows).toHaveLength(1);
    expect(jobRows[0]?.type).toBe('assistant.check');
  });

  it('treats a photo-only POST without an action as a check', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const imageId = await seedUpload(db, storage, userId);
    currentSession = makeSessionUser(userId);
    const { POST } = makeRoutes();
    const response = await POST(
      request('POST', `/api/projects/${projectId}/assistant`, {
        uploadIds: [imageId],
        stepKey: 'fit_cartridge',
        guideId: guide.id,
      }),
      context({ id: projectId }),
    );
    expect(response.status).toBe(202);
    const jobRows = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.projectId, projectId));
    expect(jobRows).toHaveLength(1);
    expect(jobRows[0]?.type).toBe('assistant.check');
  });

  it('validates feedback and adds a message to the guide through POST', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const { ai } = makeAi(() => baseAnswer());
    const sent = await sendAsk(
      db,
      storage,
      userId,
      projectId,
      'The cartridge will not seat.',
      guide.id,
      'fit_cartridge',
      ai,
    );
    const answer = await runAnswerJob(
      db,
      userId,
      projectId,
      sent.message.conversationId,
      sent.message.id,
      { db, ai, storage },
      guide.id,
    );
    currentSession = makeSessionUser(userId);
    const { POST } = makeRoutes(ai);
    const path = `/api/projects/${projectId}/assistant`;
    const missingHelpful = await POST(
      request('POST', path, {
        action: 'feedback',
        messageId: answer.id,
      }),
      context({ id: projectId }),
    );
    expect(missingHelpful.status).toBe(400);
    const feedback = await POST(
      request('POST', path, {
        action: 'feedback',
        messageId: answer.id,
        helpful: true,
      }),
      context({ id: projectId }),
    );
    expect(feedback.status).toBe(200);
    const feedbackBody = (await feedback.json()) as { ok: boolean };
    expect(feedbackBody.ok).toBe(true);

    const added = await POST(
      request('POST', path, {
        action: 'add_to_guide',
        messageId: answer.id,
        kind: 'extra_step',
      }),
      context({ id: projectId }),
    );
    expect(added.status).toBe(201);
    const addedBody = (await added.json()) as {
      alreadyAdded: boolean;
      guideId: string;
      version: number;
    };
    expect(addedBody.alreadyAdded).toBe(false);
    expect(addedBody.version).toBe(2);
    const addedAgain = await POST(
      request('POST', path, {
        action: 'add_to_guide',
        messageId: answer.id,
        kind: 'extra_step',
      }),
      context({ id: projectId }),
    );
    expect(addedAgain.status).toBe(201);
    const addedAgainBody = (await addedAgain.json()) as {
      alreadyAdded: boolean;
      guideId: string;
    };
    expect(addedAgainBody.alreadyAdded).toBe(true);
    expect(addedAgainBody.guideId).toBe(addedBody.guideId);
  });

  it('rejects empty and overly long text in POST bodies', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    currentSession = makeSessionUser(userId);
    const { POST } = makeRoutes();
    const path = `/api/projects/${projectId}/assistant`;
    const empty = await POST(
      request('POST', path, { action: 'ask', text: '   ' }),
      context({ id: projectId }),
    );
    expect(empty.status).toBe(400);
    const tooLong = await POST(
      request('POST', path, { action: 'ask', text: 'x'.repeat(4001) }),
      context({ id: projectId }),
    );
    expect(tooLong.status).toBe(400);
  });
});
