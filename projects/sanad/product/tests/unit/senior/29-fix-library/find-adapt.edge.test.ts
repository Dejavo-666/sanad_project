import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { adaptFix } from '@/modules/fixes/adapt';
import { findReusableFix, searchFixes } from '@/modules/fixes/service';
import { normalizeModelKey } from '@/modules/fixes/types';
import { clearScripts, registerScript, resetAiForTests } from '@/server/ai';
import type { ScriptInput } from '@/server/ai/scripted';
import arFixes from '../../../../messages/ar/fixes.json';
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

describe('senior fix library find and adapt edge cases', () => {
  let savedEnv: SavedEnv;
  let db: Db;

  beforeEach(async () => {
    savedEnv = saveEnv();
    setupTestEnv();
    resetAiForTests();
    clearScripts();
    db = await createTestDb();
  });

  afterEach(() => {
    clearScripts();
    resetAiForTests();
    restoreEnv(savedEnv);
  });

  it('builds the same model key from case, spacing, punctuation and Arabic digits', () => {
    const expected = 'wan28281gb';
    expect(normalizeModelKey('WAN', '28281 GB')).toBe(expected);
    expect(normalizeModelKey('wan', '28281-GB')).toBe(expected);
    expect(normalizeModelKey('Wan', '28281.gb')).toBe(expected);
    expect(normalizeModelKey('WAN', '٢٨٢٨١- GB')).toBe(expected);
    expect(normalizeModelKey('WAN', '۲۸۲۸۱ GB')).toBe(expected);
    expect(normalizeModelKey('WAN', '   ')).toBeNull();
    expect(normalizeModelKey(null, '28281')).toBeNull();
  });

  it('finds the same model when the stored model key uses dashes and Arabic digits', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA, {
      modelKey: 'WAN-٢٨٢٨١-GB',
    });
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen faucet is dripping at the base of the spout.',
    });
    await confirmProduct(db, userB, projectId, {
      manufacturer: 'WAN',
      model: '٢٨٢٨١ GB',
    });
    const ctx = await makeReuseContext(db, userB, projectId);
    const found = await findReusableFix(ctx, projectId);
    expect(found).toMatchObject({ fixId, label: 'same_model' });
  });

  it('finds same_type when the Arabic product type differs only in taa marbuta and haa', async () => {
    const userA = await seedUser(db, 'ar');
    const userB = await seedUser(db, 'ar');
    await insertFix(db, userA, {
      productType: 'حنفية مطبخ',
      manufacturer: 'أكوا',
      modelKey: null,
      faultKey: 'تسريب ماء من قاعدة حنفية المطبخ',
      symptoms: ['ينقط الماء من الصنبور', 'تسرب تحت الحوض'],
      locale: 'ar',
    });
    const projectId = await seedProject(db, userB, {
      goal: 'الحنفية في المطبخ تنقط الماء من قاعدة الصنبور.',
      categorySlug: 'plumbing',
    });
    await confirmProduct(db, userB, projectId, {
      itemType: 'حنفيه مطبخ',
      manufacturer: 'أكوا',
      model: null,
    });
    const ctx = await makeReuseContext(db, userB, projectId);
    const found = await findReusableFix(ctx, projectId);
    expect(found).not.toBeNull();
    expect(found?.label).toBe('same_type');
  });

  it('finds same_type when the Arabic product type differs only in harakat', async () => {
    const userA = await seedUser(db, 'ar');
    const userB = await seedUser(db, 'ar');
    await insertFix(db, userA, {
      productType: 'حَنَفِيَّة مَطْبَخ',
      manufacturer: 'أكوا',
      modelKey: null,
      faultKey: 'تسريب ماء من قاعدة حنفية المطبخ',
      symptoms: ['ينقط الماء من الصنبور', 'تسرب تحت الحوض'],
      locale: 'ar',
    });
    const projectId = await seedProject(db, userB, {
      goal: 'الحنفية في المطبخ تنقط الماء من قاعدة الصنبور.',
      categorySlug: 'plumbing',
    });
    await confirmProduct(db, userB, projectId, {
      itemType: 'حنفية مطبخ',
      manufacturer: 'أكوا',
      model: null,
    });
    const ctx = await makeReuseContext(db, userB, projectId);
    const found = await findReusableFix(ctx, projectId);
    expect(found).not.toBeNull();
    expect(found?.label).toBe('same_type');
  });

  it('finds same_type when the Arabic manufacturer differs only in alef forms', async () => {
    const userA = await seedUser(db, 'ar');
    const userB = await seedUser(db, 'ar');
    await insertFix(db, userA, {
      productType: 'حنفية مطبخ',
      manufacturer: 'أكوا',
      modelKey: 'aq100',
      faultKey: 'تسريب ماء من قاعدة حنفية المطبخ',
      symptoms: ['ينقط الماء من الصنبور', 'تسرب تحت الحوض'],
      locale: 'ar',
    });
    const projectId = await seedProject(db, userB, {
      goal: 'الحنفية في المطبخ تنقط الماء من قاعدة الصنبور.',
      categorySlug: 'plumbing',
    });
    await confirmProduct(db, userB, projectId, {
      itemType: 'حنفية مطبخ',
      manufacturer: 'اكوا',
      model: 'AQ-200',
    });
    const ctx = await makeReuseContext(db, userB, projectId);
    const found = await findReusableFix(ctx, projectId);
    expect(found).not.toBeNull();
    expect(found?.label).toBe('same_type');
  });

  it('finds same_model when the description contains a zero-width space inside a word', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA);
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is lea\u200bking at the spout base.',
      categorySlug: 'plumbing',
    });
    await confirmProduct(db, userB, projectId, {
      itemType: 'Kitchen tap',
      manufacturer: 'WAN',
      model: '28281 GB',
    });
    const ctx = await makeReuseContext(db, userB, projectId);
    const found = await findReusableFix(ctx, projectId);
    expect(found).toMatchObject({ fixId, label: 'same_model' });
  });

  it('ignores fixes written at a lower risk level and accepts equal or higher risk', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    await insertFix(db, userA, { riskLevel: 'low' });
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    await confirmProduct(db, userB, projectId);

    const cautionCtx = await makeReuseContext(db, userB, projectId, {
      riskLevel: 'caution',
    });
    expect(await findReusableFix(cautionCtx, projectId)).toBeNull();

    const cautionId = await insertFix(db, userA, { riskLevel: 'caution' });
    expect(await findReusableFix(cautionCtx, projectId)).toMatchObject({
      fixId: cautionId,
      label: 'same_model',
    });

    const highCtx = await makeReuseContext(db, userB, projectId, {
      riskLevel: 'high',
    });
    expect(await findReusableFix(highCtx, projectId)).toBeNull();
    const highId = await insertFix(db, userA, { riskLevel: 'high' });
    expect(await findReusableFix(highCtx, projectId)).toMatchObject({
      fixId: highId,
      label: 'same_model',
    });
  });

  it('excludes review, hidden and other-category fixes', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA, { status: 'review' });
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    await confirmProduct(db, userB, projectId);
    const ctx = await makeReuseContext(db, userB, projectId);

    expect(await findReusableFix(ctx, projectId)).toBeNull();
    await db
      .update(schema.fixLibrary)
      .set({ status: 'hidden' })
      .where(eq(schema.fixLibrary.id, fixId));
    expect(await findReusableFix(ctx, projectId)).toBeNull();
    await db
      .update(schema.fixLibrary)
      .set({ status: 'active', categorySlug: 'appliances' })
      .where(eq(schema.fixLibrary.id, fixId));
    expect(await findReusableFix(ctx, projectId)).toBeNull();
    await db
      .update(schema.fixLibrary)
      .set({ categorySlug: 'plumbing' })
      .where(eq(schema.fixLibrary.id, fixId));
    expect(await findReusableFix(ctx, projectId)).toMatchObject({
      fixId,
      label: 'same_model',
    });
  });

  it('prefers a fix with more solved outcomes over a newer fix with the same meaning', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    await confirmProduct(db, userB, projectId);
    const solvedId = await insertFix(db, userA, {
      solved: 5,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });
    await insertFix(db, userA, {
      solved: 0,
      updatedAt: new Date('2026-02-01T00:00:00.000Z'),
      createdAt: new Date('2026-02-01T00:00:00.000Z'),
    });
    const ctx = await makeReuseContext(db, userB, projectId);
    expect(await findReusableFix(ctx, projectId)).toMatchObject({
      fixId: solvedId,
      label: 'same_model',
    });
  });

  it('uses symptoms from the latest identification to find the same model', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA);
    const projectId = await seedProject(db, userB, {
      goal: 'Something is wrong with the tap.',
    });
    await confirmProduct(db, userB, projectId, {
      possibleFaults: [
        {
          fault: 'Worn cartridge',
          likelihood: 'high',
          signs: ['water drips from the spout base', 'leak under the kitchen tap'],
        },
      ],
    });
    const ctx = await makeReuseContext(db, userB, projectId);
    expect(await findReusableFix(ctx, projectId)).toMatchObject({
      fixId,
      label: 'same_model',
    });
  });

  it('searches only active fixes, honors the limit and returns nothing for blank queries', async () => {
    const userA = await seedUser(db);
    const activeId = await insertFix(db, userA);
    await insertFix(db, userA, { status: 'review' });
    const results = await searchFixes('kitchen tap leak', 5, { db });
    expect(results.map((item) => item.id)).toEqual([activeId]);
    expect(await searchFixes('   ', 5, { db })).toEqual([]);
    expect(await searchFixes('kitchen tap leak', 1, { db })).toHaveLength(1);
  });

  it('searches Arabic fixes with diacritics and taa marbuta variants', async () => {
    const userA = await seedUser(db, 'ar');
    const fixId = await insertFix(db, userA, {
      productType: 'حنفية مطبخ',
      manufacturer: 'أكوا',
      faultKey: 'تسريب حَنَفِيَّة المطبخ من قاعدة الصنبور',
      symptoms: ['تقطر الماء من الصنبور'],
      locale: 'ar',
    });
    const results = await searchFixes('تسريب حنفيه', 5, { db });
    expect(results.map((item) => item.id)).toContain(fixId);
  });

  it('adapts an active fix using verified facts and measurements and replaces leftover need tokens', async () => {
    const userB = await seedUser(db);
    const projectId = await seedProject(db, userB, {
      goal: 'Replace the leaking kitchen tap cartridge at the spout base.',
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
    const fixContent = fixtureContent();
    fixContent.overview.goal =
      'Fit the cartridge. Check {{need:Valve body torque}} first.';
    const fixId = await insertFix(db, userB, {
      content: fixContent,
      topics: ['Valve body torque'],
    });

    let capturedPrompt = '';
    const adapted = fixtureContent();
    adapted.overview.goal = 'Tighten {{need:Valve body torque}} and fit the tap.';
    registerScript('fixes.adapt', (input) => {
      capturedPrompt = promptText(input);
      return adapted;
    });

    const ctx = await makeReuseContext(db, userB, projectId, { locale: 'en' });
    const result = await adaptFix(ctx, projectId, {
      fixId,
      score: 1,
      label: 'same_model',
    });

    expect(capturedPrompt).toContain(`{{fact:${factId}}}`);
    expect(capturedPrompt).toContain('Valve body torque');
    expect(capturedPrompt).toContain('Spout thread diameter');
    expect(capturedPrompt).toContain('12.5');
    expect(capturedPrompt).toContain('kitchen mixer tap');
    expect(result.overview.goal).not.toContain('{{need:');
    expect(result.overview.goal).toContain('Valve body torque');
    expect(result.overview.goal).toContain('manual');
  });

  it('uses the Arabic lookup phrase when adapting for an Arabic user', async () => {
    const userB = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userB, {
      goal: 'استبدال خرطوشة الحنفية المسرّبة في المطبخ.',
    });
    await confirmProduct(db, userB, projectId, {
      itemType: 'حنفية مطبخ',
      manufacturer: 'أكوا',
      model: '28281 GB',
    });
    const fixId = await insertFix(db, userB, {
      topics: ['Valve body torque'],
    });
    const adapted = fixtureContent();
    adapted.overview.goal = '{{need:Valve body torque}}';
    registerScript('fixes.adapt', () => adapted);
    const ctx = await makeReuseContext(db, userB, projectId, { locale: 'ar' });
    const result = await adaptFix(ctx, projectId, {
      fixId,
      score: 1,
      label: 'same_model',
    });
    expect(result.overview.goal).toBe(
      arFixes.page.needLookup.replace('{name}', 'Valve body torque'),
    );
  });

  it('does not send unverified facts to the adapt call', async () => {
    const userB = await seedUser(db);
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen tap handle is stiff and hard to turn.',
    });
    await confirmProduct(db, userB, projectId);
    const factId = crypto.randomUUID();
    await db.insert(schema.facts).values({
      id: factId,
      projectId,
      name: 'Handle torque',
      value: '999',
      unit: 'Nm',
      quote: 'Tighten the handle to 999 Nm.',
      trust: 'manufacturer',
      verified: false,
    });
    const fixId = await insertFix(db, userB, { topics: ['Handle torque'] });
    let capturedPrompt = '';
    registerScript('fixes.adapt', (input) => {
      capturedPrompt = promptText(input);
      return fixtureContent();
    });
    const ctx = await makeReuseContext(db, userB, projectId);
    await adaptFix(ctx, projectId, { fixId, score: 1, label: 'same_model' });
    expect(capturedPrompt).not.toContain(factId);
    expect(capturedPrompt).not.toContain('999');
  });

  it('refuses to adapt a fix that is no longer active', async () => {
    const userB = await seedUser(db);
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    await confirmProduct(db, userB, projectId);
    const fixId = await insertFix(db, userB, { status: 'review' });
    const ctx = await makeReuseContext(db, userB, projectId);
    await expect(
      adaptFix(ctx, projectId, { fixId, score: 1, label: 'same_model' }),
    ).rejects.toThrow('fix_not_found');
  });
});
