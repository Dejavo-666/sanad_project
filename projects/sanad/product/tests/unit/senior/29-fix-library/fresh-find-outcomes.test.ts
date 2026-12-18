import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { adaptFix } from '@/modules/fixes/adapt';
import { setFixJobDepsForTests } from '@/modules/fixes/capture';
import { registerFixLibrary } from '@/modules/fixes/register';
import {
  findReusableFix,
  getFixUseRow,
} from '@/modules/fixes/service';
import {
  guideReadyListeners,
  guideReuseProviders,
  saveGuideVersion,
} from '@/modules/guides/service';
import {
  completeProject,
  completionListeners,
} from '@/modules/records/service';
import type { RiskAssessment } from '@/modules/safety/types';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
  setScriptFailure,
} from '@/server/ai';
import type { ScriptInput } from '@/server/ai/scripted';
import { clearJobsRegistryForTests } from '@/server/jobs';
import enFixes from '../../../../messages/en/fixes.json';
import {
  confirmProduct,
  fixtureContent,
  insertFix,
  makeReuseContext,
  restoreEnv,
  saveEnv,
  seedProject,
  seedUser,
  setupTestEnv,
  type SavedEnv,
} from './helpers';

function promptText(input: ScriptInput): string {
  return (input.parts ?? [])
    .filter((part) => part.kind === 'text')
    .map((part) => (part.kind === 'text' ? part.text : ''))
    .join('\n');
}

