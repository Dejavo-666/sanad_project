import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import {
  getChecklist,
  setChecklistItem,
  setStepStatus,
} from '@/modules/guides/progress';
import { saveGuideVersion } from '@/modules/guides/service';
import {
  getUntranslatedPaths,
  requestGuideTranslation,
  setTranslateGuideJobDepsForTests,
  switchGuideLanguage,
  translateGuide,
} from '@/modules/regions/service';
import { createAi } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  fixtureContent,
  makeTranslationAi,
  minimalGuideContent,
  restoreEnv,
  saveEnv,
  seedProject,
  seedUser,
  setupTestEnv,
} from './helpers';

describe('senior guide translation service and races', () => {
  const originalEnv = saveEnv();
  let db: Db;

  beforeEach(async () => {
    setupTestEnv();
    clearJobsRegistryForTests();
    setTranslateGuideJobDepsForTests(null);
    db = await createTestDb();
  });

  afterEach(() => {
    setTranslateGuideJobDepsForTests(null);
    clearJobsRegistryForTests();
    restoreEnv(originalEnv);
  });

  it('refuses translation and switching for another user project with 404', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const other = await seedUser(db, { country: 'JO' });
    const project = await seedProject(db, owner);
    await saveGuideVersion(project.id, minimalGuideContent(), 'first', {
      db,
    });

    await expect(
      translateGuide(other, project.id, 'ar', {
        db,
        ai: makeTranslationAi(),
      }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      switchGuideLanguage(other, project.id, 'ar', { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      requestGuideTranslation(other, project.id, 'ar', {
        db,
        aiStatusOverride: { available: true, testMode: true },
      }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('copies risk, trust, checks and sources for a new translated guide', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const project = await seedProject(db, owner);
    const content = fixtureContent();
    content.sources = [
      {
        documentId: 'doc-1',
        title: 'Manufacturer service manual',
        pages: '12-13',
        trust: 'manufacturer',
      },
    ];
    const source = await saveGuideVersion(project.id, content, 'first', { db });
    await db
      .update(schema.guides)
      .set({
        riskLevel: 'high',
        trust: 'expert',
        checks: { custom: 'keep-me' },
      })
      .where(eq(schema.guides.id, source.id));

    const ai = makeTranslationAi({
      transform: (requested) => {
        const answer: Record<string, string> = { ...requested };
        if ('overview.goal' in answer) {
          answer['overview.goal'] =
            'استبدل خرطوشة حنفية المطبخ التي تسرّب الماء.';
        }
        return answer;
      },
    });
    const result = await translateGuide(owner, project.id, 'ar', { db, ai });
    expect(result.status).toBe('translated');
    expect(result.locale).toBe('ar');
    expect(result.guide.riskLevel).toBe('high');
    expect(result.guide.trust).toBe('expert');
    expect(result.guide.checks.custom).toBe('keep-me');
    expect(result.guide.content.sources).toEqual(content.sources);
    expect(result.guide.content.overview.goal).toContain('خرطوشة');

    const [row] = await db
      .select()
      .from(schema.guides)
      .where(eq(schema.guides.id, result.guideId));
    expect(row?.riskLevel).toBe('high');
    expect(row?.trust).toBe('expert');
    expect(row?.checks).toMatchObject({
      custom: 'keep-me',
      translation: {
        sourceGuideId: source.id,
        untranslatedPaths: result.untranslatedPaths,
      },
    });
    const [projectRow] = await db
      .select({ activeGuideId: schema.projects.activeGuideId })
      .from(schema.projects)
      .where(eq(schema.projects.id, project.id));
    expect(projectRow?.activeGuideId).toBe(result.guideId);
  });

  it('keeps source fields and marks paths when the AI returns wrong types or unsafe paths', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const project = await seedProject(db, owner);
    const sourceContent = minimalGuideContent();
    const source = await saveGuideVersion(
      project.id,
      sourceContent,
      'first',
      { db },
    );
    const malformed = JSON.parse(
      '{"overview":{"goal":"wrong type"},"__proto__":{"polluted":"yes"}}',
    ) as Record<string, unknown>;
    const ai = makeTranslationAi({
      transform: () => malformed,
    });
    const result = await translateGuide(owner, project.id, 'ar', { db, ai });
    expect(result.status).toBe('translated');
    expect(result.guide.content.overview.goal).toBe(
      sourceContent.overview.goal,
    );
    expect(result.untranslatedPaths).toEqual(
      expect.arrayContaining(['overview.goal', 'overview.limitations[0]']),
    );
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(getUntranslatedPaths(result.guide.checks)).toEqual(
      result.untranslatedPaths,
    );
    const [row] = await db
      .select()
      .from(schema.guides)
      .where(eq(schema.guides.id, result.guideId));
    expect(row?.checks).toMatchObject({
      translation: {
        sourceGuideId: source.id,
        untranslatedPaths: result.untranslatedPaths,
      },
    });
  });

  it('keeps the returned untranslated paths consistent when two translation requests race', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const project = await seedProject(db, owner);
    const source = await saveGuideVersion(
      project.id,
      minimalGuideContent(),
      'first',
      { db },
    );
    let releaseGate!: () => void;
    const gate = new Promise<void>((resolve) => {
      releaseGate = resolve;
    });
    let notifyStarted!: () => void;
    const started = new Promise<void>((resolve) => {
      notifyStarted = resolve;
    });
    let firstCall = true;
    const slowAi = makeTranslationAi({
      transform: async (requested) => {
        if (firstCall) {
          firstCall = false;
          notifyStarted();
        }
        await gate;
        const answer: Record<string, string> = { ...requested };
        if ('overview.goal' in answer) {
          answer['overview.goal'] = 'Short.';
        }
        return answer;
      },
    });
    const fastAi = makeTranslationAi();
    const slowRequest = translateGuide(owner, project.id, 'ar', {
      db,
      ai: slowAi,
    });
    await started;
    let fastResult;
    try {
      fastResult = await translateGuide(owner, project.id, 'ar', {
        db,
        ai: fastAi,
      });
    } finally {
      releaseGate();
    }
    const slowResult = await slowRequest;
    expect(fastResult.status).toBe('translated');
    expect(fastResult.untranslatedPaths).toEqual([]);
    expect(slowResult.status).toBe('switched');
    expect(slowResult.guideId).toBe(fastResult.guideId);
    expect(slowResult.untranslatedPaths).toEqual(
      getUntranslatedPaths(slowResult.guide.checks),
    );
    const [row] = await db
      .select()
      .from(schema.guides)
      .where(
        and(
          eq(schema.guides.projectId, project.id),
          eq(schema.guides.locale, 'ar'),
        ),
      );
    expect(row?.checks).toMatchObject({
      translation: { sourceGuideId: source.id, untranslatedPaths: [] },
    });
  });

  it('does not let a queued translation of an older guide version take over a newer active version', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const project = await seedProject(db, owner);
    const v1 = await saveGuideVersion(project.id, minimalGuideContent(), 'first', {
      db,
    });
    const v2 = await saveGuideVersion(
      project.id,
      minimalGuideContent('Tighten the valve to 12 Nm.'),
      'second',
      { db },
    );
    let result: Awaited<ReturnType<typeof translateGuide>> | null = null;
    try {
      result = await translateGuide(owner, project.id, 'ar', {
        db,
        ai: makeTranslationAi(),
        sourceGuideId: v1.id,
      });
    } catch {
      result = null;
    }
    const [projectRow] = await db
      .select({ activeGuideId: schema.projects.activeGuideId })
      .from(schema.projects)
      .where(eq(schema.projects.id, project.id));
    expect(projectRow?.activeGuideId).toBe(v2.id);
    expect(result === null || result.version === v1.version).toBe(true);
  });

  it('answers active, queues one deduplicated job and switches an existing twin', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const project = await seedProject(db, owner);
    const guide = await saveGuideVersion(
      project.id,
      minimalGuideContent(),
      'first',
      { db },
    );
    expect(
      await requestGuideTranslation(owner, project.id, 'en', { db }),
    ).toEqual({ status: 'active', guideId: guide.id });

    const first = await requestGuideTranslation(owner, project.id, 'ar', {
      db,
      aiStatusOverride: { available: true, testMode: true },
      now: new Date('2026-12-18T10:00:00.000Z'),
    });
    expect(first.status).toBe('queued');
    const second = await requestGuideTranslation(owner, project.id, 'ar', {
      db,
      aiStatusOverride: { available: true, testMode: true },
      now: new Date('2026-12-18T10:00:00.000Z'),
    });
    expect(second).toEqual(first);
    if (first.status !== 'queued') {
      throw new Error('Expected queued');
    }
    const jobs = await db
      .select()
      .from(schema.jobs)
      .where(eq(schema.jobs.type, 'regions.translate-guide'));
    expect(jobs).toHaveLength(1);
    expect(jobs[0]?.dedupeKey).toBe(`${project.id}:1:ar`);
    expect(jobs[0]?.payload).toMatchObject({
      projectId: project.id,
      targetLocale: 'ar',
      sourceGuideId: guide.id,
    });

    const translated = await translateGuide(owner, project.id, 'ar', {
      db,
      ai: makeTranslationAi(),
    });
    expect(translated.locale).toBe('ar');
    const switched = await requestGuideTranslation(owner, project.id, 'en', {
      db,
      now: new Date('2026-12-18T10:05:00.000Z'),
    });
    expect(switched).toMatchObject({
      status: 'switched',
      guideId: guide.id,
      version: 1,
    });
  });

  it('redirects a twin checklist write to the active guide but keeps older versions at 409', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const project = await seedProject(db, owner);
    const english = await saveGuideVersion(project.id, fixtureContent(), 'first', {
      db,
    });
    const translated = await translateGuide(owner, project.id, 'ar', {
      db,
      ai: makeTranslationAi(),
    });
    const toolKey = fixtureContent().tools[0]!.key;
    const twinWrite = await setChecklistItem(
      project.id,
      {
        guideId: english.id,
        kind: 'tool',
        itemKey: toolKey,
        checked: true,
      },
      { db },
    );
    expect(twinWrite.item.guideId).toBe(translated.guideId);
    expect(twinWrite.item.checked).toBe(true);
    const checklist = await getChecklist(project.id, { db });
    expect(
      checklist.find(
        (item) =>
          item.guideId === translated.guideId &&
          item.kind === 'tool' &&
          item.itemKey === toolKey,
      )?.checked,
    ).toBe(true);

    const newer = await saveGuideVersion(project.id, fixtureContent(), 'second', {
      db,
    });
    await expect(
      setChecklistItem(
        project.id,
        {
          guideId: english.id,
          kind: 'tool',
          itemKey: toolKey,
          checked: false,
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
    await expect(
      setStepStatus(
        project.id,
        {
          guideId: english.id,
          stepKey: 'isolate_water',
          status: 'todo',
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
    expect(newer.version).toBe(2);
  });

  it('reports active for the same locale and 404 when no twin exists to switch to', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const project = await seedProject(db, owner);
    const guide = await saveGuideVersion(
      project.id,
      minimalGuideContent(),
      'first',
      { db },
    );
    expect(
      await switchGuideLanguage(owner, project.id, 'en', { db }),
    ).toMatchObject({ status: 'active', guideId: guide.id });
    await expect(
      switchGuideLanguage(owner, project.id, 'ar', { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('uses the scripted Arabic plumbing fixture and marks nothing untranslated', async () => {
    const owner = await seedUser(db, { country: 'JO' });
    const project = await seedProject(db, owner);
    await saveGuideVersion(project.id, fixtureContent(), 'first', { db });
    const ai = createAi({ db });
    const result = await translateGuide(owner, project.id, 'ar', { db, ai });
    expect(result.status).toBe('translated');
    expect(result.untranslatedPaths).toEqual([]);
    expect(result.guide.content.overview.goal).toContain('خرطوشة');
    expect(result.guide.content.steps[3]?.title).toBe(
      'إعادة الماء وفحص التسريب',
    );
    expect(result.guide.content.steps[3]?.warnings[0]).toBe(
      'توقف وأغلق الصمام إذا تطاير الماء من وصلة.',
    );
    expect(result.guide.content.sources).toEqual([]);
  });
});
