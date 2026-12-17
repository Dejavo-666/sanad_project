import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { createProject } from '@/modules/projects/service';
import {
  assessRisk,
  getRisk,
  getSafetyChecklist,
  isSafetyConfirmed,
  setSafetyChecklistItem,
} from '@/modules/safety/service';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
} from '@/server/ai';

const TEST_SECRET = 'sanad-safety-unit-test-secret-0123456789abcdef';

async function seedUser(db: Db): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Safety User',
    email: `safety-${userId.slice(0, 8)}@example.com`,
  });
  return userId;
}

describe('safety service', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };

  let db: Db;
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
    db = await createTestDb();
    userId = await seedUser(db);
  });

  afterEach(() => {
    clearScripts();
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

  it('keeps gas work at professional_only even when the AI answers low', async () => {
    const project = await createProject(
      userId,
      { goal: 'Smell of gas from the gas pipe under the sink', kind: 'repair' },
      { db },
    );
    registerScript('safety.assess', () => ({
      level: 'low',
      hazards: ['Gas leak'],
      missingInformation: [],
      ruleIds: [],
    }));

    const assessment = await assessRisk(project, null, null, { db });
    expect(assessment.level).toBe('professional_only');
    expect(assessment.ruleLevel).toBe('professional_only');
    expect(assessment.aiLevel).toBe('low');
    expect(assessment.reasons.some((reason) => reason.ruleId === 'gas_systems')).toBe(true);
    expect(assessment.professional).not.toBeNull();

    const saved = await getRisk(project.id, db);
    expect(saved?.level).toBe('professional_only');
    expect(await isSafetyConfirmed(project.id, db)).toBe(false);
  });

  it('lets an AI opinion raise the level or suggest a rule that did not match a word', async () => {
    const project = await createProject(
      userId,
      { goal: 'Do a small job in the garage', kind: 'repair' },
      { db },
    );
    registerScript('safety.assess', () => ({
      level: 'high',
      hazards: [
        {
          title: 'Hidden fuel vapour',
          whatToDo: 'Ventilate and remove ignition sources',
          professional: 'Qualified mechanic',
        },
      ],
      missingInformation: ['What is stored nearby?'],
      ruleIds: ['gas_systems'],
    }));

    const assessment = await assessRisk(project, null, null, { db });
    expect(assessment.level).toBe('professional_only');
    expect(assessment.aiLevel).toBe('high');
    expect(assessment.ruleIds).toContain('gas_systems');
    expect(assessment.hazards.some((hazard) => hazard.source === 'ai')).toBe(true);
    expect(assessment.missingInformation).toContain('What is stored nearby?');
  });

  it('falls back to at least caution when the AI is unavailable', async () => {
    process.env.AI_PROVIDER = 'gemini';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    resetAiForTests();

    const project = await createProject(
      userId,
      { goal: 'Paint a small wooden birdhouse', kind: 'create' },
      { db },
    );
    const assessment = await assessRisk(project, null, null, { db });
    expect(assessment.aiAvailable).toBe(false);
    expect(assessment.level).toBe('caution');
  });

  it('stores safety checklist items for high risk and confirms only when all are checked', async () => {
    const project = await createProject(
      userId,
      { goal: 'Replace the front brake pads on my car', kind: 'repair' },
      { db },
    );
    registerScript('safety.assess', () => ({
      level: 'low',
      hazards: [],
      missingInformation: [],
      ruleIds: [],
    }));

    const assessment = await assessRisk(project, null, null, { db });
    expect(assessment.level).toBe('high');
    expect(assessment.requirements.length).toBeGreaterThan(0);

    const checklist = await getSafetyChecklist(project.id, db);
    expect(checklist.length).toBe(assessment.requirements.length);
    expect(await isSafetyConfirmed(project.id, db)).toBe(false);

    const first = checklist[0]!;
    await setSafetyChecklistItem(project.id, first.itemKey, true, db);
    expect(await isSafetyConfirmed(project.id, db)).toBe(false);

    for (const item of checklist) {
      await setSafetyChecklistItem(project.id, item.itemKey, true, db);
    }
    expect(await isSafetyConfirmed(project.id, db)).toBe(true);

    const rows = await db.select().from(schema.checklistItems);
    expect(rows.every((row) => row.kind === 'safety')).toBe(true);
  });
});
