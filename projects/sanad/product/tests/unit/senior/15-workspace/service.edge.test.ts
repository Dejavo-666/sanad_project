import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import {
  getChecklist,
  getProgress,
  getStepPhotos,
  recordStopped,
  setChecklistItem,
  setStepStatus,
} from '@/modules/guides/progress';
import { saveGuideVersion } from '@/modules/guides/service';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import { addProjectUploads, createProject } from '@/modules/projects/service';

const ORIGIN = 'http://localhost:3000';
const TEST_SECRET = 'sanad-workspace-senior-service-secret-0123456789';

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
    name: 'Workspace Senior User',
    email: `senior-workspace-service-${userId.slice(0, 8)}@example.com`,
  });
  await db.insert(schema.userProfiles).values({
    userId,
    locale,
    units: 'metric',
    experience: 'beginner',
  });
  return userId;
}

async function seedProject(db: Db, userId: string): Promise<string> {
  const project = await createProject(
    userId,
    {
      goal: 'Replace the leaking kitchen tap cartridge under the sink',
      kind: 'repair',
      categorySlug: 'plumbing',
    },
    { db },
  );
  return project.id;
}

async function seedGuide(
  db: Db,
  projectId: string,
  content: GuideContent,
  reason = 'first',
): Promise<{ id: string; version: number }> {
  const saved = await saveGuideVersion(projectId, content, reason, { db });
  return { id: saved.id, version: saved.version };
}

