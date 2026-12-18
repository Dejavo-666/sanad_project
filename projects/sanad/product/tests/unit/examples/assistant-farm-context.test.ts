import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { loadAssistantContext } from '@/modules/assistant/service';
import { designAllowedNumbers, saveFarmDesign } from '@/modules/farm/service';
import { createProject } from '@/modules/projects/service';
import { makeAi, MemoryStorage, seedProject, seedUser } from '../assistant/helpers';

const TEST_SECRET = 'sanad-assistant-farm-context-secret-0123456789abcdef';

const FARM_INPUT = {
  lengthM: 100,
  widthM: 50,
  waterSource: 'well',
  availableFlowM3h: 5,
  waterQuality: 'good',
  cropId: 'olives',
  soilTexture: 'loam',
  method: 'auto',
  hoursAvailablePerDay: 10,
  etoAssumption: 'mild',
};

describe('assistant context with a farm design', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;

  beforeAll(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    db = await createTestDb();
  });

  beforeEach(async () => {
    resetEnvForTests();
    await db.delete(schema.user);
  });

  afterAll(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  it('gives the assistant the saved design and its numbers as calculated', async () => {
    const userId = await seedUser(db);
    const project = await createProject(
      userId,
      {
        goal: 'Plan drip irrigation for a small olive grove fed from a well.',
        kind: 'grow',
        categorySlug: 'agriculture',
      },
      { db },
    );
    const design = await saveFarmDesign(userId, project.id, FARM_INPUT, {
      db,
      skipSafetyCheck: true,
    });
    expect(design.result.ok).toBe(true);

    const { ai } = makeAi(() => ({}));
    const context = await loadAssistantContext(
      userId,
      project.id,
      { question: 'How long should I run each zone?' },
      { db, ai, storage: new MemoryStorage() },
    );

    expect(context.farmDesignText.length).toBeGreaterThan(0);
    expect(context.text).toContain('3a. Calculated farm design');
    const calculated = context.allowedNumbers.filter(
      (entry) => entry.source === 'calculated',
    );
    expect(calculated.length).toBeGreaterThan(0);
    const designNumbers = designAllowedNumbers(design);
    expect(designNumbers.length).toBeGreaterThan(0);
    for (const entry of designNumbers.slice(0, 5)) {
      expect(
        context.allowedNumbers.some((allowed) => allowed.value === entry.value),
      ).toBe(true);
    }
    const keys = context.allowedNumbers.map((entry) => `${entry.unit}:${entry.value}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('adds no farm design section for a project without one', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const { ai } = makeAi(() => ({}));
    const context = await loadAssistantContext(
      userId,
      projectId,
      { question: 'Which way does the cartridge go?' },
      { db, ai, storage: new MemoryStorage() },
    );
    expect(context.farmDesignText).toBe('');
    expect(context.text).not.toContain('3a. Calculated farm design');
    expect(context.allowedNumbers.some((entry) => entry.source === 'calculated')).toBe(
      false,
    );
  });
});
