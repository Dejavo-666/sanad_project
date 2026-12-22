import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import * as schema from '@/db/schema';
import {
  buildShareSnapshot,
  createPost,
  createProfile,
  deletePost,
  getPostDetail,
  previewShare,
  type ShareSourceInput,
} from '@/modules/community/service';
import { deleteUpload } from '@/modules/uploads/service';
import {
  seedProfile,
  seedShareProject,
  seedUser,
} from '../../community/helpers';
import { withCommunityDb } from './helpers';

const FORBIDDEN = [
  'SN-4471-XK',
  'JTDBR32E720123456',
  'Zarqa',
  'ENG-991',
  'spare key under the mat',
  'Tighten to 25 N·m (see torque table)',
  'doc-secret-id',
  'original-before-id',
  'original-after-id',
  'https://manuals.example.test/secret',
  'conversation only text',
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

function secretInput(): ShareSourceInput {
  return {
    project: {
      title: 'Replaced the leaking kitchen mixer cartridge',
      goal: 'The hot side drips even when closed; I want to change the cartridge myself.',
      outcome: 'solved',
      city: 'Zarqa',
      serialNumber: 'SN-4471-XK',
      vin: 'JTDBR32E720123456',
      engineCode: 'ENG-991',
      manualUrl: 'https://manuals.example.test/secret',
      conversation: 'conversation only text',
    },
    record: {
      summary: {
        title: 'Replaced the leaking kitchen mixer cartridge',
        outcome: 'solved',
        engineCode: 'ENG-991',
        serial: 'SN-4471-XK',
        vin: 'JTDBR32E720123456',
        city: 'Zarqa',
        notes: 'Cartridge seated fully; no leaks after ten minutes.',
        cause: 'Worn ceramic cartridge',
        solution: 'Replaced the cartridge and cleaned the seat',
        problems: ['Hot side dripped even when closed'],
        sentences: ['spare key under the mat'],
        conversation: 'conversation only text',
        stepsDone: [
          {
            stepKey: 'secret-step-key',
            title: 'Isolate the hot and cold supply',
            note: 'Closed both valves under the sink',
            completedAt: '2026-12-21T10:00:00.000Z',
          },
        ],
        tools: [{ key: 'hex', name: 'Hex key', size: '2.5 mm' }],
        parts: [
          {
            key: 'cartridge',
            name: 'Cartridge 35 mm',
            quantity: '1',
            unit: 'piece',
            spec: '35 mm ceramic',
          },
        ],
      },
    },
    photoRoles: {
      'original-before-id': 'before',
      'original-after-id': 'after',
      during: 'during',
    },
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
        name: 'Cartridge torque',
      },
    ],
  };
}

