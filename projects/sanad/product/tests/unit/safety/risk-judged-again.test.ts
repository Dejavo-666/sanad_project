import { and, eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { AppError } from '@/lib/errors';
import { requestGuide } from '@/modules/guides/service';
import { updateProject } from '@/modules/projects/service';
import {
  assessRisk,
  ensureCurrentRisk,
  getRisk,
  isSafetyConfirmed,
} from '@/modules/safety/service';
import { registerScript } from '@/server/ai';
import { makeStubAi } from '../senior/28-hardening/helpers';
import { BRAKES, GAS_LEAK, SHELF, setUpRiskJobTests } from './risk-job-helpers';

// When a job is judged again, which answer counts, and what its ticked boxes confirm.
describe('the safety level follows what the job is now', () => {
  const setup = setUpRiskJobTests();
  const { answering, slowAi, scriptSafety, seedProject, tickAll, ticks, refused, changes } = setup;
  let db: Db;
  let userId: string;

  beforeEach(() => {
    ({ db, userId } = setup.current());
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
});
