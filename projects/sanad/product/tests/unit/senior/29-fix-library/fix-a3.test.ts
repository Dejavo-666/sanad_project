import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { setFixJobDepsForTests } from '@/modules/fixes/capture';
import { registerFixLibrary } from '@/modules/fixes/register';
import { findReusableFix } from '@/modules/fixes/service';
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
  insertFix,
  makeReuseContext,
  restoreEnv,
  saveEnv,
  seedProject,
  seedUser,
  setupTestEnv,
  type SavedEnv,
} from './helpers';

describe('senior fix library attempt 3 fix edge cases', () => {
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

  it('still finds a fix for a real fault described with a negation', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixId = await insertFix(db, userA, {
      productType: 'kitchen sink',
      modelKey: 'wan28281gb',
      faultKey: 'kitchen sink not draining',
      symptoms: [],
    });
    const projectId = await seedProject(db, userB, {
      goal: 'The kitchen sink is not draining.',
      categorySlug: 'plumbing',
    });
    await confirmProduct(db, userB, projectId, {
      itemType: 'Kitchen sink',
      manufacturer: 'WAN',
      model: '28281 GB',
    });
    const ctx = await makeReuseContext(db, userB, projectId);
    expect(await findReusableFix(ctx, projectId)).toMatchObject({
      fixId,
      label: 'same_model',
    });
  });

  it('still finds an Arabic fix for a real fault described with a negation', async () => {
    const userA = await seedUser(db, 'ar');
    const userB = await seedUser(db, 'ar');
    const fixId = await insertFix(db, userA, {
      productType: 'مغسلة',
      manufacturer: 'WAN',
      modelKey: 'wanwatch123',
      faultKey: 'مغسلة لا تصرف الماء',
      symptoms: [],
      locale: 'ar',
    });
    const projectId = await seedProject(db, userB, {
      goal: 'المغسلة لا تصرف الماء.',
      categorySlug: 'plumbing',
    });
    await confirmProduct(db, userB, projectId, {
      itemType: 'مغسلة',
      manufacturer: 'WAN',
      model: 'WATCH-123',
    });
    const ctx = await makeReuseContext(db, userB, projectId, { locale: 'ar' });
    expect(await findReusableFix(ctx, projectId)).toMatchObject({
      fixId,
      label: 'same_model',
    });
  });

  it('does not corrupt a longer word when removing a short fact quote', async () => {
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
      quote: 'ali',
      trust: 'manufacturer',
      verified: true,
    });
    const content = fixtureContent();
    content.overview.goal = 'Ask ali to check the quality of the seal.';
    await saveGuideVersion(projectId, content, 'test', { db });

    const rows = await db.select().from(schema.fixLibrary);
    expect(rows).toHaveLength(1);
    const goal = (
      rows[0]?.content as unknown as { overview: { goal: string } }
    ).overview.goal;
    expect(goal).toContain('quality');
    expect(goal).not.toMatch(/\bali\b/i);
  });
});