describe('senior community share snapshot privacy and copies', () => {
  it('builds only the allow-listed snapshot keys and never copies tell-tale secrets', () => {
    const minimal = buildShareSnapshot(secretInput(), {});
    expect(Object.keys(minimal).sort()).toEqual(['outcome', 'title']);
    expect(minimal).toEqual({
      title: 'Replaced the leaking kitchen mixer cartridge',
      outcome: 'solved',
    });
    const minimalText = walkStrings(minimal).join('\n').toLowerCase();
    for (const secret of FORBIDDEN) {
      expect(minimalText).not.toContain(secret.toLowerCase());
    }

    const full = buildShareSnapshot(secretInput(), {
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
    expect(full.description).toBe(
      'The hot side drips even when closed; I want to change the cartridge myself.',
    );
    expect(full.beforePhotos).toEqual([{ position: 0 }]);
    expect(full.afterPhotos).toEqual([{ position: 0 }]);
    expect(full.steps).toEqual([
      { title: 'Isolate the hot and cold supply', note: 'Closed both valves under the sink' },
    ]);
    expect(full.tools).toEqual([
      { name: 'Hex key', spec: '2.5 mm', quantity: null },
      { name: 'Cartridge 35 mm', spec: '35 mm ceramic', quantity: '1 piece' },
    ]);
    expect(full.problems).toEqual([
      {
        problem: 'Hot side dripped even when closed',
        cause: 'Worn ceramic cartridge',
        solution: 'Replaced the cartridge and cleaned the seat',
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
    for (const fact of full.facts ?? []) {
      expect(Object.keys(fact).sort()).toEqual([
        'document',
        'page',
        'pages',
        'trust',
        'value',
      ]);
    }
    const fullText = walkStrings(full).join('\n').toLowerCase();
    for (const secret of [
      ...FORBIDDEN,
      'Tighten to 25',
      'secret-step-key',
      'Cartridge torque',
    ]) {
      expect(fullText).not.toContain(secret.toLowerCase());
    }
  });

  it('keeps null fact pages, running outcomes and safe trust fallbacks', () => {
    const snapshot = buildShareSnapshot(
      {
        project: { title: 'Running bathroom shelf', goal: 'Still fitting the brackets' },
        photoRoles: { a: 'before', b: 'before', c: 'after', d: 'during' },
        facts: [
          {
            value: '12',
            unit: 'mm',
            page: null,
            pages: null,
            documentTitle: 'Shelf instructions',
            trust: 'made_up_level',
          },
          { value: 7, unit: null, page: 3, pages: 9, documentTitle: 'Guide', trust: 'calculated' },
        ],
      },
      {
        description: true,
        beforePhotos: true,
        afterPhotos: true,
        facts: true,
      },
    );
    expect(snapshot.outcome).toBe('running');
    expect(snapshot.beforePhotos).toHaveLength(2);
    expect(snapshot.afterPhotos).toHaveLength(1);
    expect(snapshot.facts).toEqual([
      {
        value: '12 mm',
        page: null,
        pages: null,
        document: 'Shelf instructions',
        trust: 'user_document',
      },
      {
        value: '7',
        page: 3,
        pages: 9,
        document: 'Guide',
        trust: 'calculated',
      },
    ]);
  });

  it('previews from the same snapshot createPost stores without writing any post', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, { email: 'rana-snap@example.com', name: 'Rana Snapshot' });
      await seedProfile(db, rana.id, { handle: 'rana-snap', displayName: 'Rana Fixes' });
      const project = await seedShareProject(db, storage, rana.id);
      const choices = {
        description: true,
        afterPhotos: true,
        steps: true,
        tools: true,
        problems: true,
        notes: true,
        product: true,
        facts: true,
      };
      const preview = await previewShare(rana.id, { projectId: project.projectId, choices }, { db });
      expect(await db.select().from(schema.posts)).toEqual([]);

      const created = await createPost(
        rana.id,
        {
          kind: 'project',
          projectId: project.projectId,
          title: 'Replaced the leaking kitchen mixer cartridge',
          audience: 'everyone',
          choices,
          photoReminderChecked: true,
        },
        { db, storage },
      );
      const [row] = await db.select().from(schema.posts).where(eq(schema.posts.id, created.id));
      expect(row?.status).toBe('pending');
      expect(row?.share).toEqual(preview);

      const storedText = walkStrings(row).join('\n').toLowerCase();
      for (const secret of FORBIDDEN) {
        expect(storedText).not.toContain(secret.toLowerCase());
      }
      expect(storedText).not.toContain(project.beforeUploadId.toLowerCase());
      expect(storedText).not.toContain(project.afterUploadId.toLowerCase());
      expect(storedText).not.toContain(project.duringUploadId.toLowerCase());
      expect(created.media.map((item) => item.role)).toEqual(['after']);
    });
  });

  it('requires a profile, owned project and photo check before accepting a project post', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, { email: 'rana-checks@example.com', name: 'Rana Checks' });
      const omar = await seedUser(db, { email: 'omar-checks@example.com', name: 'Omar Checks' });
      await seedProfile(db, omar.id, { handle: 'omar-checks', displayName: 'Omar' });
      const project = await seedShareProject(db, storage, rana.id);

      await expect(
        previewShare(omar.id, { projectId: project.projectId }, { db }),
      ).rejects.toMatchObject({ code: 'not_found', status: 404 });
      await expect(
        createPost(
          rana.id,
          {
            kind: 'project',
            projectId: project.projectId,
            title: 'Replaced the leaking kitchen mixer cartridge',
            audience: 'everyone',
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'conflict',
        status: 409,
        details: { detail: 'profile_required' },
      });

      await createProfile(
        rana.id,
        { handle: 'rana-checks', displayName: 'Rana Fixes', visibility: 'everyone' },
        { db },
      );
      await db
        .update(schema.communityProfiles)
        .set({ rulesAcceptedAt: new Date(), rulesVersion: 1 })
        .where(eq(schema.communityProfiles.userId, rana.id));
      await expect(
        createPost(
          rana.id,
          {
            kind: 'project',
            projectId: project.projectId,
            title: 'Replaced the leaking kitchen mixer cartridge',
            audience: 'everyone',
            choices: { afterPhotos: true },
            photoReminderChecked: false,
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        status: 400,
        details: { detail: 'photo_reminder_needed' },
      });
      await expect(
        createPost(
          omar.id,
          {
            kind: 'project',
            projectId: project.projectId,
            title: 'Replaced the leaking kitchen mixer cartridge',
            audience: 'everyone',
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({ code: 'not_found', status: 404 });
    });
  });

  it('rejects a project post that names an unknown category as a bad request', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, { email: 'rana-category@example.com', name: 'Rana Category' });
      await seedProfile(db, rana.id, { handle: 'rana-category', displayName: 'Rana Fixes' });
      const project = await seedShareProject(db, storage, rana.id);
      await expect(
        createPost(
          rana.id,
          {
            kind: 'project',
            projectId: project.projectId,
            title: 'Replaced the leaking kitchen mixer cartridge',
            audience: 'everyone',
            categorySlug: 'not-a-real-category',
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', status: 400 });
    });
  });

  it('keeps photo copies against upload deletion and removes them from storage with the post', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, { email: 'rana-copy@example.com', name: 'Rana Copy' });
      await seedProfile(db, rana.id, { handle: 'rana-copy', displayName: 'Rana Fixes' });
      const project = await seedShareProject(db, storage, rana.id);
      const created = await createPost(
        rana.id,
        {
          kind: 'project',
          projectId: project.projectId,
          title: 'Replaced the leaking kitchen mixer cartridge',
          audience: 'everyone',
          choices: { afterPhotos: true },
          photoReminderChecked: true,
        },
        { db, storage },
      );
      const copyId = created.media[0]!.url.split('/').pop()!;
      expect(copyId).not.toBe(project.afterUploadId);
      const [copyRow] = await db
        .select()
        .from(schema.uploads)
        .where(eq(schema.uploads.id, copyId));
      expect(copyRow).toBeDefined();
      expect(await storage.exists(copyRow!.storageKey)).toBe(true);
      if (copyRow!.thumbKey) {
        expect(await storage.exists(copyRow!.thumbKey)).toBe(true);
      }

      await expect(
        deleteUpload(rana.id, copyId, { db, storage }),
      ).rejects.toMatchObject({
        code: 'conflict',
        status: 409,
        details: { usedBy: ['community'] },
      });

      const deleted = await deletePost(rana.id, created.id, { db, storage });
      expect(deleted.deletedMedia).toBe(1);
      expect(
        await db.select().from(schema.uploads).where(eq(schema.uploads.id, copyId)),
      ).toEqual([]);
      expect(await storage.exists(copyRow!.storageKey)).toBe(false);
      if (copyRow!.thumbKey) {
        expect(await storage.exists(copyRow!.thumbKey)).toBe(false);
      }
      const [original] = await db
        .select()
        .from(schema.uploads)
        .where(eq(schema.uploads.id, project.afterUploadId));
      expect(original).toBeDefined();
      expect(await storage.exists(original!.storageKey)).toBe(true);
      await expect(getPostDetail(rana.id, created.id, { db })).rejects.toMatchObject({
        code: 'not_found',
      });
    });
  });

  it('deletes a project post together with progress children and their media copies', async () => {
    await withCommunityDb(async ({ db, storage }) => {
      const rana = await seedUser(db, { email: 'rana-progress@example.com', name: 'Rana Progress' });
      await seedProfile(db, rana.id, { handle: 'rana-progress', displayName: 'Rana Fixes' });
      const publishedAt = new Date();
      const rootId = 'root-progress-post';
      await db.insert(schema.posts).values({
        id: rootId,
        userId: rana.id,
        kind: 'project',
        title: 'Replaced the leaking kitchen mixer cartridge',
        body: 'The hot side drips even when closed.',
        categorySlug: 'plumbing',
        locale: 'en',
        audience: 'everyone',
        media: [],
        share: { title: 'Replaced the leaking kitchen mixer cartridge', outcome: 'running' },
        status: 'published',
        trust: 'community',
        publishedAt,
        createdAt: publishedAt,
        updatedAt: publishedAt,
      });
      const child = await createPost(
        rana.id,
        {
          kind: 'progress',
          parentPostId: rootId,
          title: 'Fitted the new cartridge',
          audience: 'everyone',
          update: 'The drip stopped after fitting the 35 mm cartridge.',
        },
        { db, storage },
      );
      expect(child.status).toBe('pending');
      const [childRow] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, child.id));
      expect(childRow?.parentPostId).toBe(rootId);

      await deletePost(rana.id, rootId, { db, storage });
      expect(
        await db.select().from(schema.posts).where(eq(schema.posts.id, rootId)),
      ).toEqual([]);
      expect(
        await db.select().from(schema.posts).where(eq(schema.posts.id, child.id)),
      ).toEqual([]);
    });
  });
});
