import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { registerExpertJobs } from '@/modules/expert/jobs';
import {
  createConversation,
  getConversation,
  runExpertAnswerJob,
  sendMessage,
} from '@/modules/expert/service';
import type { ExpertAnswer } from '@/modules/expert/types';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
} from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  LocalStorage,
  resetStorageForTests,
  setStorageForTests,
} from '@/server/storage';

const TEST_SECRET = 'sanad-senior-expert-safety-secret-0123456789abcdef';

async function seedUser(db: Db): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Senior Expert Safety User',
    email: `senior-expert-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    country: 'JO',
    city: 'Amman',
    locale: 'en',
    units: 'metric',
    experience: 'beginner',
    adultConfirmedAt: new Date(),
    onboardedAt: new Date(),
  });
  return userId;
}

function makeAnswer(safety: ExpertAnswer['safety']): ExpertAnswer {
  return {
    answer:
      'Keep clear of the area and follow the safety instructions before doing anything else.',
    nextStep: 'Make the area safe and contact the right professional.',
    identified: [],
    askFor: [],
    safety,
    suggestProject: null,
    followUps: [],
  };
}

describe('senior expert conversation safety floor', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
  let tempFilesDir: string;
  let storage: LocalStorage;
  let userId: string;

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
    db = await createTestDb();
    tempFilesDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanad-senior-expert-'));
    storage = new LocalStorage(tempFilesDir);
    setStorageForTests(storage);
    userId = await seedUser(db);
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

  async function runConversation(
    text: string,
    locale: 'en' | 'ar',
  ): Promise<{
    assistant: Extract<
      Awaited<ReturnType<typeof getConversation>>['messages'][number],
      { role: 'assistant' }
    > | undefined;
    systemPrompt: string;
  }> {
    let capturedSystem = '';
    registerScript('expert.answer', (input) => {
      capturedSystem = input.system ?? '';
      return makeAnswer({
        level: 'low',
        message: '',
        stopNow: false,
      });
    });

    const conv = await createConversation(userId, {}, { db });
    const { message, jobId } = await sendMessage(
      userId,
      conv.id,
      { text, locale },
      { db, storage },
    );
    await runExpertAnswerJob(
      { conversationId: conv.id, messageId: message.id, locale },
      { jobId, userId, setProgress: async () => {} },
      { db, storage },
    );
    const detail = await getConversation(userId, conv.id, { db });
    const assistant = detail.messages.find((item) => item.role === 'assistant');
    return {
      assistant: assistant?.role === 'assistant' ? assistant : undefined,
      systemPrompt: capturedSystem,
    };
  }

  it('forces a gas answer to professional_only with stopNow even if the AI says low', async () => {
    const { assistant } = await runConversation(
      'I smell gas from the gas pipe under the sink',
      'en',
    );
    expect(assistant).toBeDefined();
    expect(assistant?.answer.safety.level).toBe('professional_only');
    expect(assistant?.answer.safety.stopNow).toBe(true);
    expect(assistant?.answer.safety.message.length).toBeGreaterThan(0);
  });

  it('tells the model to explain only and not give repair steps for professional_only', async () => {
    const { systemPrompt } = await runConversation(
      'I smell gas from the gas pipe under the sink',
      'en',
    );
    expect(systemPrompt).toContain('PROFESSIONAL_ONLY');
    expect(systemPrompt).toMatch(/do not provide repair steps/i);
    expect(systemPrompt).toMatch(/classified it as "professional_only"/i);
  });

  it('forces a brake answer to high and adds the high-risk prompt instruction', async () => {
    const { assistant, systemPrompt } = await runConversation(
      'Replace the front brake pads on my car',
      'en',
    );
    expect(assistant?.answer.safety.level).toBe('high');
    expect(systemPrompt).toContain('HIGH_RISK');
  });

  it('forces an indirect gas smell message to professional_only', async () => {
    const { assistant } = await runConversation(
      'It smells like rotten eggs near the cooker',
      'en',
    );
    expect(assistant?.answer.safety.level).toBe('professional_only');
    expect(assistant?.answer.safety.stopNow).toBe(true);
  });

  it('uses Arabic for the generated professional_only safety message in an Arabic conversation', async () => {
    const { assistant } = await runConversation(
      'أشم رائحة غاز في المطبخ',
      'ar',
    );
    expect(assistant?.answer.safety.level).toBe('professional_only');
    expect(assistant?.answer.safety.stopNow).toBe(true);
    expect(assistant?.answer.safety.message).toMatch(/[\u0600-\u06FF]/);
  });

  it('lets an AI answer raise a safe message to high', async () => {
    const conv = await createConversation(userId, {}, { db });
    registerScript('expert.answer', () =>
      makeAnswer({
        level: 'high',
        message: 'Stop and make the area safe first.',
        stopNow: true,
      }),
    );
    const { message, jobId } = await sendMessage(
      userId,
      conv.id,
      { text: 'Tidy the wooden shelf', locale: 'en' },
      { db, storage },
    );
    await runExpertAnswerJob(
      { conversationId: conv.id, messageId: message.id, locale: 'en' },
      { jobId, userId, setProgress: async () => {} },
      { db, storage },
    );
    const detail = await getConversation(userId, conv.id, { db });
    const assistant = detail.messages.find((item) => item.role === 'assistant');
    expect(assistant?.role).toBe('assistant');
    if (assistant?.role === 'assistant') {
      expect(assistant.answer.safety.level).toBe('high');
      expect(assistant.answer.safety.stopNow).toBe(true);
    }
  });
});
