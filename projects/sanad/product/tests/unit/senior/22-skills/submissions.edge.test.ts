import crypto from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { deleteUpload } from '@/modules/uploads/service';
import { listPracticalDefinitions } from '@/modules/skills/practical-definitions';
import {
  getLearnerSubmission,
  getPracticalTaskView,
  listLearnerSubmissions,
  listPracticalTasksForSkills,
  listProjectChoices,
  submitPractical,
} from '@/modules/skills/service';
import {
  createTestStorage,
  restoreEnv,
  saveEnv,
  seedProject,
  seedSkillsUser,
  seedUploadRows,
  setupScriptedEnv,
  type SavedEnv,
} from './helpers';

describe('senior practical submissions edge cases', () => {
  let db: Db;
  let storageDir: string;
  let storage: Awaited<ReturnType<typeof createTestStorage>>['storage'];
  let saved: SavedEnv;
  const automotive = listPracticalDefinitions().filter(
    (entry) => entry.field === 'automotive',
  );

  beforeAll(async () => {
    saved = saveEnv();
    setupScriptedEnv();
    db = await createTestDb();
    const info = await createTestStorage();
    storageDir = info.dir;
    storage = info.storage;
  });

  afterAll(async () => {
    restoreEnv(saved);
    const fs = await import('node:fs/promises');
    await fs.rm(storageDir, { recursive: true, force: true });
  });

  it('accepts two and ten photos, trims notes and resolves locale from profile or input', async () => {
    const user = await seedSkillsUser(db, { locale: 'ar' });
    const uploads = await seedUploadRows(db, user.id, 'image', 10);
    const [firstTask, secondTask, thirdTask] = automotive;
    const two = await submitPractical(
      user.id,
      firstTask!.id,
      {
        uploadIds: uploads.slice(0, 2),
        notes: '  Front-left tyre of my 2016 Hyundai Elantra, size 205/55 R16 91V.  ',
        ownWorkConfirmed: true,
      },
      { db },
    );
    expect(two.status).toBe('submitted');
    expect(two.notes).toBe(
      'Front-left tyre of my 2016 Hyundai Elantra, size 205/55 R16 91V.',
    );
    expect(two.locale).toBe('ar');
    expect(two.uploadIds).toEqual(uploads.slice(0, 2));

    const ten = await submitPractical(
      user.id,
      secondTask!.id,
      {
        uploadIds: uploads,
        notes: 'Ten photos of both front tyres before and after cleaning.',
        ownWorkConfirmed: true,
        locale: 'en',
      },
      { db },
    );
    expect(ten.status).toBe('submitted');
    expect(ten.uploadIds).toHaveLength(10);
    expect(ten.locale).toBe('en');

    await expect(
      submitPractical(
        user.id,
        thirdTask!.id,
        {
          uploadIds: uploads.slice(0, 2),
          notes: 'Valid notes but an unsupported locale.',
          ownWorkConfirmed: true,
          locale: 'fr' as unknown as 'en',
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
  });

  it('splits evidence rules: one image, eleven items, two videos, mixed or non-media files fail; one owned video passes', async () => {
    const user = await seedSkillsUser(db);
    const other = await seedSkillsUser(db);
    const images = await seedUploadRows(db, user.id, 'image', 2);
    const videos = await seedUploadRows(db, user.id, 'video', 2);
    const document = await seedUploadRows(db, user.id, 'document', 1);
    const audio = await seedUploadRows(db, user.id, 'audio', 1);
    const otherImages = await seedUploadRows(db, other.id, 'image', 2);
    const task = automotive[0]!;
    const notes = 'Real notes describing the tyre sidewall markings I photographed.';

    const base = { notes, ownWorkConfirmed: true };
    await expect(
      submitPractical(user.id, task.id, { ...base, uploadIds: [images[0]!] }, { db }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(user.id, task.id, { ...base, uploadIds: [] }, { db }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(
        user.id,
        task.id,
        { ...base, uploadIds: [images[0]!, images[0]!] },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(
        user.id,
        task.id,
        { ...base, uploadIds: Array.from({ length: 11 }, () => crypto.randomUUID()) },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(user.id, task.id, { ...base, uploadIds: videos }, { db }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(
        user.id,
        task.id,
        { ...base, uploadIds: [images[0]!, videos[0]!] },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(
        user.id,
        task.id,
        { ...base, uploadIds: [images[0]!, document[0]!] },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(
        user.id,
        task.id,
        { ...base, uploadIds: [audio[0]!, images[0]!] },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(
        user.id,
        task.id,
        { ...base, uploadIds: [images[0]!, crypto.randomUUID()] },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      submitPractical(
        user.id,
        task.id,
        { ...base, uploadIds: otherImages },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const video = await submitPractical(
      user.id,
      task.id,
      { ...base, uploadIds: [videos[0]!] },
      { db },
    );
    expect(video.status).toBe('submitted');
    expect(video.uploadIds).toEqual([videos[0]!]);
  });

  it('requires notes and the own-work declaration and validates linked projects and long notes', async () => {
    const user = await seedSkillsUser(db);
    const other = await seedSkillsUser(db);
    const images = await seedUploadRows(db, user.id, 'image', 2);
    const otherProject = await seedProject(db, other.id, {
      categorySlug: 'automotive',
      status: 'active',
      outcome: null,
    });
    const ownProject = await seedProject(db, user.id, {
      categorySlug: 'automotive',
      status: 'active',
      outcome: null,
      title: 'Clean and inspect the front wheel arches',
    });
    const [task1, task2, task3, task4] = automotive;

    await expect(
      submitPractical(
        user.id,
        task1!.id,
        { uploadIds: images, notes: '   \n\t  ', ownWorkConfirmed: true },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(
        user.id,
        task1!.id,
        { uploadIds: images, notes: 'x'.repeat(5001), ownWorkConfirmed: true },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(
        user.id,
        task1!.id,
        { uploadIds: images, notes: 'Notes without the declaration.' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(
        user.id,
        task1!.id,
        {
          uploadIds: images,
          notes: 'Notes with the declaration explicitly false.',
          ownWorkConfirmed: false,
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    await expect(
      submitPractical(
        user.id,
        task1!.id,
        {
          uploadIds: images,
          notes: 'My own work on the front-left tyre.',
          ownWorkConfirmed: true,
          projectId: otherProject,
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      submitPractical(
        user.id,
        task1!.id,
        {
          uploadIds: images,
          notes: 'My own work on the front-left tyre.',
          ownWorkConfirmed: true,
          projectId: crypto.randomUUID(),
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    const usingDescription = await submitPractical(
      user.id,
      task1!.id,
      {
        uploadIds: images,
        description:
          'Front-left tyre of my 2016 Hyundai Elantra, parked with the handbrake on. Size 205/55 R16 91V.',
        ownWorkConfirmed: true,
      },
      { db },
    );
    expect(usingDescription.notes).toContain('Front-left tyre of my 2016 Hyundai Elantra');
    expect(usingDescription.projectId).toBeNull();

    const linked = await submitPractical(
      user.id,
      task2!.id,
      {
        uploadIds: images,
        notes: 'I linked this tyre record to the project where I checked the arches.',
        ownWorkConfirmed: true,
        projectId: ownProject,
      },
      { db },
    );
    expect(linked.projectId).toBe(ownProject);

    const deletableProject = await seedProject(db, user.id, {
      categorySlug: 'automotive',
      status: 'active',
      outcome: null,
    });
    const withDeletableProject = await submitPractical(
      user.id,
      task3!.id,
      {
        uploadIds: images,
        notes: 'Record linked to a project that I will delete afterwards.',
        ownWorkConfirmed: true,
        projectId: deletableProject,
      },
      { db },
    );
    await db
      .delete(schema.projects)
      .where(eq(schema.projects.id, deletableProject));
    const reloaded = await getLearnerSubmission(
      user.id,
      withDeletableProject.id,
      { db },
    );
    expect(reloaded.projectId).toBeNull();

    const maxNotes = await submitPractical(
      user.id,
      task4!.id,
      {
        uploadIds: images,
        notes: 'y'.repeat(5000),
        ownWorkConfirmed: true,
      },
      { db },
    );
    expect(maxNotes.notes).toHaveLength(5000);
  });

  it('limits each learner to ten submissions per day without blocking another learner', async () => {
    expect(automotive.length).toBeGreaterThanOrEqual(11);
    const userA = await seedSkillsUser(db);
    const userB = await seedSkillsUser(db);
    const imagesA = await seedUploadRows(db, userA.id, 'image', 2);
    const imagesB = await seedUploadRows(db, userB.id, 'image', 2);
    const notes =
      'I photographed the tyre sidewall on my parked car and wrote down the size and DOT date.';

    for (const task of automotive.slice(0, 10)) {
      const result = await submitPractical(
        userA.id,
        task.id,
        { uploadIds: imagesA, notes, ownWorkConfirmed: true },
        { db },
      );
      expect(result.status).toBe('submitted');
    }
    await expect(
      submitPractical(
        userA.id,
        automotive[10]!.id,
        { uploadIds: imagesA, notes, ownWorkConfirmed: true },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'rate_limited', status: 429 });

    const otherResult = await submitPractical(
      userB.id,
      automotive[0]!.id,
      { uploadIds: imagesB, notes, ownWorkConfirmed: true },
      { db },
    );
    expect(otherResult.status).toBe('submitted');

    const rows = await db
      .select({ key: schema.rateLimits.key, count: schema.rateLimits.count })
      .from(schema.rateLimits)
      .where(eq(schema.rateLimits.key, `skills-submit:${userA.id}`));
    expect(rows[0]?.count).toBeGreaterThanOrEqual(10);
  });

  it('keeps learner lists and project choices to the owner and tolerates missing or wrong-typed ids', async () => {
    const userA = await seedSkillsUser(db);
    const userB = await seedSkillsUser(db);
    const imagesA = await seedUploadRows(db, userA.id, 'image', 2);
    const imagesB = await seedUploadRows(db, userB.id, 'image', 2);
    const task = automotive[0]!;
    const notes =
      'Front-left tyre of my car photographed in the driveway with the handbrake on.';
    const submissionA = await submitPractical(
      userA.id,
      task.id,
      { uploadIds: imagesA, notes, ownWorkConfirmed: true },
      { db },
    );
    const submissionB = await submitPractical(
      userB.id,
      task.id,
      { uploadIds: imagesB, notes, ownWorkConfirmed: true },
      { db },
    );

    const listA = await listLearnerSubmissions(userA.id, task.id, { db });
    expect(listA.map((entry) => entry.id)).toEqual([submissionA.id]);
    const listB = await listLearnerSubmissions(userB.id, task.id, { db });
    expect(listB.map((entry) => entry.id)).toEqual([submissionB.id]);
    await expect(
      getLearnerSubmission(userA.id, submissionB.id, { db }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      getLearnerSubmission(userB.id, submissionA.id, { db }),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      listLearnerSubmissions(userA.id, 'no-such-task', { db }),
    ).rejects.toMatchObject({ status: 404 });

    await seedProject(db, userA.id, {
      categorySlug: 'automotive',
      status: 'active',
      outcome: null,
      title: 'Zeta project on my car',
    });
    await seedProject(db, userA.id, {
      categorySlug: 'automotive',
      status: 'active',
      outcome: null,
      title: 'Alpha project on my car',
    });
    await seedProject(db, userB.id, {
      categorySlug: 'automotive',
      status: 'active',
      outcome: null,
      title: 'Other learner project',
    });
    const choicesA = await listProjectChoices(userA.id, { db });
    expect(choicesA.map((entry) => entry.title)).toEqual([
      'Alpha project on my car',
      'Zeta project on my car',
    ]);
    const choicesB = await listProjectChoices(userB.id, { db });
    expect(choicesB.map((entry) => entry.title)).toEqual([
      'Other learner project',
    ]);

    const view = await getPracticalTaskView(`  ${task.id}  `, { db });
    expect(view?.id).toBe(task.id);
    expect(view?.title.en).toBe(task.title.en);
    expect(view?.instructions.en).toEqual(task.instructions.en);
    expect(await getPracticalTaskView('missing-task', { db })).toBeNull();
    expect(
      await getPracticalTaskView(42 as unknown as string, { db }),
    ).toBeNull();
    const allTasks = await listPracticalTasksForSkills({ db });
    expect(allTasks.length).toBe(listPracticalDefinitions().length);
    expect(allTasks.some((entry) => entry.id === task.id)).toBe(true);
    await expect(
      submitPractical(
        userA.id,
        '   ',
        { uploadIds: imagesA, notes, ownWorkConfirmed: true },
        { db },
      ),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      submitPractical(
        userA.id,
        42 as unknown as string,
        { uploadIds: imagesA, notes, ownWorkConfirmed: true },
        { db },
      ),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('refuses to delete an uploaded evidence file that is still used by a submission', async () => {
    const user = await seedSkillsUser(db);
    const images = await seedUploadRows(db, user.id, 'image', 2);
    const task = automotive[0]!;
    await submitPractical(
      user.id,
      task.id,
      {
        uploadIds: images,
        notes: 'Front-left tyre of my car with the handbrake on and engine off.',
        ownWorkConfirmed: true,
      },
      { db },
    );
    await expect(
      deleteUpload(user.id, images[0]!, { db, storage }),
    ).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
      details: expect.objectContaining({
        detail: 'upload_in_use',
        usedBy: expect.arrayContaining(['submission']),
      }),
    });
  });
});
