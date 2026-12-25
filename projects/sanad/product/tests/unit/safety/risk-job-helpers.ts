import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, expect } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { AppError } from '@/lib/errors';
import { confirmIdentification } from '@/modules/identification/service';
import { updateProject } from '@/modules/projects/service';
import { getSafetyChecklist, setSafetyChecklistItem } from '@/modules/safety/service';
import { clearScripts, registerScript, resetAiForTests, type Ai } from '@/server/ai';
import {
  applyTestEnv,
  makeStubAi,
  seedProjectRow,
  seedUserRow,
} from '../senior/28-hardening/helpers';

// Shared by the tests of "the safety level follows what the job is now".

export type Level = 'low' | 'caution' | 'high' | 'professional_only';

export const NO_HEAT = {
  title: 'It gives no heat',
  goal: 'It gives no heat since yesterday evening and I want to repair it myself',
};
export const SHELF = {
  title: 'Put up a picture shelf',
  goal: 'I want to put a small picture shelf on the living room wall above the sofa',
};
export const GAS_LEAK = {
  title: 'Replace the gas pipe',
  goal: 'There is a gas leak behind the cooker and I want to replace the gas pipe myself',
};
export const BRAKES = {
  title: 'Replace the front brake pads',
  goal: 'The brakes of my car squeal and I want to replace the front brake pads',
};
export const DEEP_WELL = {
  lengthM: 100,
  widthM: 50,
  waterSource: 'deep_well',
  availableFlowM3h: 5,
  cropId: 'olives',
  hoursAvailablePerDay: 10,
  etoAssumption: 'mild',
};

export function fixture(name: string): unknown {
  return JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'tests', 'fixtures', name), 'utf8'),
  ) as unknown;
}

/**
 * Call it inside a describe: every test then gets its own database, person and
 * scripted AI. `current` gives the database and the person of the running test.
 */
export function setUpRiskJobTests() {
  let db: Db;
  let userId: string;
  let restoreEnv: () => void = () => {};

  beforeEach(async () => {
    restoreEnv = applyTestEnv();
    resetAiForTests();
    clearScripts();
    db = await createTestDb();
    userId = await seedUserRow(db);
  });

  afterEach(() => {
    clearScripts();
    resetAiForTests();
    restoreEnv();
  });

  /** Other settings for the rest of this test. */
  function useEnv(env: Parameters<typeof applyTestEnv>[0]): void {
    restoreEnv();
    restoreEnv = applyTestEnv(env);
  }

  const answering = (level: Level, hazard?: string): Ai =>
    makeStubAi({
      generate: async () => ({
        level,
        hazards: hazard
          ? [{ title: hazard, why: hazard, whatToDo: 'Stop and look first.' }]
          : [],
        missingInformation: [],
        ruleIds: [],
      }),
    }).ai;

  /** An AI whose answer (or failure) the test lets through by hand. */
  function slowAi(): {
    ai: Ai;
    started: () => Promise<void>;
    calls: () => number;
    answer: (level: Level) => void;
    fail: () => void;
  } {
    let resolveIt: (value: unknown) => void = () => {};
    let rejectIt: (error: unknown) => void = () => {};
    const stub = makeStubAi({
      generate: () =>
        new Promise((resolve, reject) => {
          resolveIt = resolve;
          rejectIt = reject;
        }),
    });
    const started = async (count = 1) => {
      while (stub.stats.generateCalls < count) {
        await new Promise((resolve) => setTimeout(resolve, 5));
      }
    };
    return {
      ai: stub.ai,
      started: () => started(),
      calls: () => stub.stats.generateCalls,
      answer: (level) => resolveIt({ level, hazards: [], missingInformation: [], ruleIds: [] }),
      fail: () => rejectIt(new AppError('ai_failed', 502)),
    };
  }

  /** The scripted AI answers this level for every safety check; returns the count. */
  function scriptSafety(level: Level): { count: () => number } {
    let calls = 0;
    registerScript('safety.assess', () => {
      calls += 1;
      return { level, hazards: [], missingInformation: [], ruleIds: [] };
    });
    return { count: () => calls };
  }

  /** Records every guide plan the AI is asked for, and stops there. */
  function watchPlans(): string[] {
    const plans: string[] = [];
    registerScript('guide.plan', (input) => {
      plans.push(JSON.stringify(input));
      throw new AppError('ai_failed', 502);
    });
    return plans;
  }

  async function seedProject(
    text: { title: string; goal: string },
    kind: 'repair' | 'build' | 'grow' = 'build',
    categorySlug = 'plumbing',
  ): Promise<string> {
    const id = await seedProjectRow(db, userId, { ...text, categorySlug });
    await db.update(schema.projects).set({ kind }).where(eq(schema.projects.id, id));
    return id;
  }

  async function confirmProduct(projectId: string, itemType: string): Promise<void> {
    const id = crypto.randomUUID();
    await db.insert(schema.identifications).values({
      id,
      projectId,
      version: 1,
      status: 'proposed',
      result: {
        itemType,
        attributes: [],
        candidates: [{ name: itemType, confidence: 95, reasons: [], against: [] }],
        possibleFaults: [],
        needed: [],
        enoughToProceed: true,
        reasonIfNot: null,
        safetyNow: null,
      },
    });
    await confirmIdentification(userId, projectId, id, {}, { db });
  }

  const tickAll = async (projectId: string): Promise<void> => {
    for (const item of await getSafetyChecklist(projectId, db)) {
      await setSafetyChecklistItem(projectId, item.itemKey, true, db);
    }
  };
  const ticks = async (projectId: string): Promise<boolean[]> =>
    (await getSafetyChecklist(projectId, db)).map((item) => item.checked);
  const planLevel = (level: Level): RegExp => new RegExp(`level\\\\*":\\s*\\\\*"${level}`);
  const refused = (code: string) => ({
    code: 'conflict',
    details: expect.objectContaining({ code }),
  });

  const changes: Array<{
    change: string;
    text: { title: string; goal: string };
    kind: 'repair' | 'build';
    make: (id: string) => Promise<unknown>;
  }> = [
    {
      change: 'the product is confirmed as a gas water heater',
      text: NO_HEAT,
      kind: 'repair',
      make: (id) => confirmProduct(id, 'Gas water heater'),
    },
    {
      change: 'the product is confirmed as a gas water heater, in Arabic',
      text: { title: 'لا يعطي حرارة', goal: 'لا يعطي حرارة منذ مساء أمس وأريد إصلاحه بنفسي' },
      kind: 'repair',
      make: (id) => confirmProduct(id, 'سخان ماء يعمل بالغاز'),
    },
    {
      change: 'the description becomes a gas leak',
      text: SHELF,
      kind: 'build',
      make: (id) => updateProject(userId, id, GAS_LEAK, { db }),
    },
  ];

  return {
    current: () => ({ db, userId }),
    useEnv,
    answering,
    slowAi,
    scriptSafety,
    watchPlans,
    seedProject,
    confirmProduct,
    tickAll,
    ticks,
    planLevel,
    refused,
    changes,
  };
}
