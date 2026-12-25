import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '@/db/client';
import * as schema from '@/db/schema';
import { loadAssistantContext } from '@/modules/assistant/context';
import { addAssistantChangeToGuide } from '@/modules/assistant/service';
import { getGuideState } from '@/modules/guides/service';
import { getProjectRiskLevel } from '@/modules/moderation/db';
import { updateProject } from '@/modules/projects/service';
import { completeProject } from '@/modules/records/service';
import { createProjectRiskGetRoute, createProjectRiskPatchRoute } from '@/modules/safety/http';
import { assessRisk, getSafetyChecklist } from '@/modules/safety/service';
import { requestIllustration } from '@/modules/visuals/service';
import { makeJsonRequest, makeSessionUser } from '../senior/28-hardening/helpers';
import {
  BRAKES,
  GAS_LEAK,
  SHELF,
  fixture,
  setUpRiskJobTests,
  type Level,
} from './risk-job-helpers';

// Every other place that reads the level: routes, assistant, posts, records, pictures.
describe('the safety level follows what the job is now', () => {
  const setup = setUpRiskJobTests();
  const { scriptSafety, seedProject, tickAll } = setup;
  let db: Db;
  let userId: string;

  beforeEach(() => {
    ({ db, userId } = setup.current());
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
