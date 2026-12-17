import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { updateProfile } from '@/modules/accounts/service';
import { setFixJobDepsForTests } from '@/modules/fixes/capture';
import { registerFixLibrary } from '@/modules/fixes/register';
import {
  guideReadyListeners,
  guideReuseProviders,
  saveGuideVersion,
} from '@/modules/guides/service';
import { completeProject, completionListeners } from '@/modules/records/service';
import {
  clearScripts,
  registerScript,
  resetAiForTests,
  setScriptFailure,
} from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  confirmProduct,
  fixtureContent,
  insertFix,
  restoreEnv,
  saveEnv,
  seedProject,
  seedUser,
  setupTestEnv,
  type SavedEnv,
} from './helpers';

describe('senior fix library capture edge cases', () => {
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

  it('removes e-mails, phones, disallowed and protocol-relative links, and data images while keeping manufacturer links', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await db
      .insert(schema.manufacturerDomains)
      .values({ domain: 'acme-taps.example', manufacturer: 'Acme' })
      .onConflictDoNothing();

    const content = fixtureContent();
    content.overview.goal =
      'Contact layla@example.com or +962 791234567 or (06) 123 4567. Links: https://evil.example/private, //cdn.evil.example/x, data:image/png;base64,AAAA. Manual: https://WWW.ACME-TAPS.EXAMPLE/manual';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).not.toContain('layla@example.com');
    expect(goal).not.toContain('791234567');
    expect(goal).not.toContain('(06) 123 4567');
    expect(goal).not.toContain('evil.example');
    expect(goal).not.toContain('cdn.evil.example');
    expect(goal).not.toContain('data:image');
    expect(goal).toContain('WWW.ACME-TAPS.EXAMPLE/manual');
  });

  it('removes local phone numbers written in Arabic-Indic and Persian digits', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: 'إصلاح تسريب الحنفية في المطبخ.',
    });
    await confirmProduct(db, userId, projectId, {
      itemType: 'حنفية مطبخ',
      manufacturer: 'أكوا',
      model: '28281 GB',
    });
    const phones = ['٠٧٩١٢٣٤٥٦٧', '۰۷۹۱۲۳۴۵۶۷'];
    const content = fixtureContent();
    content.overview.goal = `اتصل بي على ${phones[0]} أو ${phones[1]} قبل الزيارة.`;
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const serialized = JSON.stringify(rows[0]?.content);
    for (const phone of phones) {
      expect(serialized).not.toContain(phone);
    }
  });

  it('masks decimal-comma measurements written with Arabic-Indic digits', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: 'قياس طول الحافة قبل القص.',
    });
    await confirmProduct(db, userId, projectId, {
      itemType: 'لوح خشب',
      manufacturer: 'أكوا',
      model: '28281 GB',
    });
    await db.insert(schema.measurements).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Board length',
      value: 12.5,
      unit: 'cm',
      source: 'user',
    });
    const content = fixtureContent();
    content.overview.goal = 'الطول المطلوب ١٢٫٥ سم للحافة.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const row = (await db.select().from(schema.fixLibrary))[0];
    expect(row).toBeDefined();
    expect(JSON.stringify(row?.content)).not.toContain('١٢٫٥');
  });

  it('does not mask a measured value inside a longer Arabic-Indic or Persian number', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: 'قياس طول اللوح قبل التثبيت.',
    });
    await confirmProduct(db, userId, projectId, {
      itemType: 'لوح خشب',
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
    content.overview.goal =
      'طول اللوح ١٤٥ سم واللوح الثاني ۱۴۵ سم.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const row = (await db.select().from(schema.fixLibrary))[0];
    expect(row).toBeDefined();
    const goal = (
      row?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).toContain('١٤٥ سم');
    expect(goal).toContain('۱۴۵ سم');
  });

  it('does not copy a single-digit fact value into the shared fix', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await db.insert(schema.facts).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Cap screw size',
      value: '7',
      unit: '',
      quote: 'Use the size 7 screw for the cap.',
      trust: 'manufacturer',
      verified: true,
    });
    const content = fixtureContent();
    content.overview.goal = 'The cap uses screw 7.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const row = (await db.select().from(schema.fixLibrary))[0];
    expect(row).toBeDefined();
    const goal = (
      row?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).not.toMatch(/\b7\b/);
  });

  it('masks an Arabic-Indic fact value written with Latin digits in the guide', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: 'إصلاح الصمام في المطبخ.',
    });
    await confirmProduct(db, userId, projectId, {
      itemType: 'حنفية مطبخ',
      manufacturer: 'أكوا',
      model: '28281 GB',
    });
    await db.insert(schema.facts).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'عدد اللفات',
      value: '٢٥',
      unit: '',
      quote: 'أدر الصمام ٢٥ مرة.',
      trust: 'manufacturer',
      verified: true,
    });
    const content = fixtureContent();
    content.overview.goal = 'The valve needs 25 turns.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const row = (await db.select().from(schema.fixLibrary))[0];
    expect(row).toBeDefined();
    const goal = (
      row?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).not.toContain('25');
  });

  it('removes a bare disallowed domain link without a scheme or www prefix', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    const content = fixtureContent();
    content.overview.goal = 'See evil.example/private for the photo.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const row = (await db.select().from(schema.fixLibrary))[0];
    expect(row).toBeDefined();
    expect(JSON.stringify(row?.content)).not.toContain('evil.example');
  });

  it('removes quotes returned by the privacy model and ignores missing quotes', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    registerScript('fixes.privacy', () => ({
      quotes: ['Layla Mansour', 'this text is not in the guide'],
    }));
    const content = fixtureContent();
    content.overview.goal = 'Ask LAYLA MANSOUR about the leaking tap.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal.toLowerCase()).not.toContain('layla mansour');
  });

  it('does not save a fix when the privacy model call fails or returns malformed data', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    setScriptFailure('fixes.privacy', 'ai_failed');
    await saveGuideVersion(projectId, fixtureContent(), 'test', { db });
    expect(await db.select().from(schema.fixLibrary)).toEqual([]);

    setScriptFailure('fixes.privacy', null);
    registerScript('fixes.privacy', () => null);
    const secondProject = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge under the sink.',
    });
    await confirmProduct(db, userId, secondProject);
    await saveGuideVersion(secondProject, fixtureContent(), 'test', { db });
    expect(await db.select().from(schema.fixLibrary)).toEqual([]);
  });

  it('stops capturing when sharing is turned off through the profile and captures again when it is turned on', async () => {
    const userId = await seedUser(db);
    await updateProfile(userId, { shareFixes: false }, db);
    const firstProject = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, firstProject);
    await saveGuideVersion(firstProject, fixtureContent(), 'test', { db });
    expect(await db.select().from(schema.fixLibrary)).toEqual([]);

    await updateProfile(userId, { shareFixes: true }, db);
    const secondProject = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge under the sink.',
    });
    await confirmProduct(db, userId, secondProject);
    await saveGuideVersion(secondProject, fixtureContent(), 'test', { db });
    expect(await db.select().from(schema.fixLibrary)).toHaveLength(1);
  });

  it('skips a guide that already reused a fix and records one use without saving a second fix', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA, { modelKey: 'wan28281gb' });
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen mixer tap is dripping at the spout base.',
    });
    await confirmProduct(db, userB, projectId);
    const saved = await saveGuideVersion(projectId, fixtureContent(), 'reused', {
      db,
      checks: {
        ok: true,
        reusedFrom: { fixId, label: 'same_model' },
      },
    });

    expect(await db.select().from(schema.fixLibrary)).toHaveLength(1);
    const fixRow = (await db.select().from(schema.fixLibrary))[0];
    expect(fixRow?.uses).toBe(1);
    const uses = await db
      .select()
      .from(schema.fixLibraryUses)
      .where(eq(schema.fixLibraryUses.fixId, fixId));
    expect(uses).toHaveLength(1);
    expect(uses[0]?.guideId).toBe(saved.id);
    expect(uses[0]?.outcome).toBeNull();
  });

  it('skips guides with unresolved check failures', async () => {
    const userId = await seedUser(db);
    const firstProject = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, firstProject);
    await saveGuideVersion(firstProject, fixtureContent(), 'test', {
      db,
      checks: { ok: true, failed: true },
    });

    const secondProject = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge under the sink.',
    });
    await confirmProduct(db, userId, secondProject);
    await saveGuideVersion(secondProject, fixtureContent(), 'test', {
      db,
      checks: { referenceErrors: [{ code: 'missing_fact' }] },
    });
    expect(await db.select().from(schema.fixLibrary)).toEqual([]);
  });

  it('skips a repair project without confirmation but captures a build project without a product', async () => {
    const userId = await seedUser(db);
    const repairProject = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await saveGuideVersion(repairProject, fixtureContent(), 'test', { db });
    expect(await db.select().from(schema.fixLibrary)).toEqual([]);

    const buildProject = await seedProject(db, userId, {
      goal: 'Build a simple wooden plant shelf.',
      kind: 'build',
      categorySlug: 'plumbing',
    });
    await saveGuideVersion(buildProject, fixtureContent(), 'test', { db });
    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.modelKey).toBeNull();
  });

  it('does not save a duplicate active fix for the same category, model and meaning', async () => {
    const userId = await seedUser(db);
    const firstProject = await seedProject(db, userId, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    await confirmProduct(db, userId, firstProject);
    await saveGuideVersion(firstProject, fixtureContent(), 'test', { db });
    expect(await db.select().from(schema.fixLibrary)).toHaveLength(1);

    const secondProject = await seedProject(db, userId, {
      goal: 'Kitchen tap dripping from the spout base.',
    });
    await confirmProduct(db, userId, secondProject);
    await saveGuideVersion(secondProject, fixtureContent(), 'test', { db });
    expect(await db.select().from(schema.fixLibrary)).toHaveLength(1);
  });

  it('counts the outcome of the source project once even when the project is completed again', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await saveGuideVersion(projectId, fixtureContent(), 'test', { db });
    expect(await db.select().from(schema.fixLibrary)).toHaveLength(1);

    await completeProject(userId, projectId, { outcome: 'solved' }, { db });
    let row = (await db.select().from(schema.fixLibrary))[0];
    expect(row?.solved).toBe(1);
    expect(row?.notSolved).toBe(0);

    await completeProject(userId, projectId, { outcome: 'not_solved' }, { db });
    row = (await db.select().from(schema.fixLibrary))[0];
    expect(row?.solved).toBe(1);
    expect(row?.notSolved).toBe(0);
  });
});
