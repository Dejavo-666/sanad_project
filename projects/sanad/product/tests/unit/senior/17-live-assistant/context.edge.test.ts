import crypto from 'node:crypto';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  buildAssistantAllowedNumbers,
  getProjectConversation,
  loadAssistantContext,
  setAssistantJobDepsForTests,
} from '@/modules/assistant/service';
import { ASSISTANT_CONTEXT_TOKEN_BUDGET } from '@/modules/assistant/types';
import { addMeasurement } from '@/modules/identification/service';
import { saveGuideVersion } from '@/modules/guides/service';
import { clearScripts, resetAiForTests } from '@/server/ai';
import { clearJobsRegistryForTests } from '@/server/jobs';
import {
  MemoryStorage,
  makeAi,
  seedConfirmedProduct,
  seedFact,
  seedGuide,
  seedHighRisk,
  seedPassageDocument,
  seedProject,
  seedUpload,
  seedUser,
} from '../../assistant/helpers';

const TEST_SECRET = 'sanad-assistant-senior-context-secret-0123456789abcd';

describe('senior assistant context edge cases', () => {
  const originalEnv = {
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    APP_URL: process.env.APP_URL,
    AI_PROVIDER: process.env.AI_PROVIDER,
    ALLOW_TEST_AI: process.env.ALLOW_TEST_AI,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  };
  let db: Db;
  let storage: MemoryStorage;

  beforeAll(async () => {
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    process.env.APP_URL = 'http://localhost:3000';
    process.env.AI_PROVIDER = 'scripted';
    process.env.ALLOW_TEST_AI = '1';
    delete process.env.GEMINI_API_KEY;
    resetEnvForTests();
    db = await createTestDb();
  });

  beforeEach(async () => {
    resetEnvForTests();
    resetAiForTests();
    clearScripts();
    clearJobsRegistryForTests();
    setAssistantJobDepsForTests(null);
    await db.delete(schema.user);
    storage = new MemoryStorage();
  });

  afterEach(() => {
    setAssistantJobDepsForTests(null);
    clearScripts();
    clearJobsRegistryForTests();
    resetAiForTests();
  });

  afterAll(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    resetEnvForTests();
  });

  it('never includes data from the same user other project', async () => {
    const userId = await seedUser(db);
    const projectA = await seedProject(db, userId, {
      title: 'TAP_PROJECT_A',
    });
    const projectB = await seedProject(db, userId, {
      title: 'SAME_USER_OTHER_PROJECT_TITLE',
      goal: 'SAME_USER_OTHER_PROJECT_GOAL',
    });
    await seedConfirmedProduct(db, userId, projectA, {
      itemType: 'Kitchen mixer tap',
      manufacturer: 'AquaFix',
      model: 'AF-200',
    });
    await seedConfirmedProduct(db, userId, projectB, {
      itemType: 'OTHER_PROJECT_PRODUCT_SECRET',
      manufacturer: 'OtherBrandSecret',
    });
    const guideA = await seedGuide(db, projectA);
    const guideB = await seedGuide(db, projectB);
    await addMeasurement(
      userId,
      projectA,
      { name: 'Diameter A', value: 35, unit: 'mm' },
      { db },
    );
    await addMeasurement(
      userId,
      projectB,
      { name: 'OTHER_PROJECT_MEASUREMENT', value: 99, unit: 'mm' },
      { db },
    );
    await seedFact(db, projectA, { name: 'Fact A', value: '25', unit: 'Nm' });
    await seedFact(db, projectB, {
      name: 'OTHER_PROJECT_FACT',
      value: '77',
      unit: 'Nm',
    });
    await seedPassageDocument(
      db,
      userId,
      projectA,
      'Passage A: the cartridge pins align with the body slots.',
    );
    await seedPassageDocument(
      db,
      userId,
      projectB,
      'OTHER_PROJECT_PASSAGE_SECRET pins',
    );
    const now = new Date();
    await db.insert(schema.guideProgress).values([
      {
        id: crypto.randomUUID(),
        projectId: projectA,
        guideId: guideA.id,
        stepKey: 'fit_cartridge',
        status: 'doing',
        note: 'Note A for the cartridge.',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        projectId: projectB,
        guideId: guideB.id,
        stepKey: 'fit_cartridge',
        status: 'done',
        note: 'OTHER_PROJECT_NOTE_SECRET',
        createdAt: now,
        updatedAt: now,
      },
    ]);
    await db.insert(schema.projectEvents).values([
      {
        id: crypto.randomUUID(),
        projectId: projectA,
        type: 'problem',
        data: {
          stepKey: 'fit_cartridge',
          title: 'Problem A',
          cause: 'Cause A',
          action: 'Action A',
        },
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        projectId: projectB,
        type: 'problem',
        data: {
          stepKey: 'fit_cartridge',
          title: 'OTHER_PROJECT_EVENT_SECRET',
          cause: 'Other cause',
          action: 'Other action',
        },
        createdAt: now,
      },
    ]);
    const convA = await getProjectConversation(userId, projectA, { db });
    const convB = await getProjectConversation(userId, projectB, { db });
    await db.insert(schema.messages).values([
      {
        id: crypto.randomUUID(),
        conversationId: convA.id,
        role: 'user',
        content: { text: 'Message A about cartridge pins' },
        uploadIds: [],
        stepKey: 'fit_cartridge',
        createdAt: now,
      },
      {
        id: crypto.randomUUID(),
        conversationId: convB.id,
        role: 'user',
        content: { text: 'OTHER_PROJECT_MESSAGE_SECRET' },
        uploadIds: [],
        stepKey: 'fit_cartridge',
        createdAt: now,
      },
    ]);
    const uploadB = await seedUpload(db, storage, userId, {
      name: 'OTHER_PROJECT_PHOTO_SECRET.jpg',
      projectId: projectB,
      stepKey: 'fit_cartridge',
    });
    const visualUploadB = await seedUpload(db, storage, userId, {
      name: 'OTHER_PROJECT_EXPECTED.jpg',
    });
    await db.insert(schema.visuals).values({
      id: crypto.randomUUID(),
      projectId: projectB,
      guideId: guideB.id,
      stepKey: 'fit_cartridge',
      kind: 'annotated_photo',
      uploadId: visualUploadB,
      spec: { marks: [{ label: 'OTHER_PROJECT_VISUAL_LABEL', box: [100, 100, 500, 500], kind: 'look_here' }] },
      status: 'ready',
      createdAt: now,
      updatedAt: now,
    });
    const { ai } = makeAi(() => ({}));
    const context = await loadAssistantContext(
      userId,
      projectA,
      {
        question: 'How do the cartridge pins align?',
        stepKey: 'fit_cartridge',
        guideId: guideA.id,
        newUploadIds: [],
      },
      { db, ai, storage },
    );
    const serialized = JSON.stringify(context);
    expect(serialized).not.toContain('SAME_USER_OTHER_PROJECT');
    expect(serialized).not.toContain('OTHER_PROJECT');
    expect(serialized).not.toContain('OtherBrandSecret');
    expect(serialized).not.toContain(uploadB);
    expect(serialized).not.toContain(visualUploadB);
    expect(context.product?.itemType).toBe('Kitchen mixer tap');
    expect(context.notes.map((note) => note.note)).toEqual([
      'Note A for the cartridge.',
    ]);
    expect(context.projectProblems.map((event) => event.title)).toEqual([
      'Problem A',
    ]);
    expect(context.recentMessages).toHaveLength(1);
    expect(context.text).not.toContain('OTHER_PROJECT');
  });

  it('excludes another user upload id passed as a new photo', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const projectA = await seedProject(db, userA);
    const guideA = await seedGuide(db, projectA);
    const otherUploadId = await seedUpload(db, storage, userB);
    const context = await loadAssistantContext(
      userA,
      projectA,
      {
        question: 'Check this pin',
        stepKey: 'fit_cartridge',
        guideId: guideA.id,
        newUploadIds: [otherUploadId],
      },
      { db, storage },
    );
    expect(context.photos.newUploadIds).toEqual([]);
    expect(context.imageUploadIds).toEqual([]);
    expect(context.text).not.toContain(otherUploadId);
  });

  it('does not leak another project guide when a guide id from it is requested', async () => {
    const userId = await seedUser(db);
    const projectA = await seedProject(db, userId);
    const projectB = await seedProject(db, userId);
    const guideA = await seedGuide(db, projectA);
    const guideB = await seedGuide(db, projectB);
    const contentB = structuredClone(guideB.content);
    contentB.steps[0]!.title = 'GUIDE_B_SECRET_TITLE';
    const secretGuideB = await saveGuideVersion(
      projectB,
      contentB,
      'secret',
      {
        db,
        locale: 'en',
        riskLevel: 'low',
        checks: {},
      },
    );
    const context = await loadAssistantContext(
      userId,
      projectA,
      {
        question: 'pins',
        stepKey: 'fit_cartridge',
        guideId: secretGuideB.id,
      },
      { db },
    );
    expect(context.guideId).toBeNull();
    expect(context.text).not.toContain('GUIDE_B_SECRET_TITLE');
    expect(guideA.id).not.toBe(secretGuideB.id);
  });

  it('ignores notes and progress from an older guide version', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const first = await seedGuide(db, projectId);
    const now = new Date();
    await db.insert(schema.guideProgress).values({
      id: crypto.randomUUID(),
      projectId,
      guideId: first.id,
      stepKey: 'fit_cartridge',
      status: 'done',
      note: 'OLD_GUIDE_NOTE_SECRET',
      completedAt: now,
      createdAt: now,
      updatedAt: now,
    });
    const second = await saveGuideVersion(
      projectId,
      first.content,
      'new version',
      { db, locale: 'en', riskLevel: 'low', checks: {} },
    );
    const context = await loadAssistantContext(
      userId,
      projectId,
      {
        question: 'pins',
        stepKey: 'fit_cartridge',
        guideId: second.id,
      },
      { db },
    );
    expect(context.notes).toEqual([]);
    expect(context.text).not.toContain('OLD_GUIDE_NOTE_SECRET');
    expect(
      context.otherSteps.find((step) => step.key === 'remove_cartridge')
        ?.status,
    ).toBe('todo');
  });

  it('takes the higher stored or guide risk level and localizes physical checks', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId);
    await seedHighRisk(db, projectId, { level: 'high' });
    await seedGuide(db, projectId, { locale: 'ar', riskLevel: 'low' });
    const before = await loadAssistantContext(
      userId,
      projectId,
      { question: 'pins', stepKey: 'fit_cartridge', locale: 'ar' },
      { db },
    );
    expect(before.riskLevel).toBe('high');
    expect(before.physicalChecks).toEqual([
      'اختبر أن التيار مقطوع بمفك الاختبار.',
      'تأكد أن الحامل يتحمل الوزن.',
    ]);
    expect(before.allSafetyTicked).toBe(false);
    expect(before.safetyChecks.every((item) => !item.checked)).toBe(true);

    await db
      .update(schema.checklistItems)
      .set({ checked: true, updatedAt: new Date() })
      .where(eq(schema.checklistItems.projectId, projectId));
    const after = await loadAssistantContext(
      userId,
      projectId,
      { question: 'pins', stepKey: 'fit_cartridge', locale: 'ar' },
      { db },
    );
    expect(after.allSafetyTicked).toBe(true);
    expect(after.safetyChecks.every((item) => item.checked)).toBe(true);
  });

  it('builds allowed numbers from facts, measurements and Arabic user input', async () => {
    const pure = buildAssistantAllowedNumbers([], [], [
      'استخدم 2,5 mm',
      'العزم ٢٥ Nm',
    ]);
    expect(pure).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ value: 2.5, unit: 'mm', source: 'user' }),
        expect.objectContaining({ value: 25, unit: 'Nm', source: 'user' }),
      ]),
    );

    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    await seedGuide(db, projectId);
    await seedFact(db, projectId, { value: '25', unit: 'Nm' });
    await addMeasurement(
      userId,
      projectId,
      { name: 'Seal diameter', value: 2.5, unit: 'mm' },
      { db },
    );
    const context = await loadAssistantContext(
      userId,
      projectId,
      { question: 'pins', stepKey: 'fit_cartridge' },
      { db },
    );
    expect(context.allowedNumbers).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ value: 25, unit: 'Nm', source: 'fact' }),
        expect.objectContaining({ value: 2.5, unit: 'mm', source: 'user' }),
      ]),
    );
  });

  it('keeps a verified fact whose document was deleted', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    await seedGuide(db, projectId);
    const documentId = await seedPassageDocument(
      db,
      userId,
      projectId,
      'Tighten the retaining nut to 25 Nm.',
    );
    const factId = await seedFact(db, projectId, {
      name: 'Retaining nut torque',
      value: '25',
      unit: 'Nm',
    });
    await db
      .update(schema.facts)
      .set({ documentId })
      .where(eq(schema.facts.id, factId));
    await db.delete(schema.documents).where(eq(schema.documents.id, documentId));
    const context = await loadAssistantContext(
      userId,
      projectId,
      { question: 'torque', stepKey: 'fit_cartridge' },
      { db },
    );
    expect(context.facts.map((fact) => fact.id)).toContain(factId);
    expect(context.text).toContain('Retaining nut torque');
    expect(context.text).toContain('25 Nm');
  });

  it('does not repeat a new photo as the earlier photo of the step', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const newUploadId = await seedUpload(db, storage, userId, {
      projectId,
      stepKey: 'fit_cartridge',
    });
    const context = await loadAssistantContext(
      userId,
      projectId,
      {
        question: 'pins',
        stepKey: 'fit_cartridge',
        guideId: guide.id,
        newUploadIds: [newUploadId],
      },
      { db, storage },
    );
    expect(context.photos.newUploadIds).toEqual([newUploadId]);
    expect(context.photos.earlierStepPhotoId).toBeNull();
    expect(context.imageUploadIds).toEqual([newUploadId]);
  });

  it('uses the latest earlier photo of the step by date', async () => {
    const userId = await seedUser(db);
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId);
    const olderId = await seedUpload(db, storage, userId, {
      projectId,
      stepKey: 'fit_cartridge',
      name: 'older.jpg',
    });
    const newerId = await seedUpload(db, storage, userId, {
      projectId,
      stepKey: 'fit_cartridge',
      name: 'newer.jpg',
    });
    await db
      .update(schema.projectUploads)
      .set({ createdAt: new Date('2026-12-15T10:00:00.000Z') })
      .where(eq(schema.projectUploads.uploadId, olderId));
    await db
      .update(schema.projectUploads)
      .set({ createdAt: new Date('2026-12-15T11:00:00.000Z') })
      .where(eq(schema.projectUploads.uploadId, newerId));
    const context = await loadAssistantContext(
      userId,
      projectId,
      {
        question: 'pins',
        stepKey: 'fit_cartridge',
        guideId: guide.id,
        newUploadIds: [],
      },
      { db, storage },
    );
    expect(context.photos.earlierStepPhotoId).toBe(newerId);
  });

  it('rejects unknown or other user projects with 404', async () => {
    const userA = await seedUser(db);
    const userB = await seedUser(db);
    const projectB = await seedProject(db, userB);
    await expect(
      loadAssistantContext(userA, 'missing-project', {}, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      loadAssistantContext(userA, projectB, {}, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      getProjectConversation(userA, projectB, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('keeps huge Arabic passages and emoji questions within the token budget', async () => {
    const userId = await seedUser(db, 'ar');
    const projectId = await seedProject(db, userId);
    const guide = await seedGuide(db, projectId, { locale: 'ar' });
    await seedPassageDocument(
      db,
      userId,
      projectId,
      'نص يدوي طويل جداً '.repeat(10_000),
    );
    const { ai } = makeAi(() => ({}));
    const context = await loadAssistantContext(
      userId,
      projectId,
      {
        question: '🔥'.repeat(1000) + ' كيف أركب الخرطوشة؟',
        stepKey: 'fit_cartridge',
        guideId: guide.id,
      },
      { db, ai, storage },
    );
    expect(context.text.length).toBeLessThanOrEqual(
      ASSISTANT_CONTEXT_TOKEN_BUDGET * 3,
    );
    expect(context.tokenEstimate).toBeLessThanOrEqual(
      ASSISTANT_CONTEXT_TOKEN_BUDGET,
    );
    expect(context.step?.key).toBe('fit_cartridge');
    expect(context.text).toContain(context.step?.title ?? 'missing step');
  });
});
