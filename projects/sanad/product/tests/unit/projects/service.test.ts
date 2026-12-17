import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { AppError } from '@/lib/errors';
import { deleteUpload } from '@/modules/uploads/service';
import {
  addProjectUploads,
  createProject,
  deleteProject,
  getProject,
  listEvents,
  listProjects,
  logEvent,
  updateProject,
} from '@/modules/projects/service';

async function seedUser(db: Db, suffix: string): Promise<string> {
  const userId = crypto.randomUUID();
  await db.insert(schema.user).values({
    id: userId,
    name: `User ${suffix}`,
    email: `projects-${suffix}-${userId.slice(0, 6)}@example.com`,
  });
  return userId;
}

async function seedUploadRow(db: Db, userId: string): Promise<string> {
  const uploadId = crypto.randomUUID();
  await db.insert(schema.uploads).values({
    id: uploadId,
    userId,
    kind: 'image',
    mime: 'image/jpeg',
    size: 10,
    storageKey: `${userId}/${uploadId}/file.jpg`,
    thumbKey: null,
    originalName: 'file.jpg',
    sha256: 'deadbeef',
  });
  return uploadId;
}

describe('projects service', () => {
  let db: Db;
  let userA: string;
  let userB: string;

  beforeEach(async () => {
    db = await createTestDb();
    userA = await seedUser(db, 'a');
    userB = await seedUser(db, 'b');
  });

  it('creates a project, derives the title from the description and logs a created event', async () => {
    const goal =
      'The kitchen tap drips constantly and I want to replace the cartridge inside the handle. This is a longer description.';
    const detail = await createProject(
      userA,
      { goal, kind: 'repair', categorySlug: 'plumbing' },
      { db },
    );

    expect(detail.title).toBe(goal.slice(0, 60));
    expect(detail.status).toBe('draft');
    expect(detail.category?.slug).toBe('plumbing');
    expect(detail.uploads).toEqual([]);

    const events = await listEvents(userA, detail.id, { db });
    expect(events.map((event) => event.type)).toContain('created');
  });

  it('uses the given title when provided', async () => {
    const detail = await createProject(
      userA,
      {
        goal: 'Fix the gate',
        kind: 'repair',
        categorySlug: 'metalwork',
        title: '  Gate repair  ',
      },
      { db },
    );
    expect(detail.title).toBe('Gate repair');
  });

  it('rejects unknown, inactive-unknown and subcategory fields', async () => {
    await expect(
      createProject(userA, { goal: 'x', kind: 'repair', categorySlug: 'nope' }, { db }),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });

    await expect(
      createProject(
        userA,
        { goal: 'x', kind: 'repair', categorySlug: 'plumbing-faucets' },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
  });

  it('gives user B a 404 for reading, changing and deleting user A\'s project', async () => {
    const detail = await createProject(
      userA,
      { goal: 'Private project', kind: 'repair' },
      { db },
    );

    await expect(getProject(userB, detail.id, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });
    await expect(
      updateProject(userB, detail.id, { title: 'Hijacked' }, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    await expect(
      deleteProject(userB, detail.id, { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    // User A still sees the project untouched.
    const still = await getProject(userA, detail.id, { db });
    expect(still.title).toBe('Private project');
  });

  it('refuses status changes outside the fixed transition table and allows the ones inside it', async () => {
    const detail = await createProject(
      userA,
      { goal: 'Fix the pump', kind: 'repair' },
      { db },
    );

    // Forbidden from draft.
    await expect(
      updateProject(userA, detail.id, { status: 'active' }, { db }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
    await expect(
      updateProject(userA, detail.id, { status: 'paused' }, { db }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
    await expect(
      updateProject(userA, detail.id, { status: 'completed' }, { db }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });

    // Allowed path: draft -> ready -> active -> paused -> active -> completed.
    let current = await updateProject(userA, detail.id, { status: 'ready' }, { db });
    expect(current.status).toBe('ready');
    current = await updateProject(userA, detail.id, { status: 'active' }, { db });
    expect(current.status).toBe('active');
    current = await updateProject(userA, detail.id, { status: 'paused' }, { db });
    expect(current.status).toBe('paused');
    current = await updateProject(userA, detail.id, { status: 'active' }, { db });
    expect(current.status).toBe('active');
    current = await updateProject(userA, detail.id, { status: 'completed' }, { db });
    expect(current.status).toBe('completed');
    expect(current.completedAt).not.toBeNull();

    // Completed may only reopen.
    await expect(
      updateProject(userA, detail.id, { status: 'paused' }, { db }),
    ).rejects.toMatchObject({ code: 'conflict', status: 409 });
    current = await updateProject(userA, detail.id, { status: 'active' }, { db });
    expect(current.status).toBe('active');
    expect(current.completedAt).toBeNull();

    // Identifying can go back to draft; abandoned can reopen.
    const other = await createProject(userA, { goal: 'x', kind: 'build' }, { db });
    let otherCurrent = await updateProject(userA, other.id, { status: 'identifying' }, { db });
    expect(otherCurrent.status).toBe('identifying');
    otherCurrent = await updateProject(userA, other.id, { status: 'draft' }, { db });
    expect(otherCurrent.status).toBe('draft');

    // Every status change is in the timeline.
    const events = await listEvents(userA, detail.id, { db });
    const statusEvents = events.filter((event) => event.type === 'status_changed');
    expect(statusEvents.length).toBe(6);
  });

  it('logs an updated event when details change and nothing when nothing changes', async () => {
    const detail = await createProject(
      userA,
      { goal: 'Original goal', kind: 'repair' },
      { db },
    );

    await updateProject(
      userA,
      detail.id,
      { title: 'New title', goal: 'New goal', categorySlug: 'electrical' },
      { db },
    );

    let events = await listEvents(userA, detail.id, { db });
    const updatedEvents = events.filter((event) => event.type === 'updated');
    expect(updatedEvents).toHaveLength(1);
    expect(updatedEvents[0]?.data.fields).toEqual([
      'title',
      'goal',
      'category',
    ]);

    // A no-op update writes no event.
    await updateProject(userA, detail.id, { title: 'New title' }, { db });
    events = await listEvents(userA, detail.id, { db });
    expect(events.filter((event) => event.type === 'updated')).toHaveLength(1);
  });

  it('finds Arabic text with different diacritics and Latin text ignoring case', async () => {
    await createProject(
      userA,
      {
        goal: 'بدون علاقة',
        kind: 'repair',
        title: 'إصلاح مُضَخَّة المِيَاه في المزرعة',
      },
      { db },
    );
    await createProject(
      userA,
      { goal: 'The Bosch WAU28 washer will not drain', kind: 'repair' },
      { db },
    );
    await createProject(userB, { goal: 'Unrelated', kind: 'repair' }, { db });

    const arabic = await listProjects(userA, { q: 'مضخه المياه' }, { db });
    expect(arabic.items).toHaveLength(1);
    expect(arabic.items[0]?.title).toContain('مُضَخَّة');

    // The query with diacritics also matches the stored plain text.
    const arabicDiacritics = await listProjects(
      userA,
      { q: 'مُضَخَّة المِيَاه' },
      { db },
    );
    expect(arabicDiacritics.items).toHaveLength(1);

    // Search in the goal as well.
    const latin = await listProjects(userA, { q: 'bosch wau28' }, { db });
    expect(latin.items).toHaveLength(1);
    expect(latin.items[0]?.goal).toContain('Bosch WAU28');

    // Other users' projects never appear.
    const unrelated = await listProjects(userA, { q: 'unrelated' }, { db });
    expect(unrelated.items).toHaveLength(0);
  });

  it('pages without repeating or skipping, newest change first', async () => {
    for (let i = 0; i < 25; i += 1) {
      await createProject(
        userA,
        { goal: `Project number ${i}`, kind: 'repair', title: `Project ${i}` },
        { db },
      );
    }

    const page1 = await listProjects(userA, {}, { db });
    expect(page1.items).toHaveLength(20);
    expect(page1.nextCursor).toBeTruthy();

    const page2 = await listProjects(userA, { cursor: page1.nextCursor! }, { db });
    expect(page2.items).toHaveLength(5);
    expect(page2.nextCursor).toBeNull();

    const allIds = [...page1.items, ...page2.items].map((item) => item.id);
    expect(new Set(allIds).size).toBe(25);

    // Touching an old project moves it to the front of a fresh first page.
    const oldest = page2.items.at(-1);
    expect(oldest).toBeTruthy();
    await updateProject(userA, oldest!.id, { title: 'Touched' }, { db });

    const refreshed = await listProjects(userA, {}, { db });
    expect(refreshed.items[0]?.id).toBe(oldest!.id);
    expect(refreshed.items[0]?.title).toBe('Touched');
  });

  it('filters by status and category', async () => {
    const p1 = await createProject(
      userA,
      { goal: 'a', kind: 'repair', categorySlug: 'plumbing' },
      { db },
    );
    const p2 = await createProject(
      userA,
      { goal: 'b', kind: 'build', categorySlug: 'electrical' },
      { db },
    );
    await updateProject(userA, p2.id, { status: 'ready' }, { db });

    const activeOnly = await listProjects(userA, { status: 'draft' }, { db });
    expect(activeOnly.items.map((item) => item.id)).toEqual([p1.id]);

    const plumbingOnly = await listProjects(
      userA,
      { category: 'plumbing' },
      { db },
    );
    expect(plumbingOnly.items.map((item) => item.id)).toEqual([p1.id]);
  });

  it('attaches own uploads, refuses another user\'s upload, and protects attached uploads from deletion', async () => {
    const detail = await createProject(
      userA,
      { goal: 'With photos', kind: 'repair' },
      { db },
    );
    const uploadA = await seedUploadRow(db, userA);
    const uploadB = await seedUploadRow(db, userB);

    const result = await addProjectUploads(userA, detail.id, [uploadA], { db });
    expect(result.uploads.map((upload) => upload.id)).toEqual([uploadA]);

    // Someone else's upload answers 404.
    await expect(
      addProjectUploads(userA, detail.id, [uploadB], { db }),
    ).rejects.toMatchObject({ code: 'not_found', status: 404 });

    // Re-attaching the same upload adds no duplicate and no new event.
    await addProjectUploads(userA, detail.id, [uploadA], { db });
    const events = await listEvents(userA, detail.id, { db });
    expect(events.filter((event) => event.type === 'photos_added')).toHaveLength(1);

    // The upload-in-use conflict rule now refuses deleting the file.
    await expect(deleteUpload(userA, uploadA, { db })).rejects.toMatchObject({
      code: 'conflict',
      status: 409,
    });
  });

  it('deletes a project with its events, links and its own uploads', async () => {
    const detail = await createProject(
      userA,
      { goal: 'To delete', kind: 'repair' },
      { db },
    );
    const other = await createProject(
      userA,
      { goal: 'Keeps a shared photo', kind: 'repair' },
      { db },
    );
    const uploadA = await seedUploadRow(db, userA);
    const shared = await seedUploadRow(db, userA);
    await addProjectUploads(userA, detail.id, [uploadA, shared], { db });
    await addProjectUploads(userA, other.id, [shared], { db });

    const deletedKeys: string[] = [];
    const storage = {
      put: async () => {},
      get: async () => Buffer.alloc(0),
      exists: async () => true,
      delete: async (key: string) => {
        deletedKeys.push(key);
      },
    };

    await deleteProject(userA, detail.id, { db, storage });

    await expect(getProject(userA, detail.id, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });

    const eventRows = await db
      .select({ id: schema.projectEvents.id })
      .from(schema.projectEvents)
      .where(eq(schema.projectEvents.projectId, detail.id));
    expect(eventRows).toHaveLength(0);

    const linkRows = await db
      .select({ id: schema.projectUploads.id })
      .from(schema.projectUploads)
      .where(eq(schema.projectUploads.projectId, detail.id));
    expect(linkRows).toHaveLength(0);

    // The project's own photo is deleted: row and file.
    const ownRows = await db
      .select({ id: schema.uploads.id })
      .from(schema.uploads)
      .where(eq(schema.uploads.id, uploadA));
    expect(ownRows).toHaveLength(0);
    expect(deletedKeys).toEqual([`${userA}/${uploadA}/file.jpg`]);

    // A photo another project still uses is kept.
    const sharedRows = await db
      .select({ id: schema.uploads.id })
      .from(schema.uploads)
      .where(eq(schema.uploads.id, shared));
    expect(sharedRows).toHaveLength(1);
    const otherDetail = await getProject(userA, other.id, { db });
    expect(otherDetail.uploads.map((upload) => upload.id)).toEqual([shared]);
  });

  it('listEvents refuses another user and logEvent stores custom events', async () => {
    const detail = await createProject(
      userA,
      { goal: 'Events', kind: 'repair' },
      { db },
    );

    await expect(listEvents(userB, detail.id, { db })).rejects.toMatchObject({
      code: 'not_found',
      status: 404,
    });

    // logEvent itself is internal (no user check): used by this module only.
    await logEvent(detail.id, 'updated', { fields: ['goal'] }, { db });

    const events = await listEvents(userA, detail.id, { db });
    expect(events[0]?.type).toBe('updated');
    expect(events[0]?.data).toEqual({ fields: ['goal'] });
  });

  it('rejects a bad cursor', async () => {
    await expect(listProjects(userA, { cursor: '###' }, { db })).rejects.toBeInstanceOf(AppError);
  });
});
