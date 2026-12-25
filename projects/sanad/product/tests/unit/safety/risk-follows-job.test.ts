import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { AppError } from '@/lib/errors';
import { putFarmDesign, startFarmGuide } from '@/modules/farm/service';
import { generateGuide, getGuideState, requestGuide } from '@/modules/guides/service';
import { updateProject } from '@/modules/projects/service';
import { assessRisk, getRisk, isSafetyConfirmed } from '@/modules/safety/service';
import { registerScript, resetAiForTests } from '@/server/ai';
import { runPendingJobsForTests } from '@/server/jobs';
import { BRAKES, DEEP_WELL, GAS_LEAK, SHELF, fixture, setUpRiskJobTests } from './risk-job-helpers';

// A guide is asked for, planned and saved at the level of the job as it is now.
describe('the safety level follows what the job is now', () => {
  const setup = setUpRiskJobTests();
  const {
    scriptSafety,
    watchPlans,
    seedProject,
    tickAll,
    ticks,
    planLevel,
    refused,
    changes,
  } = setup;
  let db: Db;
  let userId: string;

  beforeEach(() => {
    ({ db, userId } = setup.current());
  });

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
      setup.useEnv({ AI_PROVIDER: 'gemini' });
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
});
