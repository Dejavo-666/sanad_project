import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { AppError } from '@/lib/errors';
import { loadAssistantContext } from '@/modules/assistant/context';
import { addAssistantChangeToGuide } from '@/modules/assistant/service';
import { putFarmDesign, startFarmGuide } from '@/modules/farm/service';
import { generateGuide, getGuideState, requestGuide } from '@/modules/guides/service';
import { confirmIdentification } from '@/modules/identification/service';
import { getProjectRiskLevel } from '@/modules/moderation/db';
import { updateProject } from '@/modules/projects/service';
import { completeProject } from '@/modules/records/service';
import { createProjectRiskGetRoute, createProjectRiskPatchRoute } from '@/modules/safety/http';
import {
  assessRisk,
  ensureCurrentRisk,
  getRisk,
  getSafetyChecklist,
  isSafetyConfirmed,
  setSafetyChecklistItem,
} from '@/modules/safety/service';
import { requestIllustration } from '@/modules/visuals/service';
import { clearScripts, registerScript, resetAiForTests, type Ai } from '@/server/ai';
import { runPendingJobsForTests } from '@/server/jobs';
import {
  applyTestEnv,
  makeJsonRequest,
  makeSessionUser,
  makeStubAi,
  seedProjectRow,
  seedUserRow,
} from '../senior/28-hardening/helpers';

type Level = 'low' | 'caution' | 'high' | 'professional_only';

const NO_HEAT = {
  title: 'It gives no heat',
  goal: 'It gives no heat since yesterday evening and I want to repair it myself',
};
const SHELF = {
  title: 'Put up a picture shelf',
  goal: 'I want to put a small picture shelf on the living room wall above the sofa',
};
const GAS_LEAK = {
  title: 'Replace the gas pipe',
  goal: 'There is a gas leak behind the cooker and I want to replace the gas pipe myself',
};
const BRAKES = {
  title: 'Replace the front brake pads',
  goal: 'The brakes of my car squeal and I want to replace the front brake pads',
};
const DEEP_WELL = {
  lengthM: 100,
  widthM: 50,
  waterSource: 'deep_well',
  availableFlowM3h: 5,
  cropId: 'olives',
  hoursAvailablePerDay: 10,
  etoAssumption: 'mild',
};

function fixture(name: string): unknown {
  return JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'tests', 'fixtures', name), 'utf8'),
  ) as unknown;
}

