import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  captureFixFromGuide,
  setFixJobDepsForTests,
} from '@/modules/fixes/capture';
import { registerFixLibrary } from '@/modules/fixes/register';
import {
  guideReadyListeners,
  guideReuseProviders,
  saveGuideVersion,
} from '@/modules/guides/service';
import { completionListeners } from '@/modules/records/service';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
} from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  confirmProduct,
  fixtureContent,
  restoreEnv,
  saveEnv,
  seedProject,
  seedUser,
  setupTestEnv,
  type SavedEnv,
} from './helpers';

describe('senior fix library fresh capture checks', () => {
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

  it('removes a phone number written with full-width digits', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    const content = fixtureContent();
    content.overview.goal = 'Call ０７９１２３４５６７ before the visit.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    expect(JSON.stringify(rows[0]?.content)).not.toContain('０７９１２３４５６７');
  });

  it('masks a fact value written with full-width digits', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await db.insert(schema.facts).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Valve turns',
      value: '25',
      unit: '',
      quote: 'Turn the valve 25 times.',
      trust: 'manufacturer',
      verified: true,
    });
    const content = fixtureContent();
    content.overview.goal = 'The valve needs ２５ turns.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).not.toContain('２５');
  });

  it('masks a measurement written with full-width digits', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await db.insert(schema.measurements).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Board length',
      value: 45,
      unit: 'cm',
      source: 'user',
    });
    const content = fixtureContent();
    content.overview.goal = 'The board is ４５ cm long.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).not.toContain('４５');
  });

  it('does not replace a measurement value that is part of a longer decimal number', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await db.insert(schema.measurements).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Board length',
      value: 45,
      unit: 'cm',
      source: 'user',
    });
    const content = fixtureContent();
    content.overview.goal = 'The board is 45.4 cm long.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).toContain('45.4 cm');
  });

  it('does not replace a measurement value that is part of a longer decimal number in Arabic digits', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: 'إصلاح تسريب الحنفية في المطبخ.',
    });
    await confirmProduct(db, userId, projectId, {
      itemType: 'حنفية مطبخ',
      manufacturer: 'أكوا',
      model: '28281 GB',
    });
    await db.insert(schema.measurements).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Board length',
      value: 45,
      unit: 'cm',
      source: 'user',
    });
    const content = fixtureContent();
    content.overview.goal = 'طول اللوح ٤٥٫٤ سم.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).toContain('٤٥٫٤ سم');
  });

  it('does not mask a fact value inside a longer decimal number', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await db.insert(schema.facts).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Valve turns',
      value: '25',
      unit: '',
      quote: 'Turn the valve 25 times.',
      trust: 'manufacturer',
      verified: true,
    });
    const content = fixtureContent();
    content.overview.goal = 'The valve needs 25.4 turns.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).toContain('25.4 turns');
  });

  it('does not save a fix when the privacy model returns an object with no quote fields', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    registerScript('fixes.privacy', () => ({}));
    const content = fixtureContent();
    content.overview.goal = 'Ask Layla Mansour about the leaking tap.';
    await saveGuideVersion(projectId, content, 'test', { db });

    expect(await db.select().from(schema.fixLibrary)).toEqual([]);
  });

  it('does not copy a short fact quote into the shared fix', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await db.insert(schema.facts).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Helper label',
      value: '7',
      unit: '',
      quote: 'Ali',
      trust: 'manufacturer',
      verified: true,
    });
    const content = fixtureContent();
    content.overview.goal = 'Ask Ali to hold the cap and turn screw 7.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).not.toContain('Ali');
  });

  it('removes a visual label from the captured copy', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await db.insert(schema.visuals).values({
      id: crypto.randomUUID(),
      projectId,
      kind: 'illustration',
      label: 'MY-VISUAL-LABEL',
      status: 'ready',
    });
    const content = fixtureContent();
    content.overview.goal = 'See MY-VISUAL-LABEL for the valve position.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).not.toContain('MY-VISUAL-LABEL');
  });

  it('removes privacy quotes returned as an array with collapsed whitespace', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    registerScript('fixes.privacy', () => ['Layla   Mansour']);
    const content = fixtureContent();
    content.overview.goal = 'Ask Layla Mansour about the valve.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal.toLowerCase()).not.toContain('layla mansour');
  });

  it('does not treat an inactive duplicate as blocking a new capture', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    await confirmProduct(db, userId, projectId);
    await saveGuideVersion(projectId, fixtureContent(), 'first', { db });
    const firstRows = await db.select().from(schema.fixLibrary);
    expect(firstRows).toHaveLength(1);
    await db
      .update(schema.fixLibrary)
      .set({ status: 'review' })
      .where(eq(schema.fixLibrary.id, firstRows[0]!.id));

    await saveGuideVersion(projectId, fixtureContent(), 'second', { db });
    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(2);
    expect(rows.filter((row) => row.status === 'active')).toHaveLength(1);
  });

  it('replaces fact tokens with whitespace or an unknown id with need tokens', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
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
    const content = fixtureContent();
    content.overview.goal = `Tighten {{ fact : ${factId} }} and note {{fact:missing}}.`;
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).toContain('{{need:Valve body torque}}');
    expect(goal).toContain('{{need:value}}');
    expect(rows[0]?.topics).toEqual(
      expect.arrayContaining(['Valve body torque', 'value']),
    );
  });

  it('skips a guide with unresolved reference errors even when ok is true', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await saveGuideVersion(projectId, fixtureContent(), 'test', {
      db,
      checks: {
        ok: true,
        valid: true,
        passed: true,
        unresolvedReferenceErrors: [
          { code: 'missing_fact', path: 'steps[0].title', ref: 'f1' },
        ],
      },
    });
    expect(await db.select().from(schema.fixLibrary)).toEqual([]);
  });

  it('stores the guide locale, risk level and general_ai trust', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: 'إصلاح تسريب الحنفية في المطبخ.',
    });
    await confirmProduct(db, userId, projectId, {
      itemType: 'حنفية مطبخ',
      manufacturer: 'أكوا',
      model: '28281 GB',
    });
    await saveGuideVersion(projectId, fixtureContent(), 'test', {
      db,
      locale: 'ar',
      riskLevel: 'caution',
    });
    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.locale).toBe('ar');
    expect(rows[0]?.riskLevel).toBe('caution');
    expect(rows[0]?.trust).toBe('general_ai');
  });

  it('does not capture a guide that is not ready', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    const guideId = crypto.randomUUID();
    const now = new Date();
    await db.insert(schema.guides).values({
      id: guideId,
      projectId,
      version: 1,
      locale: 'en',
      content: fixtureContent() as unknown as Record<string, unknown>,
      riskLevel: 'low',
      status: 'draft',
      trust: 'general_ai',
      checks: {},
      createdAt: now,
      updatedAt: now,
    });

    expect(await captureFixFromGuide(guideId, { db })).toBeNull();
    expect(await db.select().from(schema.fixLibrary)).toEqual([]);
  });
});