describe('senior fix library fresh find, adapt and outcome checks', () => {
  let savedEnv: SavedEnv;
  let db: Db;

  beforeEach(async () => {
    savedEnv = saveEnv();
    setupTestEnv();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    guideReuseProviders.length = 0;
    guideReadyListeners.length = 0;
    completionListeners.length = 0;
    setFixJobDepsForTests(null);
    db = await createTestDb();
    setFixJobDepsForTests({ db });
    registerFixLibrary();
  });

  afterEach(() => {
    guideReuseProviders.length = 0;
    guideReadyListeners.length = 0;
    completionListeners.length = 0;
    setFixJobDepsForTests(null);
    clearJobsRegistryForTests();
    clearScripts();
    resetAiForTests();
    restoreEnv(savedEnv);
  });

  it('does not reuse a leaking-tap fix for a stiff handle described as not leaking', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    await insertFix(db, userA, { modelKey: 'wan28281gb' });
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is not leaking. The handle is stiff and hard to turn.',
      categorySlug: 'plumbing',
    });
    await confirmProduct(db, userB, projectId, {
      manufacturer: 'WAN',
      model: '28281 GB',
    });
    const ctx = await makeReuseContext(db, userB, projectId);
    expect(await findReusableFix(ctx, projectId)).toBeNull();
  });

  it('accepts a professional_only fix only for a professional_only project', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
      categorySlug: 'plumbing',
    });
    await confirmProduct(db, userB, projectId, {
      manufacturer: 'WAN',
      model: '28281 GB',
    });
    await insertFix(db, userA, {
      modelKey: 'wan28281gb',
      riskLevel: 'high',
    });
    const professionalCtx = await makeReuseContext(db, userB, projectId, {
      riskLevel: 'professional_only',
    });
    expect(await findReusableFix(professionalCtx, projectId)).toBeNull();

    const professionalId = await insertFix(db, userA, {
      modelKey: 'wan28281gb',
      riskLevel: 'professional_only',
    });
    expect(await findReusableFix(professionalCtx, projectId)).toMatchObject({
      fixId: professionalId,
      label: 'same_model',
    });
  });

  it('does not label same_type when the saved fix has a model and a different manufacturer', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    await insertFix(db, userA, {
      productType: 'kitchen mixer tap',
      manufacturer: 'OtherMaker',
      modelKey: 'othermakerx1',
    });
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
      categorySlug: 'plumbing',
    });
    await confirmProduct(db, userB, projectId, {
      itemType: 'Kitchen mixer tap',
      manufacturer: 'WAN',
      model: '28281 GB',
    });
    const ctx = await makeReuseContext(db, userB, projectId);
    expect(await findReusableFix(ctx, projectId)).toBeNull();
  });

  it('falls back to meaning matching when the embedding call fails', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA, { modelKey: 'wan28281gb' });
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is dripping at the spout base.',
      categorySlug: 'plumbing',
    });
    await confirmProduct(db, userB, projectId, {
      manufacturer: 'WAN',
      model: '28281 GB',
    });
    setScriptFailure('fixes.search', 'budget_reached');
    const ctx = await makeReuseContext(db, userB, projectId);
    expect(await findReusableFix(ctx, projectId)).toMatchObject({
      fixId,
      label: 'same_model',
    });
  });

  it('reports the risk, country, units, experience, description and verified facts to adaptation', async () => {
    const userB = await seedUser(db);
    const projectId = await seedProject(db, userB, {
      goal: 'Replace the leaking kitchen tap cartridge at the spout base.',
      title: 'Kitchen tap repair',
    });
    await confirmProduct(db, userB, projectId, {
      itemType: 'Kitchen tap',
      manufacturer: 'WAN',
      model: '28281 GB',
    });
    await db.insert(schema.measurements).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Spout thread diameter',
      value: 12.5,
      unit: 'mm',
      source: 'user',
    });
    const factId = crypto.randomUUID();
    await db.insert(schema.facts).values({
      id: factId,
      projectId,
      name: 'Valve body torque',
      value: '25',
      unit: 'Nm',
      quote: 'Tighten the valve body to 25 Nm.',
      trust: 'manufacturer',
      verified: true,
    });
    const fixId = await insertFix(db, userB, {
      topics: ['Valve body torque'],
    });

    const risk: RiskAssessment = {
      projectId,
      level: 'caution',
      ruleLevel: 'caution',
      aiLevel: null,
      aiAvailable: true,
      reasons: [],
      hazards: [],
      requirements: [],
      checklist: [],
      missingInformation: [],
      ruleIds: [],
      matchedRuleIds: [],
      professional: null,
      assessedAt: '2026-12-17T00:00:00.000Z',
    };
    const base = await makeReuseContext(db, userB, projectId, {
      locale: 'en',
    });
    const ctx = {
      ...base,
      risk,
      riskLevel: 'caution' as const,
      country: 'JO',
      units: 'imperial' as const,
      experience: 'advanced' as const,
      project: {
        ...base.project,
        title: 'Kitchen tap repair',
        goal: 'Replace the leaking kitchen tap cartridge at the spout base.',
      },
    };
    let capturedPrompt = '';
    registerScript('fixes.adapt', (input) => {
      capturedPrompt = promptText(input);
      return fixtureContent();
    });

    await adaptFix(ctx, projectId, { fixId, score: 1, label: 'same_model' });

    expect(capturedPrompt).toContain('caution');
    expect(capturedPrompt).toContain('JO');
    expect(capturedPrompt).toContain('imperial');
    expect(capturedPrompt).toContain('advanced');
    expect(capturedPrompt).toContain('Kitchen tap repair');
    expect(capturedPrompt).toContain('Replace the leaking kitchen tap cartridge');
    expect(capturedPrompt).toContain('Spout thread diameter');
    expect(capturedPrompt).toContain('12.5');
    expect(capturedPrompt).toContain(`{{fact:${factId}}}`);
  });

  it('replaces leftover need tokens in tools, troubleshooting and final check fields', async () => {
    const userB = await seedUser(db);
    const projectId = await seedProject(db, userB, {
      goal: 'Replace the leaking kitchen tap cartridge at the spout base.',
    });
    await confirmProduct(db, userB, projectId);
    const fixId = await insertFix(db, userB, {
      topics: ['Valve body torque'],
    });
    const template = enFixes.page.needLookup;
    const adapted = fixtureContent();
    adapted.overview.goal = 'Use {{need:Valve body torque}} now.';
    adapted.tools[0]!.size = '{{need:Spanner size}}';
    adapted.troubleshooting[0]!.replaceWhen = 'Check {{need:Valve body torque}}';
    adapted.finalCheck.professionalInspection =
      'Ask about {{ need : Spanner size }}';
    registerScript('fixes.adapt', () => adapted);
    const ctx = await makeReuseContext(db, userB, projectId, { locale: 'en' });

    const result = await adaptFix(ctx, projectId, {
      fixId,
      score: 1,
      label: 'same_model',
    });

    expect(result.overview.goal).toBe(
      `Use ${template.replace('{name}', 'Valve body torque')} now.`,
    );
    expect(result.tools[0]!.size).toBe(
      template.replace('{name}', 'Spanner size'),
    );
    expect(result.troubleshooting[0]!.replaceWhen).toBe(
      `Check ${template.replace('{name}', 'Valve body torque')}`,
    );
    expect(result.finalCheck.professionalInspection).toBe(
      `Ask about ${template.replace('{name}', 'Spanner size')}`,
    );
  });

  it('keeps a fix active when three not-solved outcomes do not exceed twice the solved count', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA, {
      solved: 2,
      notSolved: 2,
      modelKey: 'wan28281gb',
    });
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    await confirmProduct(db, userB, projectId);
    await saveGuideVersion(projectId, fixtureContent(), 'reused', {
      db,
      checks: { ok: true, reusedFrom: { fixId, label: 'same_model' } },
    });

    await completeProject(userB, projectId, { outcome: 'not_solved' }, { db });

    const [row] = await db.select().from(schema.fixLibrary);
    expect(row?.solved).toBe(2);
    expect(row?.notSolved).toBe(3);
    expect(row?.status).toBe('active');
  });

  it('records partly and handed_to_professional on the use row without changing counts', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA, {
      modelKey: 'wan28281gb',
    });
    for (const outcome of ['partly', 'handed_to_professional'] as const) {
      const projectId = await seedProject(db, userB, {
        goal: `The kitchen mixer tap is leaking at the spout base, ${outcome}.`,
      });
      await confirmProduct(db, userB, projectId);
      const saved = await saveGuideVersion(projectId, fixtureContent(), 'reused', {
        db,
        checks: { ok: true, reusedFrom: { fixId, label: 'same_model' } },
      });
      await completeProject(userB, projectId, { outcome }, { db });
      const useRow = await getFixUseRow(fixId, saved.id, { db });
      expect(useRow?.outcome).toBe(outcome);
    }

    const [row] = await db.select().from(schema.fixLibrary);
    expect(row?.uses).toBe(2);
    expect(row?.solved).toBe(0);
    expect(row?.notSolved).toBe(0);
  });

  it('counts a reused fix outcome only once when the project is completed twice', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA, {
      modelKey: 'wan28281gb',
    });
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    await confirmProduct(db, userB, projectId);
    const saved = await saveGuideVersion(projectId, fixtureContent(), 'reused', {
      db,
      checks: { ok: true, reusedFrom: { fixId, label: 'same_model' } },
    });

    await completeProject(userB, projectId, { outcome: 'solved' }, { db });
    await completeProject(userB, projectId, { outcome: 'not_solved' }, { db });

    const [row] = await db.select().from(schema.fixLibrary);
    expect(row?.solved).toBe(1);
    expect(row?.notSolved).toBe(0);
    const useRow = await getFixUseRow(fixId, saved.id, { db });
    expect(useRow?.outcome).toBe('solved');
  });
});