describe('the safety level follows what the job is now', () => {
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

  describe.each(changes)('$change', ({ text, kind, make }) => {
    it('the guide is asked for and planned as "professional only"', async () => {
      const id = await seedProject(text, kind);
      scriptSafety('low');
      const first = await assessRisk(id, null, null, { db });
      expect(first.level).toBe('low');
      await make(id);

      await requestGuide(userId, id, {}, { db });
      expect(await getRisk(id, db)).toMatchObject({ level: 'professional_only', aiAvailable: true });
      expect(await isSafetyConfirmed(id, db)).toBe(false);
      const plans = watchPlans();
      await expect(generateGuide(userId, id, { db })).rejects.toThrow();
      expect(plans.length).toBeGreaterThan(0);
      expect(plans[0]).toMatch(planLevel('professional_only'));
    });

    it('a guide job alone judges the job again too', async () => {
      const id = await seedProject(text, kind);
      scriptSafety('low');
      await assessRisk(id, null, null, { db });
      await make(id);
      const plans = watchPlans();
      await expect(generateGuide(userId, id, { db })).rejects.toThrow();
      expect(plans[0]).toMatch(planLevel('professional_only'));
      expect((await getRisk(id, db))?.level).toBe('professional_only');
    });

    it('the written rules decide when the AI fails', async () => {
      const id = await seedProject(text, kind);
      scriptSafety('low');
      await assessRisk(id, null, null, { db });
      let calls = 0;
      registerScript('safety.assess', () => {
        calls += 1;
        throw new AppError('ai_failed', 502);
      });
      await make(id);
      await requestGuide(userId, id, {}, { db });
      expect(await getRisk(id, db)).toMatchObject({ level: 'professional_only', aiAvailable: false });
      // The AI is not asked again and again for the same change.
      const callsForTheChange = calls;
      expect(callsForTheChange).toBeGreaterThan(0);
      await requestGuide(userId, id, {}, { db });
      expect(calls).toBe(callsForTheChange);
    });

    it('the written rules decide without any AI', async () => {
      const id = await seedProject(text, kind);
      scriptSafety('low');
      await assessRisk(id, null, null, { db });
      await make(id);
      restoreEnv();
      restoreEnv = applyTestEnv({ AI_PROVIDER: 'gemini' });
      resetAiForTests();
      await expect(requestGuide(userId, id, {}, { db })).rejects.toMatchObject({
        code: 'ai_unavailable',
      });
      expect(await getRisk(id, db)).toMatchObject({ level: 'professional_only', aiAvailable: false });
    });
  });

  it('a project that was never assessed is still refused', async () => {
    const id = await seedProject(SHELF);
    scriptSafety('low');
    await expect(requestGuide(userId, id, {}, { db })).rejects.toMatchObject(
      refused('risk_assessment_required'),
    );
    expect(await getRisk(id, db)).toBeNull();
  });

  it('a change between the request and the job stops the job before the AI writes, and the guide is given back', async () => {
    const id = await seedProject(SHELF);
    scriptSafety('low');
    await assessRisk(id, null, null, { db });
    const { jobId } = await requestGuide(userId, id, {}, { db });
    await updateProject(userId, id, BRAKES, { db });
    const plans = watchPlans();
    await runPendingJobsForTests({ db });
    expect(plans).toHaveLength(0);
    const [job] = await db.select().from(schema.jobs).where(eq(schema.jobs.id, jobId));
    expect(job).toMatchObject({ status: 'failed', errorCode: 'conflict' });
    const charges = await db
      .select()
      .from(schema.usageCharges)
      .where(eq(schema.usageCharges.jobId, jobId));
    expect(charges.map((charge) => charge.status)).toEqual(['refunded']);
    expect(await getRisk(id, db)).toMatchObject({ level: 'high' });
    expect((await ticks(id)).length).toBeGreaterThan(0);

    await expect(generateGuide(userId, id, { db })).rejects.toMatchObject(
      refused('safety_confirmation_required'),
    );
    expect(plans).toHaveLength(0);
    await tickAll(id);
    await expect(generateGuide(userId, id, { db })).rejects.toMatchObject({ code: 'ai_failed' });
    expect(plans[0]).toMatch(planLevel('high'));
  });

  /** Lets the scripted AI write the whole guide; `during` runs while it writes the steps. */
  function writeGuide(during: () => Promise<unknown> = async () => {}): void {
    const content = fixture('guides/plumbing.en.json') as Record<string, unknown>;
    registerScript('guide.plan', () => fixture('ai/guide.plan.json'));
    registerScript('guide.repair', () => ({ fields: [] }));
    registerScript('guide.write', async (input) => {
      const text = JSON.stringify(input);
      if (text.includes('Part A: overview')) {
        return {
          overview: content.overview,
          preparation: content.preparation,
          emergency: content.emergency,
        };
      }
      if (text.includes('Part B: tools')) {
        return { tools: content.tools, materials: content.materials };
      }
      if (text.includes('Part C: steps')) {
        await during();
        return { steps: content.steps };
      }
      return { troubleshooting: content.troubleshooting, finalCheck: content.finalCheck };
    });
  }

  it.each([
    { to: GAS_LEAK, level: 'professional_only' },
    { to: BRAKES, level: 'high' },
  ])('a guide is not saved when the job became "$level" while it was written', async ({ to, level }) => {
    const id = await seedProject(SHELF);
    scriptSafety('low');
    await assessRisk(id, null, null, { db });
    writeGuide(() => updateProject(userId, id, to, { db }));
    await expect(generateGuide(userId, id, { db })).rejects.toMatchObject({ code: 'conflict' });
    const state = await getGuideState(userId, id, { db });
    expect(state.guides.filter((guide) => guide.status === 'ready')).toEqual([]);
    expect((await getRisk(id, db))?.level).toBe(level);
  });

  it('text half written for the earlier job is not used again for the changed one', async () => {
    const id = await seedProject(SHELF);
    scriptSafety('low');
    await assessRisk(id, null, null, { db });
    writeGuide(async () => {
      throw new AppError('ai_failed', 502);
    });
    await expect(generateGuide(userId, id, { db })).rejects.toThrow();
    expect((await getGuideState(userId, id, { db })).latest?.status).toBe('failed');

    await updateProject(userId, id, GAS_LEAK, { db });
    const plans = watchPlans();
    await expect(generateGuide(userId, id, { db })).rejects.toThrow();
    expect(plans.length).toBeGreaterThan(0);
    expect(plans[0]).toMatch(planLevel('professional_only'));
  });

  it("an irrigation project whose description is edited keeps the plan's safety text", async () => {
    const id = await seedProject(
      { title: 'Water the olives', goal: 'Drip irrigation for my olive trees behind the house' },
      'grow',
      'agriculture',
    );
    const safety = scriptSafety('low');
    await putFarmDesign(userId, id, DEEP_WELL, { db });
    const before = await getRisk(id, db);
    expect(before?.level).toBe('professional_only');
    expect(safety.count()).toBe(1);

    await startFarmGuide(userId, id, { db });
    expect(safety.count()).toBe(1);

    await updateProject(userId, id, { goal: 'Drip irrigation for the young olive trees' }, { db });
    await startFarmGuide(userId, id, { db });
    expect(safety.count()).toBe(2);
    const after = await getRisk(id, db);
    expect(after?.level).toBe('professional_only');
    expect(after?.matchedRuleIds).toEqual(before?.matchedRuleIds);

    // A plan that is changed is judged again as well, also an impossible one.
    await putFarmDesign(userId, id, { ...DEEP_WELL, waterSource: 'mains' }, { db });
    expect((await getRisk(id, db))?.level).toBe('low');
    await putFarmDesign(userId, id, { ...DEEP_WELL, lengthM: 0 }, { db });
    expect((await getRisk(id, db))?.level).toBe('professional_only');
  });

  it('an unchanged project is not assessed again, and one change is assessed once however many ask', async () => {
    const id = await seedProject(SHELF);
    const safety = scriptSafety('low');
    await assessRisk(id, null, null, { db });
    await requestGuide(userId, id, {}, { db });
    await requestGuide(userId, id, {}, { db });
    // Fields that say nothing about the work do not count as a change.
    await updateProject(userId, id, { categorySlug: 'appliances' }, { db });
    await requestGuide(userId, id, {}, { db });
    expect(safety.count()).toBe(1);

    await updateProject(userId, id, GAS_LEAK, { db });
    await Promise.all(Array.from({ length: 10 }, () => requestGuide(userId, id, {}, { db })));
    expect(safety.count()).toBe(2);
    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(
        and(
          eq(schema.projectEvents.projectId, id),
          eq(schema.projectEvents.type, 'risk_assessed'),
        ),
      );
    expect(events).toHaveLength(2);
  });

  it('a page that opens a new project several times at once assesses it once', async () => {
    const id = await seedProject(SHELF);
    const safety = scriptSafety('low');
    const results = await Promise.all(
      Array.from({ length: 5 }, () => ensureCurrentRisk(id, { db })),
    );
    expect((await ensureCurrentRisk(id, { db })).assessedAt).toBe(results[0]!.assessedAt);
    expect(safety.count()).toBe(1);
    // Boxes ticked in the meantime are not written again by a later page load.
    await updateProject(userId, id, BRAKES, { db });
    expect((await ensureCurrentRisk(id, { db })).level).toBe('high');
    await tickAll(id);
    await ensureCurrentRisk(id, { db });
    expect(await isSafetyConfirmed(id, db)).toBe(true);
    expect(safety.count()).toBe(2);
  });

  it('a result saved before the job was remembered with it is assessed once', async () => {
    const id = await seedProject(SHELF);
    const safety = scriptSafety('low');
    await assessRisk(id, null, null, { db });
    const where = and(
      eq(schema.projectEvents.projectId, id),
      eq(schema.projectEvents.type, 'risk_assessed'),
    );
    const [event] = await db.select().from(schema.projectEvents).where(where);
    const { basis, ...old } = event!.data as Record<string, unknown>;
    expect(basis).toMatch(/^[0-9a-f]{64}$/);
    await db.update(schema.projectEvents).set({ data: old }).where(where);
    expect(await isSafetyConfirmed(id, db)).toBe(false);
    await requestGuide(userId, id, {}, { db });
    await requestGuide(userId, id, {}, { db });
    expect(safety.count()).toBe(2);
    expect(await isSafetyConfirmed(id, db)).toBe(true);
  });

  it('without a new AI answer the earlier AI level stays for a changed job', async () => {
    const id = await seedProject(SHELF);
    await assessRisk(id, null, null, { db, ai: answering('professional_only') });
    registerScript('safety.assess', () => {
      throw new AppError('ai_failed', 502);
    });
    await updateProject(userId, id, { goal: 'Sort the books on the table by colour' }, { db });
    await requestGuide(userId, id, {}, { db });
    expect(await getRisk(id, db)).toMatchObject({
      level: 'professional_only',
      aiLevel: 'professional_only',
      aiAvailable: false,
    });
  });

  describe('a late answer for an earlier job', () => {
    const jobChanges = changes.slice(1);

    it.each(jobChanges)('"low" does not replace the level when $change', async ({ text, kind, make }) => {
      const id = await seedProject(text, kind);
      const late = slowAi();
      const waiting = assessRisk(id, null, null, { db, ai: late.ai });
      await late.started();
      await make(id);
      await assessRisk(id, null, null, { db, ai: answering('professional_only') });
      late.answer('low');
      // The late request judges the present job itself; its AI says "low" again.
      while (late.calls() < 2) await new Promise((resolve) => setTimeout(resolve, 5));
      late.answer('low');
      expect((await waiting).level).toBe('professional_only');
      expect((await getRisk(id, db))?.level).toBe('professional_only');
      expect(await isSafetyConfirmed(id, db)).toBe(false);
    });

    it.each(jobChanges)('a late failure does not lower what the written rules said when $change', async ({ text, kind, make }) => {
      const id = await seedProject(text, kind);
      const late = slowAi();
      const waiting = assessRisk(id, null, null, { db, ai: late.ai });
      await late.started();
      await make(id);
      const second = await assessRisk(id, null, null, { db, ai: makeStubAi().ai });
      expect(second).toMatchObject({ level: 'professional_only', aiLevel: null });
      late.fail();
      while (late.calls() < 2) await new Promise((resolve) => setTimeout(resolve, 5));
      late.fail();
      expect((await waiting).level).toBe('professional_only');
      expect((await getRisk(id, db))?.level).toBe('professional_only');
    });

    it('a job that keeps changing is not judged on old text: nothing is saved', async () => {
      const id = await seedProject(SHELF);
      let calls = 0;
      const { ai } = makeStubAi({
        generate: async () => {
          calls += 1;
          await updateProject(userId, id, { goal: `${SHELF.goal}, version ${calls}` }, { db });
          return { level: 'low', hazards: [], missingInformation: [], ruleIds: [] };
        },
      });
      await expect(assessRisk(id, null, null, { db, ai })).rejects.toMatchObject(
        refused('risk_assessment_required'),
      );
      expect(calls).toBe(3);
      expect(await getRisk(id, db)).toBeNull();
    });
  });

  describe('ticked boxes', () => {
    it('a general box ticked for one job does not confirm another one', async () => {
      const id = await seedProject(SHELF);
      await assessRisk(id, null, null, { db, ai: answering('high', 'An old flue in the wall') });
      await tickAll(id);
      expect(await isSafetyConfirmed(id, db)).toBe(true);

      registerScript('safety.assess', () => ({
        level: 'high',
        hazards: [{ title: 'A heavy mirror over a bed', why: 'It can fall.', whatToDo: 'Stop.' }],
        missingInformation: [],
        ruleIds: [],
      }));
      await updateProject(
        userId,
        id,
        { title: 'Hang a large mirror', goal: 'Hang a large mirror over the bed in the guest room' },
        { db },
      );
      // Even before the new assessment the old ticks no longer count.
      expect(await isSafetyConfirmed(id, db)).toBe(false);
      await expect(requestGuide(userId, id, {}, { db })).rejects.toMatchObject(
        refused('safety_confirmation_required'),
      );
      expect(await ticks(id)).toEqual([false]);
      await tickAll(id);
      await expect(requestGuide(userId, id, {}, { db })).resolves.toHaveProperty('jobId');
    });

    it('boxes of the same rule are asked again for a changed job, not for the same one', async () => {
      const id = await seedProject(BRAKES);
      scriptSafety('low');
      await assessRisk(id, null, null, { db });
      await tickAll(id);
      await assessRisk(id, null, null, { db });
      expect(await isSafetyConfirmed(id, db)).toBe(true);

      await updateProject(
        userId,
        id,
        { goal: 'Replace the brake pads of the loaded trailer on a slope' },
        { db },
      );
      await expect(requestGuide(userId, id, {}, { db })).rejects.toMatchObject(
        refused('safety_confirmation_required'),
      );
      expect((await ticks(id)).every((checked) => !checked)).toBe(true);
    });
  });

  describe('every other place that reads the level', () => {
    async function shelfThatBecameGas(level: Level = 'low'): Promise<string> {
      const id = await seedProject(SHELF);
      scriptSafety(level);
      await assessRisk(id, null, null, { db });
      await updateProject(userId, id, GAS_LEAK, { db });
      return id;
    }

    async function seedGuide(projectId: string, riskLevel: Level): Promise<string> {
      const guideId = crypto.randomUUID();
      await db.insert(schema.guides).values({
        id: guideId,
        projectId,
        version: 1,
        locale: 'en',
        content: fixture('guides/plumbing.en.json') as Record<string, unknown>,
        riskLevel,
        status: 'ready',
        trust: 'general_ai',
        checks: {},
      });
      await db
        .update(schema.projects)
        .set({ activeGuideId: guideId })
        .where(eq(schema.projects.id, projectId));
      return guideId;
    }

    it('the risk route judges a changed job again; ticking old boxes confirms nothing', async () => {
      const id = await seedProject(BRAKES);
      scriptSafety('low');
      await assessRisk(id, null, null, { db });
      const [box] = await getSafetyChecklist(id, db);
      await tickAll(id);
      await updateProject(userId, id, GAS_LEAK, { db });
      const deps = { db, getSession: async () => makeSessionUser(userId) };
      const params = { params: Promise.resolve({ id }) };
      const patched = await createProjectRiskPatchRoute(deps)(
        makeJsonRequest('PATCH', `/api/projects/${id}/risk`, { itemKey: box!.itemKey, checked: true }),
        params,
      );
      expect(await patched.json()).toMatchObject({ confirmed: false });
      const read = await createProjectRiskGetRoute(deps)(
        new Request(`http://localhost:3000/api/projects/${id}/risk`),
        params,
      );
      expect(await read.json()).toMatchObject({
        level: 'professional_only',
        confirmed: false,
        checklist: [],
      });
    });

    it('the assistant answers for the job as it is now', async () => {
      const id = await shelfThatBecameGas();
      const context = await loadAssistantContext(userId, id, { question: 'What next?' }, { db });
      expect(context.riskLevel).toBe('professional_only');
      expect(context.risk?.level).toBe('professional_only');
    });

    it('boxes ticked for the earlier job do not count for the assistant', async () => {
      const id = await seedProject(BRAKES);
      scriptSafety('low');
      await assessRisk(id, null, null, { db });
      await tickAll(id);
      await updateProject(userId, id, { goal: `${BRAKES.goal} and the brake hose` }, { db });
      const context = await loadAssistantContext(userId, id, { question: 'What next?' }, { db });
      expect(context.riskLevel).toBe('high');
      expect(context.allSafetyTicked).toBe(false);
    });

    it('no step is added to a guide when the job became "professional only"', async () => {
      const id = await shelfThatBecameGas();
      const guideId = await seedGuide(id, 'low');
      await expect(
        addAssistantChangeToGuide(
          userId,
          id,
          { kind: 'extra_step', title: 'Loosen the pipe', instructions: ['Loosen the pipe.'] },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'conflict', details: { detail: 'safety_level_changed' } });
      expect((await getGuideState(userId, id, { db })).activeGuide?.id).toBe(guideId);
    });

    it('posts are moderated with the level of the job as it is now, without asking the AI', async () => {
      const id = await shelfThatBecameGas();
      const safety = scriptSafety('low');
      expect(await getProjectRiskLevel(db, id)).toBe('professional_only');
      expect(safety.count()).toBe(0);
      expect(await getProjectRiskLevel(db, await seedProject(SHELF))).toBeNull();
    });

    it('an ended job needs its final checks when it became dangerous', async () => {
      const id = await shelfThatBecameGas();
      await seedGuide(id, 'low');
      await expect(completeProject(userId, id, { outcome: 'solved' }, { db })).rejects.toMatchObject({
        details: expect.objectContaining({ code: 'final_check_incomplete' }),
      });
    });

    it('no picture of a step is made for a job that became "professional only"', async () => {
      const id = await shelfThatBecameGas();
      const guideId = await seedGuide(id, 'low');
      const stepKey = (fixture('guides/plumbing.en.json') as { steps: Array<{ key: string }> })
        .steps[0]!.key;
      await expect(
        requestIllustration(userId, { projectId: id, guideId, stepKey }, { db }),
      ).rejects.toMatchObject({
        details: expect.objectContaining({ detail: 'illustration_not_allowed' }),
      });
    });
  });
});
