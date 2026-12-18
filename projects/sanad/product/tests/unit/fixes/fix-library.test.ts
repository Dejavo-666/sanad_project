import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  completeProject,
  completionListeners,
} from '@/modules/records/service';
import {
  findReusableFix,
  getFix,
  listFixesForReview,
  removeFixesForUser,
  reportFix,
  searchFixes,
} from '@/modules/fixes/service';
import { registerFixLibrary } from '@/modules/fixes/register';
import { setFixJobDepsForTests } from '@/modules/fixes/capture';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import {
  generateGuide,
  getActiveGuide,
  guideReadyListeners,
  guideReuseProviders,
  saveGuideVersion,
} from '@/modules/guides/service';
import { assessRisk } from '@/modules/safety/service';
import { getProject, createProject } from '@/modules/projects/service';
import { getConfirmedProduct } from '@/modules/identification/service';
import {
  clearScripts,
  createAi,
  registerScript,
  resetAiForTests,
} from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';

const TEST_SECRET = 'sanad-fixes-unit-test-secret-0123456789abcdef';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

async function seedUser(db: Db, locale: 'en' | 'ar' = 'en'): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Fix User',
    email: `fix-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale,
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

async function seedProject(
  db: Db,
  userId: string,
  input: {
    goal: string;
    title?: string;
    categorySlug?: string;
    kind?: schema.ProjectKind;
  },
): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal: input.goal,
      title: input.title ?? null,
      kind: input.kind ?? 'repair',
      categorySlug: input.categorySlug ?? 'plumbing',
    },
    { db },
  );
  return project.id;
}

async function confirmProduct(
  db: Db,
  userId: string,
  projectId: string,
  input: {
    itemType?: string;
    manufacturer?: string;
    model?: string;
    serial?: string;
  } = {},
): Promise<void> {
  const id = crypto.randomUUID();
  const now = new Date();
  const attributes: Array<Record<string, unknown>> = [
    {
      key: 'manufacturer',
      label: 'Manufacturer',
      value: input.manufacturer ?? 'Aqua',
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label',
    },
    {
      key: 'model',
      label: 'Model',
      value: input.model ?? 'WAN 28281 GB',
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label',
    },
  ];
  if (input.serial) {
    attributes.push({
      key: 'serial',
      label: 'Serial number',
      value: input.serial,
      confidence: 95,
      basis: 'read_from_label',
      evidence: 'Label',
    });
  }
  const itemType = input.itemType ?? 'Kitchen tap';
  await db.insert(schema.identifications).values({
    id,
    projectId,
    version: 1,
    status: 'confirmed',
    confirmedByUserAt: now,
    result: {
      itemType,
      attributes,
      candidates: [{ name: itemType, confidence: 95, reasons: [], against: [] }],
      possibleFaults: [],
      needed: [],
      enoughToProceed: true,
      reasonIfNot: null,
      safetyNow: null,
      confirmedWithDoubt: false,
      selectedCandidate: itemType,
    },
    createdAt: now,
    updatedAt: now,
  });
  await db
    .update(schema.projects)
    .set({ confirmedIdentificationId: id, status: 'ready', updatedAt: now })
    .where(and(eq(schema.projects.id, projectId), eq(schema.projects.userId, userId)));
}

async function assessLow(db: Db, projectId: string): Promise<void> {
  registerScript('safety.assess', () => ({
    level: 'low',
    hazards: [],
    missingInformation: [],
    ruleIds: [],
  }));
  await assessRisk(projectId, null, null, { db });
}

describe('shared fix library', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;

  beforeEach(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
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
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
    resetEnvForTests();
  });

  it('captures a copy without facts, measurements, serials, contacts, notes, photo references or disallowed links', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
      title: 'My private kitchen tap repair',
    });
    await confirmProduct(db, userId, projectId, {
      serial: 'SN-SECRET-998877',
    });
    const factId = crypto.randomUUID();
    await db.insert(schema.facts).values({
      id: factId,
      projectId,
      name: 'Valve body torque',
      value: '9876',
      unit: 'Nm',
      quote: 'Tighten the valve body to 9876 Nm after refitting the seal.',
      trust: 'manufacturer',
      verified: true,
    });
    await db.insert(schema.measurements).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Pipe outer size',
      value: 45,
      unit: 'mm',
      source: 'user',
    });
    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId,
      kind: 'image',
      mime: 'image/jpeg',
      size: 10,
      storageKey: `${userId}/${uploadId}/secret-photo.jpg`,
      thumbKey: null,
      originalName: 'secret-photo.jpg',
      sha256: 'abc',
    });
    await db.insert(schema.projectUploads).values({
      id: crypto.randomUUID(),
      projectId,
      uploadId,
      role: 'before',
    });
    const docId = crypto.randomUUID();
    await db.insert(schema.documents).values({
      id: docId,
      ownerId: userId,
      title: 'My private uploaded manual',
      sourceType: 'user',
      status: 'ready',
    });
    await db.insert(schema.projectDocuments).values({
      id: crypto.randomUUID(),
      projectId,
      documentId: docId,
    });
    await db.insert(schema.projectEvents).values({
      id: crypto.randomUUID(),
      projectId,
      type: 'problem',
      data: { notes: 'MY-SECRET-NOTE from the kitchen notebook' },
    });

    registerScript('fixes.privacy', () => ({
      quotes: ['12 Secret Street'],
    }));

    const content = fixtureContent();
    content.overview.goal = `Contact layla@example.com or +962 791234567 from 12 Secret Street. Serial SN-SECRET-998877. Photo /api/uploads/${uploadId}/file. Note: MY-SECRET-NOTE from the kitchen notebook. Read https://evil.example/private and https://www.bosch-home.com/manual. Tighten {{fact:${factId}}} and measure 45 mm.`;
    content.overview.limitations = [
      'See the user manual ' + docId + '.',
      'Secret photo secret-photo.jpg.',
    ];
    content.steps[0]!.factIds = [factId];
    content.sources = [
      {
        documentId: docId,
        title: 'My private uploaded manual',
        pages: '1',
        trust: 'user_document',
      },
    ];

    await saveGuideVersion(projectId, content, 'test', { db });
    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const serialized = JSON.stringify(rows[0]);
    expect(serialized).not.toContain('9876');
    expect(serialized).not.toContain('45 mm');
    expect(serialized).not.toContain('SN-SECRET-998877');
    expect(serialized).not.toContain('layla@example.com');
    expect(serialized).not.toContain('791234567');
    expect(serialized).not.toContain('12 Secret Street');
    expect(serialized).not.toContain('MY-SECRET-NOTE');
    expect(serialized).not.toContain(uploadId);
    expect(serialized).not.toContain('secret-photo.jpg');
    expect(serialized).not.toContain(docId);
    expect(serialized).not.toContain('evil.example');
    expect(serialized).toContain('https://www.bosch-home.com/manual');
    expect(serialized).toContain('{{need:Valve body torque}}');
    expect(rows[0]?.topics).toContain('Valve body torque');
    expect(rows[0]?.content).toMatchObject({ sources: [] });
  });

  it('does not capture when sharing is off, and removes fixes saved by the user', async () => {
    const userId = await seedUser(db);
    await db
      .update(schema.userProfiles)
      .set({ shareFixes: false })
      .where(eq(schema.userProfiles.userId, userId));
    const projectId = await seedProject(db, userId, {
      goal: 'Fix the leaking kitchen tap under the sink.',
    });
    await confirmProduct(db, userId, projectId);
    await saveGuideVersion(projectId, fixtureContent(), 'test', { db });
    expect(await db.select().from(schema.fixLibrary)).toEqual([]);

    await db
      .update(schema.userProfiles)
      .set({ shareFixes: true })
      .where(eq(schema.userProfiles.userId, userId));
    const secondProject = await seedProject(db, userId, {
      goal: 'Replace the leaking kitchen tap cartridge under the sink.',
    });
    await confirmProduct(db, userId, secondProject);
    await saveGuideVersion(secondProject, fixtureContent(), 'test', { db });
    expect(await db.select().from(schema.fixLibrary)).toHaveLength(1);
    const removed = await removeFixesForUser(userId, { db });
    expect(removed.removed).toBe(1);
    expect(await db.select().from(schema.fixLibrary)).toEqual([]);
  });

  it('finds the same leak from other words and Arabic, not a different fault, and respects risk level', async () => {
    const userA = await seedUser(db);
    const projectA = await seedProject(db, userA, {
      goal: 'Leaking kitchen mixer tap at the spout base.',
    });
    await confirmProduct(db, userA, projectA, {
      manufacturer: 'WAN',
      model: '28281GB',
    });
    await saveGuideVersion(projectA, fixtureContent(), 'test', { db });
    const fixRows = await db.select().from(schema.fixLibrary);
    expect(fixRows).toHaveLength(1);
    expect(fixRows[0]?.modelKey).toBe('wan28281gb');

    const ai = createAi({ db });
    const userB = await seedUser(db, 'ar');
    const projectB = await seedProject(db, userB, {
      goal: 'الحنفية في المطبخ تسرب الماء من قاعدة الصنبور.',
      title: 'تسريب الحنفية',
    });
    await confirmProduct(db, userB, projectB, {
      manufacturer: 'wan',
      model: '28281 gb',
    });
    const productB = await getConfirmedProduct(userB, projectB, { db });
    const projectDetailB = await getProject(userB, projectB, { db });
    const ctx = {
      db,
      ai,
      userId: userB,
      projectId: projectB,
      purpose: 'guides.generate' as const,
      locale: 'ar' as const,
      riskLevel: 'low' as const,
      risk: null,
      country: 'JO',
      units: 'metric' as const,
      experience: 'beginner' as const,
      project: projectDetailB,
      product: productB,
      doubt: false,
      documents: [],
      facts: [],
      measurements: [],
      passages: [],
      trust: 'general_ai' as const,
    };
    const reworded = await findReusableFix(
      { ...ctx, project: { ...projectDetailB, goal: 'My kitchen faucet is dripping from the base of the spout.' } },
      projectB,
    );
    expect(reworded?.label).toBe('same_model');
    const arabic = await findReusableFix(ctx, projectB);
    expect(arabic?.label).toBe('same_model');

    const otherFaultProject = await seedProject(db, userB, {
      goal: 'The kitchen tap handle is stiff and hard to turn.',
      title: 'Stiff tap handle',
    });
    await confirmProduct(db, userB, otherFaultProject, {
      manufacturer: 'WAN',
      model: '28281GB',
    });
    const otherFault = await findReusableFix(
      {
        ...ctx,
        projectId: otherFaultProject,
        project: await getProject(userB, otherFaultProject, { db }),
        product: await getConfirmedProduct(userB, otherFaultProject, { db }),
      },
      otherFaultProject,
    );
    expect(otherFault).toBeNull();

    await db
      .update(schema.fixLibrary)
      .set({ riskLevel: 'caution' })
      .where(eq(schema.fixLibrary.id, fixRows[0]!.id));
    const highRisk = await findReusableFix(
      { ...ctx, riskLevel: 'high' },
      projectB,
    );
    expect(highRisk).toBeNull();
  });

  it('reuses a fix without creating a second one, updates outcomes, and sends a failing fix to review', async () => {
    const userA = await seedUser(db);
    const projectA = await seedProject(db, userA, {
      goal: 'Replace a leaking kitchen tap cartridge.',
    });
    await confirmProduct(db, userA, projectA);
    await assessLow(db, projectA);
    const savedA = await saveGuideVersion(projectA, fixtureContent(), 'test', {
      db,
    });
    const fixRows = await db.select().from(schema.fixLibrary);
    expect(fixRows).toHaveLength(1);
    const fix = fixRows[0]!;
    expect(fix.uses).toBe(0);
    expect(fix.solved).toBe(0);

    const userB = await seedUser(db);
    const projectB = await seedProject(db, userB, {
      goal: 'The kitchen tap is dripping under the spout base.',
    });
    await confirmProduct(db, userB, projectB);
    await assessLow(db, projectB);
    registerScript('fixes.adapt', () => fixtureContent());
    registerScript('guide.repair', () => ({ fields: [] }));
    const generated = await generateGuide(userB, projectB, { db });
    expect(generated.status).toBe('ready');
    const guideB = await getActiveGuide(userB, projectB, { db });
    expect(guideB?.checks.reusedFrom).toEqual({
      fixId: fix.id,
      label: 'same_model',
    });
    expect(await db.select().from(schema.fixLibrary)).toHaveLength(1);
    const afterReuse = (await db.select().from(schema.fixLibrary))[0]!;
    expect(afterReuse.uses).toBe(1);
    const usesRows = await db
      .select()
      .from(schema.fixLibraryUses)
      .where(eq(schema.fixLibraryUses.fixId, fix.id));
    expect(usesRows).toHaveLength(1);
    expect(usesRows[0]?.outcome).toBeNull();

    await completeProject(userB, projectB, { outcome: 'solved' }, { db });
    const afterSolved = (await db.select().from(schema.fixLibrary))[0]!;
    expect(afterSolved.solved).toBe(1);
    expect(afterSolved.notSolved).toBe(0);
    expect(
      (
        await db
          .select()
          .from(schema.fixLibraryUses)
          .where(eq(schema.fixLibraryUses.id, usesRows[0]!.id))
      )[0]?.outcome,
    ).toBe('solved');

    // Two not-solved outcomes plus one solved sends the fix to review when the
    // third not-solved result arrives.
    const userC = await seedUser(db);
    for (let index = 0; index < 2; index += 1) {
      const projectId = await seedProject(db, userC, {
        goal: `Kitchen mixer tap leaking at the spout base, attempt ${index + 1}.`,
      });
      await confirmProduct(db, userC, projectId);
      const guide = await saveGuideVersion(
        projectId,
        fixtureContent(),
        'reused',
        {
          db,
          checks: {
            ok: true,
            reusedFrom: { fixId: fix.id, label: 'same_model' },
          },
        },
      );
      await completeProject(userC, projectId, { outcome: 'not_solved' }, { db });
      void guide;
    }
    const afterTwo = (await db.select().from(schema.fixLibrary))[0]!;
    expect(afterTwo.notSolved).toBe(2);
    expect(afterTwo.status).toBe('active');
    const third = await seedProject(db, userC, {
      goal: 'Kitchen mixer tap leaking at the spout base, final attempt.',
    });
    await confirmProduct(db, userC, third);
    await saveGuideVersion(third, fixtureContent(), 'reused', {
      db,
      checks: {
        ok: true,
        reusedFrom: { fixId: fix.id, label: 'same_model' },
      },
    });
    await completeProject(userC, third, { outcome: 'not_solved' }, { db });
    const afterReview = (await db.select().from(schema.fixLibrary))[0]!;
    expect(afterReview.notSolved).toBe(3);
    expect(afterReview.status).toBe('review');
    expect(await getFix(fix.id, { db })).toBeNull();
    expect((await listFixesForReview({ db })).map((row) => row.id)).toContain(
      fix.id,
    );
    expect(await searchFixes('kitchen tap leak', 5, { db })).toEqual([]);
    void savedA;
  });

  it('partly and handed_to_professional change no count; deleting the project keeps the fix; account deletion removes it', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'Replace a leaking kitchen tap cartridge.',
    });
    await confirmProduct(db, userId, projectId);
    await saveGuideVersion(projectId, fixtureContent(), 'test', { db });
    const fix = (await db.select().from(schema.fixLibrary))[0]!;

    for (const outcome of ['partly', 'handed_to_professional'] as const) {
      const reuseProject = await seedProject(db, userId, {
        goal: 'Kitchen mixer tap leaking at the spout base.',
      });
      await confirmProduct(db, userId, reuseProject);
      await saveGuideVersion(reuseProject, fixtureContent(), 'reused', {
        db,
        checks: {
          ok: true,
          reusedFrom: { fixId: fix.id, label: 'same_model' },
        },
      });
      await completeProject(userId, reuseProject, { outcome }, { db });
    }
    const noCounts = (await db.select().from(schema.fixLibrary))[0]!;
    expect(noCounts.solved).toBe(0);
    expect(noCounts.notSolved).toBe(0);
    expect(noCounts.uses).toBe(2);

    await db.delete(schema.projects).where(eq(schema.projects.id, projectId));
    const stillThere = await db.select().from(schema.fixLibrary);
    expect(stillThere).toHaveLength(1);
    expect(stillThere[0]?.sourceGuideId).toBeNull();

    const report = await reportFix(
      userId,
      fix.id,
      { reason: 'unsafe', details: 'No isolation step.' },
      { db },
    );
    expect(report.targetType).toBe('fix');
    const reportRows = await db.select().from(schema.reports);
    expect(reportRows).toHaveLength(1);
    expect(reportRows[0]?.targetType).toBe('fix');

    await db.delete(schema.user).where(eq(schema.user.id, userId));
    expect(await db.select().from(schema.fixLibrary)).toEqual([]);
  });
});
