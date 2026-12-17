import crypto from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  ensureUserDataRegistered,
  getRegisteredUserDataHandlers,
} from '@/modules/accounts/export-registry';
import {
  exportUserFixes,
  getFix,
  getFixCounts,
  getShareFixesSetting,
  listFixesForReview,
  localizeFixForView,
  removeFixesForUser,
  setShareFixesSetting,
  shouldShowFirstGuideShareNoticeForProject,
} from '@/modules/fixes/service';
import arFixes from '../../../../messages/ar/fixes.json';
import enFixes from '../../../../messages/en/fixes.json';
import {
  fixtureContent,
  insertFix,
  restoreEnv,
  saveEnv,
  seedProject,
  seedUser,
  setupTestEnv,
  type SavedEnv,
} from './helpers';

async function insertReadyGuide(
  db: Db,
  projectId: string,
  createdAt: Date,
): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(schema.guides).values({
    id,
    projectId,
    version: 1,
    locale: 'en',
    content: fixtureContent() as unknown as Record<string, unknown>,
    riskLevel: 'low',
    status: 'ready',
    trust: 'general_ai',
    checks: {},
    createdAt,
    updatedAt: createdAt,
  });
  return id;
}

describe('senior fix library service and exposure edge cases', () => {
  let savedEnv: SavedEnv;
  let db: Db;

  beforeEach(async () => {
    savedEnv = saveEnv();
    setupTestEnv();
    db = await createTestDb();
  });

  afterEach(() => {
    restoreEnv(savedEnv);
  });

  it('returns active fixes only, hides review and hidden rows, and lists review fixes separately', async () => {
    const userId = await seedUser(db);
    const activeId = await insertFix(db, userId, { solved: 2, notSolved: 1 });
    const reviewId = await insertFix(db, userId, { status: 'review' });
    const hiddenId = await insertFix(db, userId, { status: 'hidden' });

    const active = await getFix(activeId, { db });
    expect(active?.id).toBe(activeId);
    expect(await getFix(activeId, { db })).not.toBeNull();
    expect(await getFix('   ', { db })).toBeNull();
    expect(await getFix('00000000-0000-0000-0000-000000000000', { db })).toBeNull();
    expect(await getFix(reviewId, { db })).toBeNull();
    expect(await getFix(hiddenId, { db })).toBeNull();
    expect(await getFixCounts(reviewId, { db })).toBeNull();
    expect(await getFixCounts(activeId, { db })).toEqual({
      uses: 0,
      solved: 2,
      notSolved: 1,
    });
    const review = await listFixesForReview({ db });
    expect(review.map((item) => item.id)).toEqual([reviewId]);
  });

  it('localizes need and check tokens in every displayed field in English and Arabic', async () => {
    const userId = await seedUser(db);
    const content = fixtureContent();
    content.overview.goal = 'Tighten {{need:Valve body torque}} and check {{check}}.';
    content.tools[0]!.size = '{{need:Spanner size}}';
    content.steps[0]!.observe = 'Watch {{check}}';
    content.troubleshooting[0]!.replaceWhen = 'When {{need:Valve body torque}} is loose';
    content.finalCheck.professionalInspection = 'Ask about {{check}}';
    const fixId = await insertFix(db, userId, {
      productType: 'tap {{need:Size}}',
      faultKey: '{{check}} leak',
      symptoms: ['{{need:Size}} at the base'],
      content,
    });

    const rawEn = await getFix(fixId, { db });
    expect(rawEn).not.toBeNull();
    const localizedEn = localizeFixForView(rawEn!, 'en');
    expect(localizedEn.productType).toBe(
      `tap ${enFixes.page.needValue}`,
    );
    expect(localizedEn.faultKey).toBe(`${enFixes.page.needValue} leak`);
    expect(localizedEn.symptoms).toEqual([
      `${enFixes.page.needValue} at the base`,
    ]);
    expect(localizedEn.content.overview.goal).not.toContain('{{');
    expect(localizedEn.content.overview.goal).toContain(
      enFixes.page.needValue,
    );
    expect(localizedEn.content.tools[0]!.size).toBe(enFixes.page.needValue);
    expect(localizedEn.content.steps[0]!.observe).toBe(
      `Watch ${enFixes.page.needValue}`,
    );
    expect(localizedEn.content.troubleshooting[0]!.replaceWhen).not.toContain(
      '{{',
    );
    expect(localizedEn.content.finalCheck.professionalInspection).toBe(
      `Ask about ${enFixes.page.needValue}`,
    );

    const rawAr = await getFix(fixId, { db });
    const localizedAr = localizeFixForView(rawAr!, 'ar');
    expect(localizedAr.productType).toBe(`tap ${arFixes.page.needValue}`);
    expect(localizedAr.faultKey).toBe(`${arFixes.page.needValue} leak`);
    expect(localizedAr.content.overview.goal).not.toContain('{{');
    expect(localizedAr.content.overview.goal).toContain(
      arFixes.page.needValue,
    );
    expect(localizedAr.content.steps[0]!.observe).toBe(
      `Watch ${arFixes.page.needValue}`,
    );
    expect(localizedAr.content.troubleshooting[0]!.replaceWhen).not.toContain(
      '{{',
    );
    expect(localizedAr.content.finalCheck.professionalInspection).toBe(
      `Ask about ${arFixes.page.needValue}`,
    );
  });

  it('exports only the fixes saved from the signed-in user projects through the user-data handler', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const fixA = await insertFix(db, userA);
    const fixB = await insertFix(db, userB);

    const exportedA = await exportUserFixes(userA, db);
    expect(exportedA.map((item) => item.id)).toEqual([fixA]);
    expect(exportedA[0]?.sourceGuideId).toBeNull();
    expect(JSON.stringify(exportedA)).not.toContain(fixB);

    await ensureUserDataRegistered();
    const handlers = await getRegisteredUserDataHandlers();
    const fixesHandler = handlers.find((handler) => handler.key === 'fixes');
    expect(fixesHandler).toBeDefined();
    const viaRegistry = (await fixesHandler!.export(userA, db)) as Array<{
      id: string;
    }>;
    expect(viaRegistry.map((item) => item.id)).toEqual([fixA]);
  });

  it('removes only the given user fixes and cascades their use rows', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const projectA = await seedProject(db, userA, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    const fixA = await insertFix(db, userA);
    const fixB = await insertFix(db, userB);
    await db.insert(schema.fixLibraryUses).values({
      id: crypto.randomUUID(),
      fixId: fixA,
      projectId: projectA,
      guideId: null,
      outcome: null,
    });

    const result = await removeFixesForUser(userA, { db });
    expect(result).toEqual({ removed: 1, count: 1 });
    const remaining = await db.select().from(schema.fixLibrary);
    expect(remaining.map((row) => row.id)).toEqual([fixB]);
    expect(await db.select().from(schema.fixLibraryUses)).toEqual([]);
  });

  it('shows the first-guide sharing notice for the user only ready guide', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    await insertReadyGuide(
      db,
      projectId,
      new Date('2026-01-01T00:00:00.000Z'),
    );
    expect(
      await shouldShowFirstGuideShareNoticeForProject(projectId, { db }),
    ).toBe(true);
  });

  it('shows the first-guide sharing notice on the earliest ready guide when two guides exist', async () => {
    const userId = await seedUser(db);
    const firstProject = await seedProject(db, userId, {
      goal: 'The kitchen mixer tap is leaking at the spout base.',
    });
    const secondProject = await seedProject(db, userId, {
      goal: 'The bathroom tap is dripping at the spout base.',
    });
    await insertReadyGuide(
      db,
      firstProject,
      new Date('2026-01-01T00:00:00.000Z'),
    );
    await insertReadyGuide(
      db,
      secondProject,
      new Date('2026-02-01T00:00:00.000Z'),
    );

    expect(
      await shouldShowFirstGuideShareNoticeForProject(firstProject, { db }),
    ).toBe(true);
    expect(
      await shouldShowFirstGuideShareNoticeForProject(secondProject, { db }),
    ).toBe(false);
  });

  it('reads and writes the sharing setting for the user', async () => {
    const userId = await seedUser(db);
    expect(await getShareFixesSetting(userId, { db })).toBe(true);
    expect(await setShareFixesSetting(userId, false, { db })).toBe(false);
    expect(await getShareFixesSetting(userId, { db })).toBe(false);
    expect(await setShareFixesSetting(userId, true, { db })).toBe(true);
    expect(await getShareFixesSetting(userId, { db })).toBe(true);
  });
});