describe('senior workspace progress service edge cases', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  };

  let db: Db;
  let userId: string;
  let otherUserId: string;
  let projectId: string;
  let guideId: string;

  beforeAll(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET = TEST_SECRET;
    resetEnvForTests();
    db = await createTestDb();
  });

  afterAll(() => {
    if (originalEnv.APP_URL === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalEnv.APP_URL;
    if (originalEnv.BETTER_AUTH_SECRET === undefined) {
      delete process.env.BETTER_AUTH_SECRET;
    } else {
      process.env.BETTER_AUTH_SECRET = originalEnv.BETTER_AUTH_SECRET;
    }
    resetEnvForTests();
  });

  beforeEach(async () => {
    userId = await seedUser(db);
    otherUserId = await seedUser(db, 'ar');
    projectId = await seedProject(db, userId);
    const saved = await seedGuide(db, projectId, fixtureContent());
    guideId = saved.id;
  });

  it('keeps the newest queued progress change when both changes save at the same server time', async () => {
    const content = fixtureContent();
    const stepKey = content.steps[0]!.key;
    const earlier = new Date('2026-12-16T09:00:00.000Z');
    const later = new Date('2026-12-16T09:00:10.000Z');
    const serverNow = new Date('2026-12-16T09:05:00.000Z');

    const first = await setStepStatus(
      projectId,
      {
        guideId,
        stepKey,
        status: 'doing',
        clientUpdatedAt: earlier.toISOString(),
      },
      { db, now: serverNow },
    );
    expect(first.ignored).toBe(false);

    const second = await setStepStatus(
      projectId,
      {
        guideId,
        stepKey,
        status: 'done',
        clientUpdatedAt: later.toISOString(),
      },
      { db, now: serverNow },
    );
    expect(second.ignored).toBe(false);
    expect(second.step?.status).toBe('done');
  });

  it('keeps the newest queued checklist tick when both changes save at the same server time', async () => {
    const content = fixtureContent();
    const itemKey = content.tools[0]!.key;
    const earlier = new Date('2026-12-16T09:00:00.000Z');
    const later = new Date('2026-12-16T09:00:10.000Z');
    const serverNow = new Date('2026-12-16T09:05:00.000Z');

    const first = await setChecklistItem(
      projectId,
      {
        guideId,
        kind: 'tool',
        itemKey,
        checked: true,
        clientUpdatedAt: earlier.toISOString(),
      },
      { db, now: serverNow },
    );
    expect(first.ignored).toBe(false);

    const second = await setChecklistItem(
      projectId,
      {
        guideId,
        kind: 'tool',
        itemKey,
        checked: false,
        clientUpdatedAt: later.toISOString(),
      },
      { db, now: serverNow },
    );
    expect(second.ignored).toBe(false);
    expect(second.item.checked).toBe(false);
  });

  it('never stores a safety checklist item scoped to one guide', async () => {
    try {
      await setChecklistItem(
        projectId,
        {
          guideId,
          kind: 'safety',
          itemKey: 'safety:test:0',
          checked: true,
        },
        { db },
      );
    } catch {
      // Refusing the request is also safe.
    }
    const rows = await db
      .select()
      .from(schema.checklistItems)
      .where(
        and(
          eq(schema.checklistItems.projectId, projectId),
          eq(schema.checklistItems.kind, 'safety'),
          eq(schema.checklistItems.itemKey, 'safety:test:0'),
        ),
      );
    expect(rows.every((row) => row.guideId === null)).toBe(true);
  });

  it('never stores a tool tick scoped to no guide', async () => {
    const content = fixtureContent();
    const itemKey = content.tools[0]!.key;
    try {
      await setChecklistItem(
        projectId,
        {
          guideId: null,
          kind: 'tool',
          itemKey,
          checked: true,
        },
        { db },
      );
    } catch {
      // Refusing the request is also safe.
    }
    const rows = await db
      .select()
      .from(schema.checklistItems)
      .where(
        and(
          eq(schema.checklistItems.projectId, projectId),
          eq(schema.checklistItems.kind, 'tool'),
          eq(schema.checklistItems.itemKey, itemKey),
        ),
      );
    expect(rows.every((row) => row.guideId === guideId)).toBe(true);
  });

  it('refuses to skip make-safe steps written with alternate kind spelling', async () => {
    const content = fixtureContent();
    content.steps[0]!.kind = 'Make Safe';
    content.steps[1]!.kind = 'make-safe';
    content.steps[2]!.kind = 'safety';
    const variantProject = await seedProject(db, userId);
    const variantGuide = await seedGuide(db, variantProject, content);

    for (const step of content.steps.slice(0, 3)) {
      await expect(
        setStepStatus(
          variantProject,
          {
            guideId: variantGuide.id,
            stepKey: step.key,
            status: 'skipped',
          },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'conflict',
        status: 409,
        details: expect.objectContaining({
          code: 'make_safe_cannot_be_skipped',
        }),
      });
    }

    await expect(
      setStepStatus(
        variantProject,
        {
          guideId: variantGuide.id,
          stepKey: content.steps[3]!.key,
          status: 'done',
          confirmOpenEarlier: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'conflict',
      details: expect.objectContaining({ code: 'make_safe_step_open' }),
    });
  });

  it('blocks finishing later steps while an earlier make-safe step is open even with confirmation', async () => {
    const content = fixtureContent();
    content.steps = content.steps.map((step, index) => ({
      ...step,
      kind:
        index === 1 ? 'make_safe' : index === 0 ? 'work' : step.kind,
    }));
    const orderedProject = await seedProject(db, userId);
    const orderedGuide = await seedGuide(db, orderedProject, content);
    const first = content.steps[0]!;
    const makeSafe = content.steps[1]!;
    const third = content.steps[2]!;

    await setStepStatus(
      orderedProject,
      {
        guideId: orderedGuide.id,
        stepKey: first.key,
        status: 'done',
      },
      { db },
    );

    await expect(
      setStepStatus(
        orderedProject,
        {
          guideId: orderedGuide.id,
          stepKey: third.key,
          status: 'done',
          confirmOpenEarlier: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'conflict',
      details: expect.objectContaining({
        code: 'make_safe_step_open',
        openSteps: [makeSafe.key],
      }),
    });

    await expect(
      setStepStatus(
        orderedProject,
        {
          guideId: orderedGuide.id,
          stepKey: makeSafe.key,
          status: 'skipped',
        },
        { db },
      ),
    ).rejects.toMatchObject({
      details: expect.objectContaining({
        code: 'make_safe_cannot_be_skipped',
      }),
    });

    await setStepStatus(
      orderedProject,
      {
        guideId: orderedGuide.id,
        stepKey: makeSafe.key,
        status: 'done',
      },
      { db },
    );
    const finished = await setStepStatus(
      orderedProject,
      {
        guideId: orderedGuide.id,
        stepKey: third.key,
        status: 'done',
        confirmEarlierOpen: true,
      },
      { db },
    );
    expect(finished.step?.status).toBe('done');
  });

  it('requires confirmation when finishing a step with open earlier steps and stores nothing on refusal', async () => {
    const content = fixtureContent();
    content.steps[0]!.kind = 'work';
    const confirmProject = await seedProject(db, userId);
    const confirmGuide = await seedGuide(db, confirmProject, content);
    const second = content.steps[1]!;

    await expect(
      setStepStatus(
        confirmProject,
        {
          guideId: confirmGuide.id,
          stepKey: second.key,
          status: 'done',
        },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: expect.objectContaining({
        code: 'earlier_steps_open',
        openSteps: [content.steps[0]!.key],
      }),
    });

    const rows = await db
      .select()
      .from(schema.guideProgress)
      .where(
        and(
          eq(schema.guideProgress.projectId, confirmProject),
          eq(schema.guideProgress.guideId, confirmGuide.id),
        ),
      );
    expect(rows).toHaveLength(0);

    const confirmed = await setStepStatus(
      confirmProject,
      {
        guideId: confirmGuide.id,
        stepKey: second.key,
        status: 'done',
        confirmEarlierOpen: true,
      },
      { db },
    );
    expect(confirmed.step?.status).toBe('done');
  });

  it('sets the project active on the first doing and logs one status change event', async () => {
    const content = fixtureContent();
    await db
      .update(schema.projects)
      .set({ status: 'ready' })
      .where(eq(schema.projects.id, projectId));

    await setStepStatus(
      projectId,
      {
        guideId,
        stepKey: content.steps[0]!.key,
        status: 'doing',
      },
      { db },
    );
    await setStepStatus(
      projectId,
      {
        guideId,
        stepKey: content.steps[1]!.key,
        status: 'doing',
      },
      { db },
    );

    const [projectRow] = await db
      .select({ status: schema.projects.status })
      .from(schema.projects)
      .where(eq(schema.projects.id, projectId));
    expect(projectRow?.status).toBe('active');

    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(
        and(
          eq(schema.projectEvents.projectId, projectId),
          eq(schema.projectEvents.type, 'status_changed'),
        ),
      );
    expect(events).toHaveLength(1);
    expect(events[0]?.data).toMatchObject({ from: 'ready', to: 'active' });
  });

  it('records one step_done event and keeps completedAt when done is saved twice', async () => {
    const content = fixtureContent();
    const firstKey = content.steps[0]!.key;
    const firstTime = new Date('2026-12-16T10:00:00.000Z');
    const secondTime = new Date('2026-12-16T10:05:00.000Z');

    const first = await setStepStatus(
      projectId,
      { guideId, stepKey: firstKey, status: 'done' },
      { db, now: firstTime },
    );
    const completedFirst = first.step?.completedAt;

    const second = await setStepStatus(
      projectId,
      { guideId, stepKey: firstKey, status: 'done' },
      { db, now: secondTime },
    );
    expect(second.step?.completedAt).toBe(completedFirst);

    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(
        and(
          eq(schema.projectEvents.projectId, projectId),
          eq(schema.projectEvents.type, 'step_done'),
        ),
      );
    expect(events).toHaveLength(1);
    expect(events[0]?.data).toMatchObject({
      guideId,
      stepKey: firstKey,
      stepIndex: 0,
    });
  });

  it('stores Arabic, emoji, HTML and RTL text notes verbatim apart from outer trimming', async () => {
    const content = fixtureContent();
    const note =
      '  <script>alert(1)</script> فحص الحنفية 😀 \u200F  ';
    const result = await setStepStatus(
      projectId,
      {
        guideId,
        stepKey: content.steps[0]!.key,
        status: 'doing',
        note,
      },
      { db },
    );
    expect(result.step?.note).toBe(
      '<script>alert(1)</script> فحص الحنفية 😀 \u200F',
    );
  });

  it('continues at the first open step after done and skipped steps', async () => {
    const content = fixtureContent();
    await setStepStatus(
      projectId,
      {
        guideId,
        stepKey: content.steps[0]!.key,
        status: 'done',
      },
      { db },
    );
    await setStepStatus(
      projectId,
      {
        guideId,
        stepKey: content.steps[1]!.key,
        status: 'skipped',
      },
      { db },
    );

    const progress = await getProgress(projectId, { db, guideId });
    expect(progress.continueStepKey).toBe(content.steps[2]!.key);
    expect(progress.currentStepKey).toBe(content.steps[2]!.key);
    expect(progress.doneCount).toBe(1);
    expect(progress.totalCount).toBe(content.steps.length);
    expect(progress.percent).toBe(50);
  });

  it('starts a new version with clean progress and checklist while the old version stays readable', async () => {
    const content = fixtureContent();
    const firstKey = content.steps[0]!.key;
    const toolKey = content.tools[0]!.key;

    await setStepStatus(
      projectId,
      {
        guideId,
        stepKey: firstKey,
        status: 'done',
        note: 'Old version note',
      },
      { db },
    );
    await setChecklistItem(
      projectId,
      {
        guideId,
        kind: 'inspection',
        itemKey: firstKey,
        checked: true,
      },
      { db },
    );
    await setChecklistItem(
      projectId,
      {
        guideId,
        kind: 'tool',
        itemKey: toolKey,
        checked: true,
      },
      { db },
    );

    const second = await seedGuide(db, projectId, content, 'second');
    const current = await getProgress(projectId, { db });
    expect(current.guideId).toBe(second.id);
    expect(current.steps.every((step) => step.status === 'todo')).toBe(true);
    expect(
      current.steps.find((step) => step.stepKey === firstKey)?.doneWhenChecked,
    ).toBe(false);
    expect(
      current.steps.find((step) => step.stepKey === firstKey)?.note,
    ).toBeNull();

    const currentChecklist = await getChecklist(projectId, { db });
    expect(
      currentChecklist.some(
        (item) => item.guideId === second.id && item.kind === 'tool',
      ),
    ).toBe(false);

    const oldProgress = await getProgress(projectId, { db, guideId });
    expect(
      oldProgress.steps.find((step) => step.stepKey === firstKey)?.status,
    ).toBe('done');
    expect(
      oldProgress.steps.find((step) => step.stepKey === firstKey)
        ?.doneWhenChecked,
    ).toBe(true);
    expect(
      oldProgress.steps.find((step) => step.stepKey === firstKey)?.note,
    ).toBe('Old version note');
  });

  it('attaches step photos and returns them only for that step', async () => {
    const content = fixtureContent();
    const firstKey = content.steps[0]!.key;
    const secondKey = content.steps[1]!.key;
    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId,
      kind: 'image',
      mime: 'image/jpeg',
      size: 12,
      storageKey: `${userId}/${uploadId}/file.jpg`,
      thumbKey: null,
      originalName: 'step-photo.jpg',
      sha256: 'abc123',
    });

    await addProjectUploads(userId, projectId, [uploadId], {
      db,
      stepKey: secondKey,
    });

    const progress = await getProgress(projectId, { db, guideId });
    expect(
      progress.byStepKey[secondKey]?.photos.map((photo) => photo.originalName),
    ).toEqual(['step-photo.jpg']);
    expect(progress.byStepKey[firstKey]?.photos).toEqual([]);
    expect(await getStepPhotos(projectId, secondKey, { db })).toHaveLength(1);
    expect(await getStepPhotos(projectId, firstKey, { db })).toEqual([]);
  });

  it('refuses another user upload on either side of the project link', async () => {
    const uploadId = crypto.randomUUID();
    await db.insert(schema.uploads).values({
      id: uploadId,
      userId: otherUserId,
      kind: 'image',
      mime: 'image/jpeg',
      size: 12,
      storageKey: `${otherUserId}/${uploadId}/file.jpg`,
      thumbKey: null,
      originalName: 'other-photo.jpg',
      sha256: 'def456',
    });

    await expect(
      addProjectUploads(otherUserId, projectId, [uploadId], {
        db,
        stepKey: fixtureContent().steps[0]!.key,
      }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    await expect(
      addProjectUploads(userId, projectId, [uploadId], {
        db,
        stepKey: fixtureContent().steps[0]!.key,
      }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('enforces project ownership and missing projects across progress and checklist service calls', async () => {
    const content = fixtureContent();
    const stepKey = content.steps[0]!.key;
    const missingProjectId = crypto.randomUUID();

    await expect(
      getProgress(otherUserId, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      getProgress(projectId, { db, userId: otherUserId }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      setStepStatus(
        otherUserId,
        projectId,
        {
          guideId,
          stepKey,
          status: 'doing',
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      getChecklist(otherUserId, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      setChecklistItem(
        otherUserId,
        projectId,
        {
          guideId,
          kind: 'tool',
          itemKey: content.tools[0]!.key,
          checked: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    await expect(
      getProgress(missingProjectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      setStepStatus(missingProjectId, {
        guideId,
        stepKey,
        status: 'doing',
      }, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      getChecklist(missingProjectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      setChecklistItem(missingProjectId, {
        guideId,
        kind: 'tool',
        itemKey: 'tool-x',
        checked: true,
      }, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('records stopped events with step details and refuses another user', async () => {
    const content = fixtureContent();
    const stepKey = content.steps[0]!.key;
    const result = await recordStopped(
      userId,
      projectId,
      {
        guideId,
        stepKey,
        reason: 'Gas smell near the valve',
      },
      { db },
    );
    expect(result).toEqual({ ok: true, type: 'stopped' });

    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(
        and(
          eq(schema.projectEvents.projectId, projectId),
          eq(schema.projectEvents.type, 'stopped'),
        ),
      );
    expect(events).toHaveLength(1);
    expect(events[0]?.data).toMatchObject({
      guideId,
      stepKey,
      reason: 'Gas smell near the valve',
    });

    await expect(
      recordStopped(otherUserId, projectId, {}, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
  });

  it('records only one step_done event when the same done request arrives twice at once', async () => {
    const content = fixtureContent();
    const stepKey = content.steps[0]!.key;
    const sameTime = new Date('2026-12-16T11:00:00.000Z');

    const [first, second] = await Promise.all([
      setStepStatus(
        projectId,
        { guideId, stepKey, status: 'done' },
        { db, now: sameTime },
      ),
      setStepStatus(
        projectId,
        { guideId, stepKey, status: 'done' },
        { db, now: sameTime },
      ),
    ]);
    expect(first.step?.status).toBe('done');
    expect(second.step?.status).toBe('done');

    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(
        and(
          eq(schema.projectEvents.projectId, projectId),
          eq(schema.projectEvents.type, 'step_done'),
        ),
      );
    expect(events).toHaveLength(1);
  });

  it('logs one status_changed event when two steps start together on a ready project', async () => {
    const content = fixtureContent();
    await db
      .update(schema.projects)
      .set({ status: 'ready' })
      .where(eq(schema.projects.id, projectId));

    await Promise.all([
      setStepStatus(
        projectId,
        {
          guideId,
          stepKey: content.steps[0]!.key,
          status: 'doing',
        },
        { db },
      ),
      setStepStatus(
        projectId,
        {
          guideId,
          stepKey: content.steps[1]!.key,
          status: 'doing',
        },
        { db },
      ),
    ]);

    const [projectRow] = await db
      .select({ status: schema.projects.status })
      .from(schema.projects)
      .where(eq(schema.projects.id, projectId));
    expect(projectRow?.status).toBe('active');

    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(
        and(
          eq(schema.projectEvents.projectId, projectId),
          eq(schema.projectEvents.type, 'status_changed'),
        ),
      );
    expect(events).toHaveLength(1);
  });

  it('accepts two simultaneous ticks on the same new item and keeps the newest one', async () => {
    const content = fixtureContent();
    const itemKey = content.tools[0]!.key;
    const earlier = new Date('2026-12-16T11:00:00.000Z');
    const later = new Date('2026-12-16T11:00:10.000Z');

    const results = await Promise.all([
      setChecklistItem(
        projectId,
        {
          guideId,
          kind: 'tool',
          itemKey,
          checked: true,
          clientUpdatedAt: earlier.toISOString(),
        },
        { db },
      ),
      setChecklistItem(
        projectId,
        {
          guideId,
          kind: 'tool',
          itemKey,
          checked: false,
          clientUpdatedAt: later.toISOString(),
        },
        { db },
      ),
    ]);
    expect(results[0].ignored).toBe(false);
    expect(results[1].ignored).toBe(false);

    const rows = await db
      .select()
      .from(schema.checklistItems)
      .where(
        and(
          eq(schema.checklistItems.projectId, projectId),
          eq(schema.checklistItems.kind, 'tool'),
          eq(schema.checklistItems.itemKey, itemKey),
        ),
      );
    expect(rows).toHaveLength(1);
    expect(rows[0]?.checked).toBe(false);
  });
});
