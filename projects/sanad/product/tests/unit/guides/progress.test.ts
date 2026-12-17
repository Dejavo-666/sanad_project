import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { createProgressPutRoute } from '@/modules/guides/http';
import {
  getChecklist,
  getProgress,
  recordStopped,
  setChecklistItem,
  setStepStatus,
} from '@/modules/guides/progress';
import { getGuideState, saveGuideVersion } from '@/modules/guides/service';
import { guideContentSchema, type GuideContent } from '@/modules/guides/types';
import {
  addProjectUploads,
  createProject,
} from '@/modules/projects/service';
import type { SessionUser } from '@/server/auth';

const ORIGIN = 'http://localhost:3000';

function fixtureContent(name = 'plumbing.en.json'): GuideContent {
  const raw = fs.readFileSync(
    path.join(process.cwd(), 'tests', 'fixtures', 'guides', name),
    'utf8',
  );
  return guideContentSchema.parse(JSON.parse(raw) as unknown);
}

function makeSessionUser(
  id: string,
  locale: 'en' | 'ar' = 'en',
): SessionUser {
  return {
    id,
    email: `${id}@example.com`,
    name: `User ${id}`,
    role: 'user',
    locale,
    profile: {
      userId: id,
      role: 'user',
      country: 'JO',
      city: 'Amman',
      locale,
      units: 'metric',
      currency: 'JOD',
      experience: 'beginner',
      interests: [],
      adultConfirmedAt: new Date('2026-12-14T00:00:00.000Z'),
      onboardedAt: new Date('2026-12-14T00:00:00.000Z'),
      planId: 'free',
    },
  };
}

async function seedUser(db: Db, locale: 'en' | 'ar' = 'en'): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: 'Workspace User',
    email: `workspace-${userId.slice(0, 8)}@example.com`,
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

