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
  setScriptFailure,
} from '@/server/ai';

const TEST_SECRET = 'sanad-senior-safety-service-secret-0123456789abcdef';

async function seedUser(db: Db): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Senior Safety User',
    email: `senior-safety-${userId.slice(0, 8)}@example.com`,
  });
  return userId;
}

describe('senior safety service edge cases', () => {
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

  it('keeps brakes at high even when the AI answers low', async () => {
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
    expect(assessment.ruleLevel).toBe('high');
    expect(assessment.aiLevel).toBe('low');
  });

  it('keeps an Arabic gas job at professional_only when the AI answers low', async () => {
    const project = await createProject(
      userId,
      { goal: 'تسريب في أنبوب الغاز قرب الطباخ', kind: 'repair' },
      { db },
    );
    registerScript('safety.assess', () => ({
      level: 'low',
      hazards: [],
      missingInformation: [],
      ruleIds: [],
    }));

    const assessment = await assessRisk(project, null, null, { db });
    expect(assessment.level).toBe('professional_only');
    expect(await isSafetyConfirmed(project.id, db)).toBe(false);
    expect(await getSafetyChecklist(project.id, db)).toEqual([]);
  });

  it('falls back to the rules and at least caution when the AI call throws', async () => {
    const project = await createProject(
      userId,
      { goal: 'Tidy the wooden shelf', kind: 'repair' },
      { db },
    );
    setScriptFailure('safety.assess', 'ai_failed');

    const assessment = await assessRisk(project, null, null, { db });
    expect(assessment.aiAvailable).toBe(false);
    expect(assessment.level).toBe('caution');
    expect(
      assessment.reasons.some((reason) => reason.code === 'fallback:caution'),
    ).toBe(true);
  });

  it('falls back when the AI returns a malformed safety level', async () => {
    const project = await createProject(
      userId,
      { goal: 'Tidy the wooden shelf', kind: 'repair' },
      { db },
    );
    registerScript('safety.assess', () => ({
      level: 'very_dangerous',
      hazards: [],
      missingInformation: [],
      ruleIds: [],
    }));

    const assessment = await assessRisk(project, null, null, { db });
    expect(assessment.aiAvailable).toBe(false);
    expect(assessment.level).toBe('caution');
  });

  it('includes extraText in the fixed rule check', async () => {
    const project = await createProject(
      userId,
      { goal: 'Tidy the garage', kind: 'repair' },
      { db },
    );
    registerScript('safety.assess', () => ({
      level: 'low',
      hazards: [],
      missingInformation: [],
      ruleIds: [],
    }));

    const assessment = await assessRisk(
      project,
      null,
      'It smells like rotten eggs near the cooker',
      { db },
    );
    expect(assessment.level).toBe('professional_only');
  });

  it('includes nested product text in the fixed rule check', async () => {
    const project = await createProject(
      userId,
      { goal: 'Tidy the garage', kind: 'repair' },
      { db },
    );
    registerScript('safety.assess', () => ({
      level: 'low',
      hazards: [],
      missingInformation: [],
      ruleIds: [],
    }));

    const assessment = await assessRisk(
      project,
      { name: 'Gas water heater', model: 'JX-20' },
      null,
      { db },
    );
    expect(assessment.level).toBe('professional_only');
  });

  it('normalises string hazards, missing information and rule ids from the AI', async () => {
    const project = await createProject(
      userId,
      { goal: 'Tidy the garage', kind: 'repair' },
      { db },
    );
    registerScript('safety.assess', () => ({
      level: 'high',
      hazards: ['Loose live wire behind the shelf'],
      missingInformation: 'Whether the power is off',
      ruleIds: 'gas_systems',
    }));

    const assessment = await assessRisk(project, null, null, { db });
    expect(assessment.level).toBe('professional_only');
    expect(assessment.missingInformation).toContain('Whether the power is off');
    expect(
      assessment.hazards.some(
        (hazard) =>
          hazard.source === 'ai' &&
          hazard.title.en === 'Loose live wire behind the shelf',
      ),
    ).toBe(true);
  });

  it('does not lower a high rule because the AI suggests an unknown rule id', async () => {
    const project = await createProject(
      userId,
      { goal: 'Replace the front brake pads on my car', kind: 'repair' },
      { db },
    );
    registerScript('safety.assess', () => ({
      level: 'low',
      hazards: [],
      missingInformation: [],
      ruleIds: ['no_such_rule'],
    }));

    const assessment = await assessRisk(project, null, null, { db });
    expect(assessment.level).toBe('high');
    expect(assessment.matchedRuleIds).toContain('brakes');
  });

  it('preserves checked safety items when the same high assessment runs again', async () => {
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

    await assessRisk(project, null, null, { db });
    const checklist = await getSafetyChecklist(project.id, db);
    for (const item of checklist) {
      await setSafetyChecklistItem(project.id, item.itemKey, true, db);
    }
    expect(await isSafetyConfirmed(project.id, db)).toBe(true);

    await assessRisk(project, null, null, { db });
    expect(await isSafetyConfirmed(project.id, db)).toBe(true);
  });

  it('rejects an unknown checklist item key with not_found', async () => {
    const project = await createProject(
      userId,
      { goal: 'Replace the front brake pads on my car', kind: 'repair' },
      { db },
    );
    await expect(
      setSafetyChecklistItem(project.id, 'safety:missing:0', true, db),
    ).rejects.toMatchObject({ code: 'not_found' });
  });

  it('returns null for an unseen risk and 404 for a missing project id', async () => {
    const project = await createProject(
      userId,
      { goal: 'Tidy the wooden shelf', kind: 'repair' },
      { db },
    );
    expect(await getRisk(project.id, db)).toBeNull();
    expect(await isSafetyConfirmed(project.id, db)).toBe(false);
    await expect(
      assessRisk('00000000-0000-0000-0000-000000000000', null, null, { db }),
    ).rejects.toMatchObject({ code: 'not_found' });
  });
});
