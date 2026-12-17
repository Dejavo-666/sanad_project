import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { setFixJobDepsForTests } from '@/modules/fixes/capture';
import { registerFixLibrary } from '@/modules/fixes/register';
import {
  guideReadyListeners,
  guideReuseProviders,
  saveGuideVersion,
} from '@/modules/guides/service';
import { completionListeners } from '@/modules/records/service';
import {
  clearScripts,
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

describe('senior fix library attempt 2 fix edge cases', () => {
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

  it('keeps a bare allowed manufacturer domain while removing a bare disallowed domain', async () => {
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
      'Manual at acme-taps.example/manual and see evil.example/private.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).toContain('acme-taps.example/manual');
    expect(goal).not.toContain('evil.example');
  });

  it('removes an international phone number written with a plus sign and Arabic-Indic digits', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: 'إصلاح تسريب الحنفية في المطبخ.',
    });
    await confirmProduct(db, userId, projectId, {
      itemType: 'حنفية مطبخ',
      manufacturer: 'أكوا',
      model: '28281 GB',
    });
    const content = fixtureContent();
    content.overview.goal = 'اتصل على +٩٦٢ ٧٩١٢٣٤٥٦٧ قبل الزيارة.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).not.toContain('٩٦٢ ٧٩١٢٣٤٥٦٧');
    expect(goal).not.toContain('+');
  });

  it('masks a single Arabic-Indic digit fact value written as a Latin digit', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId, {
      goal: 'إصلاح تسريب الحنفية في المطبخ.',
    });
    await confirmProduct(db, userId, projectId, {
      itemType: 'حنفية مطبخ',
      manufacturer: 'أكوا',
      model: '28281 GB',
    });
    await db.insert(schema.facts).values({
      id: crypto.randomUUID(),
      projectId,
      name: 'Cap screw size',
      value: '٧',
      unit: '',
      quote: 'Use the size 7 screw for the cap.',
      trust: 'manufacturer',
      verified: true,
    });
    const content = fixtureContent();
    content.overview.goal = 'The cap uses screw 7.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).not.toMatch(/\b7\b/);
    expect(goal).not.toContain('٧');
  });
});