describe('guide progress workspace rules', () => {
  const originalEnv = {
    APP_URL: process.env.APP_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
  };

  let db: Db;
  let userId: string;
  let otherUserId: string;
  let projectId: string;
  let guideId: string;

  beforeEach(async () => {
    process.env.APP_URL = ORIGIN;
    process.env.BETTER_AUTH_SECRET =
      'sanad-workspace-progress-test-secret-0123456789';
    resetEnvForTests();
    db = await createTestDb();
    userId = await seedUser(db);
    otherUserId = await seedUser(db, 'ar');
    projectId = await seedProject(db, userId);
    const saved = await seedGuide(db, projectId, fixtureContent());
    guideId = saved.id;
  });

  afterEach(() => {
    if (originalEnv.APP_URL === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = originalEnv.APP_URL;
    if (originalEnv.BETTER_AUTH_SECRET === undefined) {
      delete process.env.BETTER_AUTH_SECRET;
    } else {
      process.env.BETTER_AUTH_SECRET = originalEnv.BETTER_AUTH_SECRET;
    }
    resetEnvForTests();
  });

  it('enforces step order, asks for confirmation, and first doing sets project active', async () => {
    const content = fixtureContent();
    const ordered = {
      ...content,
      steps: content.steps.map((step, index) => ({
        ...step,
        kind: index === 0 ? 'work' : step.kind,
      })),
    };
    const orderedProject = await seedProject(db, userId);
    const orderedGuide = await seedGuide(db, orderedProject, ordered);
    const firstKey = ordered.steps[0]!.key;
    const secondKey = ordered.steps[1]!.key;

    await expect(
      setStepStatus(
        orderedProject,
        {
          guideId: orderedGuide.id,
          stepKey: secondKey,
          status: 'done',
        },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: expect.objectContaining({ code: 'earlier_steps_open' }),
    });

    const confirmed = await setStepStatus(
      orderedProject,
      {
        guideId: orderedGuide.id,
        stepKey: secondKey,
        status: 'done',
        confirmOpenEarlier: true,
      },
      { db },
    );
    expect(confirmed.status).toBe('done');
    expect(confirmed.step?.status).toBe('done');

    await setStepStatus(
      orderedProject,
      {
        guideId: orderedGuide.id,
        stepKey: firstKey,
        status: 'doing',
      },
      { db },
    );
    const [projectRow] = await db
      .select({ status: schema.projects.status })
      .from(schema.projects)
      .where(eq(schema.projects.id, orderedProject));
    expect(projectRow?.status).toBe('active');
  });

  it('never lets a make-safe step be skipped through the service or the API', async () => {
    const content = fixtureContent();
    const makeSafeKey = content.steps[0]!.key;
    const nextKey = content.steps[1]!.key;
    expect(content.steps[0]!.kind).toBe('make_safe');

    await expect(
      setStepStatus(
        projectId,
        {
          guideId,
          stepKey: makeSafeKey,
          status: 'skipped',
        },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: expect.objectContaining({ code: 'make_safe_cannot_be_skipped' }),
    });

    await expect(
      setStepStatus(
        projectId,
        {
          guideId,
          stepKey: nextKey,
          status: 'done',
          confirmOpenEarlier: true,
        },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: expect.objectContaining({ code: 'make_safe_step_open' }),
    });

    const route = createProgressPutRoute({
      db,
      getSession: async () => makeSessionUser(userId),
    });
    const response = await route(
      new Request(`${ORIGIN}/api/projects/${projectId}/progress`, {
        method: 'PUT',
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guideId,
          stepKey: makeSafeKey,
          status: 'skipped',
        }),
      }),
      { params: Promise.resolve({ id: projectId }) },
    );
    expect(response.status).toBe(409);

    const rows = await db
      .select()
      .from(schema.guideProgress)
      .where(eq(schema.guideProgress.stepKey, makeSafeKey));
    expect(rows.some((row) => row.status === 'skipped')).toBe(false);
  });

  it('answers 404 for another user and for missing projects', async () => {
    const other = makeSessionUser(otherUserId, 'ar');
    await expect(
      getProgress(otherUserId, projectId, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      setStepStatus(
        otherUserId,
        projectId,
        {
          guideId,
          stepKey: fixtureContent().steps[0]!.key,
          status: 'doing',
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const route = createProgressPutRoute({
      db,
      getSession: async () => other,
    });
    const response = await route(
      new Request(`${ORIGIN}/api/projects/${projectId}/progress`, {
        method: 'PUT',
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guideId,
          stepKey: fixtureContent().steps[0]!.key,
          status: 'doing',
        }),
      }),
      { params: Promise.resolve({ id: projectId }) },
    );
    expect(response.status).toBe(404);
  });

  it('starts a new guide version with clean progress while the old version stays readable', async () => {
    const content = fixtureContent();
    const firstKey = content.steps[0]!.key;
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
    const older = await getProgress(projectId, { db, guideId });
    expect(older.steps.find((step) => step.stepKey === firstKey)?.status).toBe(
      'done',
    );

    const savedV2 = await saveGuideVersion(projectId, content, 'second', { db });
    const current = await getProgress(projectId, { db });
    expect(current.guideId).toBe(savedV2.id);
    expect(current.steps.every((step) => step.status === 'todo')).toBe(true);
    expect(current.steps.find((step) => step.stepKey === firstKey)?.note).toBeNull();

    const oldStillReadable = await getProgress(projectId, {
      db,
      guideId,
    });
    expect(oldStillReadable.guideId).toBe(guideId);
    expect(
      oldStillReadable.steps.find((step) => step.stepKey === firstKey)?.status,
    ).toBe('done');
    expect(
      oldStillReadable.steps.find((step) => step.stepKey === firstKey)?.note,
    ).toBe('Old version note');

    const state = await getGuideState(userId, projectId, { db });
    expect(state.guides.map((guide) => guide.version)).toEqual([2, 1]);
    expect(state.activeGuide?.id).toBe(savedV2.id);
  });

  it('stores notes, inspection ticks, linked photos, events, and keeps the newest change', async () => {
    const content = fixtureContent();
    const first = content.steps[0]!;
    const firstKey = first.key;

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
    let progress = await getProgress(projectId, { db });
    expect(
      progress.steps.find((step) => step.stepKey === firstKey)
        ?.doneWhenChecked,
    ).toBe(true);

    const checklist = await getChecklist(projectId, { db });
    expect(
      checklist.some(
        (item) =>
          item.kind === 'inspection' &&
          item.itemKey === firstKey &&
          item.checked,
      ),
    ).toBe(true);

    const updated = await setStepStatus(
      projectId,
      {
        guideId,
        stepKey: firstKey,
        status: 'done',
        note: 'Valve closed and tap drained',
      },
      { db },
    );
    expect(updated.step?.note).toBe('Valve closed and tap drained');

    const stale = await setStepStatus(
      projectId,
      {
        guideId,
        stepKey: firstKey,
        status: 'doing',
        note: 'Stale offline change',
        clientUpdatedAt: new Date(Date.now() - 60_000).toISOString(),
      },
      { db },
    );
    expect(stale.ignored).toBe(true);
    progress = await getProgress(projectId, { db });
    expect(
      progress.steps.find((step) => step.stepKey === firstKey)?.status,
    ).toBe('done');
    expect(
      progress.steps.find((step) => step.stepKey === firstKey)?.note,
    ).toBe('Valve closed and tap drained');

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
      stepKey: firstKey,
    });
    progress = await getProgress(projectId, { db });
    expect(
      progress.steps.find((step) => step.stepKey === firstKey)?.photos,
    ).toHaveLength(1);
    expect(progress.steps[0]?.photos[0]?.originalName).toBe('step-photo.jpg');

    const events = await db
      .select()
      .from(schema.projectEvents)
      .where(eq(schema.projectEvents.projectId, projectId));
    expect(events.some((event) => event.type === 'guide_created')).toBe(true);
    expect(events.some((event) => event.type === 'step_done')).toBe(true);

    await recordStopped(userId, projectId, { guideId, stepKey: firstKey }, { db });
    const stoppedEvents = await db
      .select()
      .from(schema.projectEvents)
      .where(eq(schema.projectEvents.projectId, projectId));
    expect(stoppedEvents.some((event) => event.type === 'stopped')).toBe(true);
  });
});
