import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import * as schema from '@/db/schema';
import { deleteProject } from '@/modules/projects/service';
import {
  buildShareSnapshot,
  createPost,
  createProfile,
  deletePost,
  getPostDetail,
  getPostForModeration,
  previewShare,
  publishPost,
} from '@/modules/community/service';
import {
  resetStorageForTests,
  setStorageForTests,
} from '@/server/storage';
import {
  makeTempStorage,
  seedProfile,
  seedShareProject,
  seedUser,
} from './helpers';

afterEach(() => {
  resetStorageForTests();
});

const FORBIDDEN = [
  'SN-4471-XK',
  'JTDBR32E720123456',
  'Zarqa',
  'ENG-991',
  'spare key under the mat',
  'Tighten to 25 N·m (see torque table)',
];

function walkStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) walkStrings(item, out);
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, item] of Object.entries(value)) {
      out.push(key);
      walkStrings(item, out);
    }
  }
  return out;
}

describe('community share snapshots and privacy', () => {
  it('builds only the chosen keys and never copies quotes, ids or identification secrets', () => {
    const input = {
      project: {
        title: 'Replaced the leaking kitchen mixer cartridge',
        goal: 'The hot side drips even when closed; I want to change the cartridge myself.',
        city: 'Zarqa',
      },
      record: {
        summary: {
          title: 'Replaced the leaking kitchen mixer cartridge',
          outcome: 'solved',
          engineCode: 'ENG-991',
          serial: 'SN-4471-XK',
          notes: 'Cartridge seated fully; no leaks after ten minutes.',
          cause: 'Worn ceramic cartridge',
          solution: 'Replaced the cartridge',
          problems: ['Hot side dripped even when closed'],
          sentences: ['spare key under the mat'],
          stepsDone: [
            {
              stepKey: 's1',
              title: 'Isolate the supply',
              note: 'Closed both valves',
            },
          ],
          tools: [{ name: 'Hex key', size: '2.5 mm' }],
          parts: [
            {
              name: 'Cartridge 35 mm',
              quantity: '1',
              unit: 'piece',
              spec: '35 mm ceramic',
            },
          ],
        },
      },
      photoRoles: { a: 'before', b: 'after', c: 'during' },
      product: { manufacturer: 'Grohe', model: 'Eurosmart 32882000' },
      facts: [
        {
          value: '25',
          unit: 'N·m',
          page: 7,
          pages: 24,
          documentTitle: 'Grohe Eurosmart mixer manual',
          quote: 'Tighten to 25 N·m (see torque table)',
          documentId: 'doc-secret-id',
          trust: 'manufacturer',
        },
      ],
    };

    const minimal = buildShareSnapshot(input, {});
    expect(Object.keys(minimal).sort()).toEqual(['outcome', 'title']);
    expect(minimal.outcome).toBe('solved');
    expect(JSON.stringify(minimal)).not.toContain('Zarqa');

    const full = buildShareSnapshot(input, {
      description: true,
      beforePhotos: true,
      afterPhotos: true,
      steps: true,
      tools: true,
      problems: true,
      notes: true,
      product: true,
      facts: true,
    });
    expect(full.description).toContain('hot side drips');
    expect(full.beforePhotos).toEqual([{ position: 0 }]);
    expect(full.afterPhotos).toEqual([{ position: 0 }]);
    expect(full.steps).toEqual([
      { title: 'Isolate the supply', note: 'Closed both valves' },
    ]);
    expect(full.tools).toEqual([
      { name: 'Hex key', spec: '2.5 mm', quantity: null },
      { name: 'Cartridge 35 mm', spec: '35 mm ceramic', quantity: '1 piece' },
    ]);
    expect(full.problems).toEqual([
      {
        problem: 'Hot side dripped even when closed',
        cause: 'Worn ceramic cartridge',
        solution: 'Replaced the cartridge',
      },
    ]);
    expect(full.notes).toBe('Cartridge seated fully; no leaks after ten minutes.');
    expect(full.product).toBe('Grohe Eurosmart 32882000');
    expect(full.facts).toEqual([
      {
        value: '25 N·m',
        page: 7,
        pages: 24,
        document: 'Grohe Eurosmart mixer manual',
        trust: 'manufacturer',
      },
    ]);
    expect(Object.keys(full.facts![0]!).sort()).toEqual([
      'document',
      'page',
      'pages',
      'trust',
      'value',
    ]);
    const allText = walkStrings(full).join('\n');
    for (const secret of [
      ...FORBIDDEN,
      'doc-secret-id',
      'Tighten to 25',
      'spare key under the mat',
    ]) {
      expect(allText.toLowerCase()).not.toContain(secret.toLowerCase());
    }
  });

  it('stores pending posts with copies of photos and hides them until published', async () => {
    const db = await createTestDb();
    const temp = await makeTempStorage();
    setStorageForTests(temp.storage);
    try {
      const rana = await seedUser(db, {
        email: 'rana@example.com',
        name: 'Rana Account Name',
        city: 'Zarqa',
      });
      await seedProfile(db, rana.id, { handle: 'rana', displayName: 'Rana Fixes' });
      const omar = await seedUser(db, {
        email: 'omar@example.com',
        name: 'Omar Account Name',
      });
      await seedProfile(db, omar.id, { handle: 'omar', displayName: 'Omar' });
      const huda = await seedUser(db, {
        email: 'huda@example.com',
        name: 'Huda Admin',
        role: 'admin',
      });
      const project = await seedShareProject(db, temp.storage, rana.id);

      const beforeCount = await db.select().from(schema.posts);
      const preview = await previewShare(
        rana.id,
        { projectId: project.projectId, choices: { description: true } },
        { db },
      );
      expect(preview.description).toContain('hot side drips');
      expect((await db.select().from(schema.posts)).length).toBe(beforeCount.length);

      const pending = await createPost(
        rana.id,
        {
          kind: 'project',
          projectId: project.projectId,
          title: 'Replaced the leaking kitchen mixer cartridge',
          audience: 'everyone',
          choices: {
            description: true,
            beforePhotos: true,
            afterPhotos: true,
            steps: true,
            tools: true,
            problems: true,
            notes: true,
            product: true,
            facts: true,
          },
          photoReminderChecked: true,
        },
        { db, storage: temp.storage },
      );
      expect(pending.status).toBe('pending');
      expect(pending.isOwner).toBe(true);
      expect(pending.media.map((item) => item.role).sort()).toEqual([
        'after',
        'before',
      ]);

      const [row] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, pending.id));
      const storedText = walkStrings(row).join('\n').toLowerCase();
      for (const secret of [
        ...FORBIDDEN,
        project.documentId,
        project.beforeUploadId,
        project.afterUploadId,
        project.duringUploadId,
      ]) {
        expect(storedText).not.toContain(secret.toLowerCase());
      }
      const mediaRows = await db
        .select()
        .from(schema.communityPostMedia)
        .where(eq(schema.communityPostMedia.postId, pending.id));
      expect(mediaRows.length).toBe(2);
      const copyIds = mediaRows.map((media) => media.uploadId);
      expect(copyIds).not.toContain(project.beforeUploadId);
      expect(copyIds).not.toContain(project.afterUploadId);
      for (const copyId of copyIds) {
        const [upload] = await db
          .select()
          .from(schema.uploads)
          .where(eq(schema.uploads.id, copyId));
        expect(upload?.userId).toBe(rana.id);
        expect(await temp.storage.exists(upload!.storageKey)).toBe(true);
      }

      await expect(getPostDetail(omar.id, pending.id, { db })).rejects.toMatchObject({
        code: 'not_found',
        status: 404,
      });
      await expect(
        publishPost(
          { id: omar.id, role: 'user' },
          pending.id,
          'published',
          { db },
        ),
      ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
      const published = await publishPost(
        { id: huda.id, role: 'admin' },
        pending.id,
        'published',
        { db },
      );
      expect(published.status).toBe('published');
      expect(published.publishedAt).not.toBeNull();
      const otherView = await getPostDetail(omar.id, pending.id, { db });
      expect(otherView.projectId).toBeUndefined();
      expect(otherView.isOwner).toBe(false);
      expect(otherView.comments).toEqual([]);

      // Deleting the original project leaves the copied post and its photos.
      await deleteProject(rana.id, project.projectId, {
        db,
        storage: temp.storage,
      });
      const afterProjectDelete = await getPostDetail(rana.id, pending.id, { db });
      expect(afterProjectDelete.media.length).toBe(2);
      const [postRow] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, pending.id));
      expect(postRow?.projectId).toBeNull();

      // Deleting the post deletes its media copies and files.
      const deleted = await deletePost(rana.id, pending.id, {
        db,
        storage: temp.storage,
      });
      expect(deleted.deletedMedia).toBe(2);
      expect(
        await db
          .select()
          .from(schema.communityPostMedia)
          .where(eq(schema.communityPostMedia.postId, pending.id)),
      ).toEqual([]);
      for (const copyId of copyIds) {
        expect(
          await db.select().from(schema.uploads).where(eq(schema.uploads.id, copyId)),
        ).toEqual([]);
      }
    } finally {
      await temp.cleanup();
    }
  });

  it('requires a profile, audience and photo reminder when needed', async () => {
    const db = await createTestDb();
    const temp = await makeTempStorage();
    setStorageForTests(temp.storage);
    try {
      const rana = await seedUser(db, {
        email: 'rana2@example.com',
        name: 'Rana Two',
      });
      const project = await seedShareProject(db, temp.storage, rana.id);
      await expect(
        createPost(
          rana.id,
          {
            kind: 'project',
            projectId: project.projectId,
            title: 'Mixer fix',
            audience: 'everyone',
          },
          { db, storage: temp.storage },
        ),
      ).rejects.toMatchObject({
        code: 'conflict',
        status: 409,
        details: { detail: 'profile_required' },
      });

      await expect(
        createProfile(
          rana.id,
          {
            handle: 'admin',
            displayName: 'Rana',
            visibility: 'everyone',
          },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'handle_reserved' },
      });
      await createProfile(
        rana.id,
        {
          handle: 'Rana-Fixes',
          displayName: 'Rana Fixes',
          bio: 'I fix kitchen taps and old cars.',
          visibility: 'everyone',
        },
        { db },
      );
      const profileRow = await db
        .select()
        .from(schema.communityProfiles)
        .where(eq(schema.communityProfiles.userId, rana.id))
        .limit(1);
      expect(profileRow[0]?.rulesAcceptedAt).toBeNull();
      await db
        .update(schema.communityProfiles)
        .set({ rulesAcceptedAt: new Date(), rulesVersion: 1 })
        .where(eq(schema.communityProfiles.userId, rana.id));
      const other = await seedUser(db, { email: 'other@example.com', name: 'Other' });
      await expect(
        createProfile(
          other.id,
          {
            handle: 'rana-fixes',
            displayName: 'Other',
            visibility: 'nobody',
          },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'conflict',
        status: 409,
        details: { detail: 'handle_taken' },
      });

      await expect(
        createPost(
          rana.id,
          {
            kind: 'project',
            projectId: project.projectId,
            title: 'Mixer fix',
            audience: 'everyone',
            choices: { afterPhotos: true },
            photoReminderChecked: false,
          },
          { db, storage: temp.storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'photo_reminder_needed' },
      });

      await expect(
        createPost(
          rana.id,
          {
            kind: 'project',
            projectId: project.projectId,
            title: 'Mixer fix',
            audience: '',
          } as never,
          { db, storage: temp.storage },
        ),
      ).rejects.toMatchObject({ code: 'bad_request' });

      const moderation = await getPostForModeration('missing-post-id', { db });
      expect(moderation).toBeNull();
    } finally {
      await temp.cleanup();
    }
  });
});
