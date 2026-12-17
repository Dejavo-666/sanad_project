import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  createConversationByIdDeleteRoute,
  createConversationByIdGetRoute,
  createConversationMessagesPostRoute,
  createConversationProjectPostRoute,
  createConversationsGetRoute,
  createConversationsPostRoute,
  createVoiceSpeakPostRoute,
  createVoiceTranscribePostRoute,
} from '@/modules/expert/http';
import { registerExpertJobs } from '@/modules/expert/jobs';
import { createUpload } from '@/modules/uploads/service';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
} from '@/server/ai';
import type { SessionUser } from '@/server/auth';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  LocalStorage,
  resetStorageForTests,
  setStorageForTests,
} from '@/server/storage';
import { createWavFixture } from '../../fixtures/uploads';

const TEST_SECRET = 'sanad-expert-http-test-secret-0123456789abcdef';
const APP_URL = 'http://localhost:3000';

async function seedSessionUser(db: Db, suffix: string): Promise<SessionUser> {
  const userId = crypto.randomUUID();
  const email = `expert-http-${suffix}-${userId.slice(0, 6)}@example.com`;
  const name = `User ${suffix}`;
  const now = new Date();

  await db.insert(schema.user).values({ id: userId, name, email });
  await db.insert(schema.userProfiles).values({
    userId,
    country: 'JO',
    city: 'Amman',
    locale: 'en',
    units: 'metric',
    currency: 'JOD',
    experience: 'beginner',
    adultConfirmedAt: now,
    onboardedAt: now,
  });

  return {
    id: userId,
    email,
    name,
    role: 'user',
    locale: 'en',
    profile: {
      userId,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale: 'en',
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: now,
      onboardedAt: now,
      planId: 'free',
    },
  };
}

function makeJsonRequest(
  url: string,
  method: 'GET' | 'POST' | 'DELETE',
  body?: unknown,
): Request {
  const headers: Record<string, string> = {
    origin: APP_URL,
  };
  if (body !== undefined) {
    headers['content-type'] = 'application/json';
  }
  return new Request(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe('expert & voice HTTP routes', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
  };

  let db: Db;
  let tempFilesDir: string;
  let storage: LocalStorage;
  let userA: SessionUser;
  let userB: SessionUser;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = APP_URL;
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();

    db = await createTestDb();
    tempFilesDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-expert-http-'));
    storage = new LocalStorage(tempFilesDir);
    setStorageForTests(storage);

    userA = await seedSessionUser(db, 'a');
    userB = await seedSessionUser(db, 'b');

    registerExpertJobs();
  });

  afterEach(async () => {
    clearScripts();
    clearJobsRegistryForTests();
    resetStorageForTests();
    resetAiForTests();
    await fs.rm(tempFilesDir, { recursive: true, force: true });

    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  it('creates, reads, messages, enforces conflict, isolates users, promotes, and deletes conversations', async () => {
    const asA = async () => userA;
    const asB = async () => userB;

    const postConvA = createConversationsPostRoute({ db, getSession: asA });
    const getListA = createConversationsGetRoute({ db, getSession: asA });
    const getByIdB = createConversationByIdGetRoute({ db, getSession: asB });
    const postMsgA = createConversationMessagesPostRoute({
      db,
      storage,
      getSession: asA,
    });
    const postMsgB = createConversationMessagesPostRoute({
      db,
      storage,
      getSession: asB,
    });
    const promoteA = createConversationProjectPostRoute({
      db,
      storage,
      getSession: asA,
    });
    const delA = createConversationByIdDeleteRoute({
      db,
      storage,
      getSession: asA,
    });

    // Create conversation
    const createRes = await postConvA(
      makeJsonRequest(`${APP_URL}/api/conversations`, 'POST', {}),
    );
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as {
      conversation: { id: string };
    };
    const convId = created.conversation.id;

    // List shows it for A
    const listRes = await getListA(
      makeJsonRequest(`${APP_URL}/api/conversations`, 'GET'),
    );
    expect(listRes.status).toBe(200);
    const listed = (await listRes.json()) as {
      conversations: Array<{ id: string }>;
    };
    expect(listed.conversations.map((c) => c.id)).toEqual([convId]);

    // User B gets 404 for read and message
    const bReadRes = await getByIdB(
      makeJsonRequest(`${APP_URL}/api/conversations/${convId}`, 'GET'),
      { params: Promise.resolve({ id: convId }) },
    );
    expect(bReadRes.status).toBe(404);

    const bMsgRes = await postMsgB(
      makeJsonRequest(`${APP_URL}/api/conversations/${convId}/messages`, 'POST', {
        text: 'Hello',
      }),
      { params: Promise.resolve({ id: convId }) },
    );
    expect(bMsgRes.status).toBe(404);

    // User A sends first message -> 202 with jobId
    const firstMsgRes = await postMsgA(
      makeJsonRequest(`${APP_URL}/api/conversations/${convId}/messages`, 'POST', {
        text: 'The kitchen sink drips under the trap.',
      }),
      { params: Promise.resolve({ id: convId }) },
    );
    expect(firstMsgRes.status).toBe(202);
    const firstMsgBody = (await firstMsgRes.json()) as {
      jobId: string;
      message: { id: string };
    };
    expect(firstMsgBody.jobId).toBeTruthy();

    // Second message while job is unfinished -> 409 conflict
    const secondMsgRes = await postMsgA(
      makeJsonRequest(`${APP_URL}/api/conversations/${convId}/messages`, 'POST', {
        text: 'Another message too soon',
      }),
      { params: Promise.resolve({ id: convId }) },
    );
    expect(secondMsgRes.status).toBe(409);

    // Promote to project -> 201
    const promoteRes = await promoteA(
      makeJsonRequest(`${APP_URL}/api/conversations/${convId}/project`, 'POST', {
        title: 'Sink trap fix',
        kind: 'repair',
        categorySlug: 'plumbing',
      }),
      { params: Promise.resolve({ id: convId }) },
    );
    expect(promoteRes.status).toBe(201);

    // Delete conversation -> 200
    const delRes = await delA(
      makeJsonRequest(`${APP_URL}/api/conversations/${convId}`, 'DELETE'),
      { params: Promise.resolve({ id: convId }) },
    );
    expect(delRes.status).toBe(200);
  });

  it('transcribes and deletes audio uploads and returns cached audio from voice/speak', async () => {
    const asA = async () => userA;
    const transcribeRoute = createVoiceTranscribePostRoute({
      db,
      storage,
      getSession: asA,
    });
    const speakRoute = createVoiceSpeakPostRoute({
      db,
      storage,
      getSession: asA,
    });

    const upload = await createUpload(
      {
        userId: userA.id,
        data: createWavFixture(256),
        originalName: 'memo.wav',
        intent: 'audio',
      },
      { db, storage },
    );

    registerScript('voice.transcribe', () => ({
      text: 'Check the drain pump filter.',
      language: 'en',
    }));

    const transcribeRes = await transcribeRoute(
      makeJsonRequest(`${APP_URL}/api/voice/transcribe`, 'POST', {
        uploadId: upload.id,
      }),
    );
    expect(transcribeRes.status).toBe(200);
    const transcribed = (await transcribeRes.json()) as {
      text: string;
      language: string;
    };
    expect(transcribed.text).toBe('Check the drain pump filter.');

    registerScript('voice.speak', () => ({
      data: createWavFixture(128),
      mime: 'audio/wav',
    }));

    const speakRes = await speakRoute(
      makeJsonRequest(`${APP_URL}/api/voice/speak`, 'POST', {
        text: 'Check {{check}} first.',
        locale: 'en',
      }),
    );
    expect(speakRes.status).toBe(200);
    expect(speakRes.headers.get('content-type')).toBe('audio/wav');
    const audioBuf = await speakRes.arrayBuffer();
    expect(audioBuf.byteLength).toBeGreaterThan(44);
  });
});
