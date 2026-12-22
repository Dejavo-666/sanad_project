import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { resetStorageForTests } from '@/server/storage';
import {
  createComment,
  editComment,
  editPost,
} from '@/modules/community/service';
import { verifyPost } from '@/modules/moderation/service';
import {
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../../community/helpers';
import { setupModerationTest } from './helpers';

afterEach(() => {
  resetStorageForTests();
  resetEnvForTests();
});

describe('senior moderation edit edges', () => {
  it('clears held state, reason and verified mark on edit and queues the new version', async () => {
    const { db, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-edit@example.com', name: 'Rana' });
      const huda = await seedUser(db, {
        email: 'huda-edit@example.com',
        name: 'Huda',
        role: 'reviewer',
      });
      await seedProfile(db, rana.id, { handle: 'rana-edit' });
      await seedProfile(db, huda.id, { handle: 'huda-edit' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Replaced the leaking kitchen mixer cartridge',
        body: 'The hot side dripped; I replaced the cartridge.',
        kind: 'project',
        share: {
          title: 'Replaced the leaking kitchen mixer cartridge',
          outcome: 'solved',
          description: 'The hot side dripped; I replaced the cartridge.',
        },
      });
      await verifyPost(
        huda.id,
        postId,
        {
          causeFitsSymptoms: true,
          stepsSafeComplete: true,
          partsFit: true,
          valuesSourced: true,
        },
        { db },
      );
      await db
        .update(schema.posts)
        .set({ heldAt: new Date(), moderationReason: { code: 'reports' } })
        .where(eq(schema.posts.id, postId));
      const edited = await editPost(
        rana.id,
        postId,
        {
          title: 'Corrected kitchen mixer cartridge replacement',
          body: 'The hot side dripped; I replaced the cartridge and checked for leaks.',
          share: {
            description:
              'The hot side dripped; I replaced the cartridge and checked for leaks.',
          },
        },
        { db },
      );
      expect(edited.version).toBe(2);
      expect(edited.status).toBe('pending');
      expect(edited.heldAt).toBeNull();
      expect(edited.moderationReason).toBeNull();
      expect(edited.verifiedAt).toBeNull();
      expect(edited.verifiedBy).toBeNull();
      expect(edited.verifiedHash).toBeNull();
      expect(edited.trust).toBe('community');
      expect(edited.share).toMatchObject({
        description:
          'The hot side dripped; I replaced the cartridge and checked for leaks.',
      });
      const cases = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, postId));
      expect(
        cases.some(
          (row) =>
            row.version === 2 &&
            row.trigger === 'edited' &&
            row.status === 'checking',
        ),
      ).toBe(true);
      const jobs = await db
        .select()
        .from(schema.jobs)
        .where(eq(schema.jobs.dedupeKey, `moderate:post:${postId}:2`));
      expect(jobs).toHaveLength(1);
    } finally {
      await cleanup();
    }
  });

  it('edits only existing snapshot text paths, keeping keys and list items', async () => {
    const { db, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-shape@example.com', name: 'Rana' });
      await seedProfile(db, rana.id, { handle: 'rana-shape' });
      const barePostId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Bare tip',
        body: 'Old body.',
        kind: 'tip',
        share: { outcome: 'running', description: 'Old body.' },
      });
      await db
        .update(schema.posts)
        .set({ share: { outcome: 'running' } })
        .where(eq(schema.posts.id, barePostId));
      const untouched = await editPost(
        rana.id,
        barePostId,
        {
          title: 'Renamed bare tip',
          share: { description: null, notes: null, steps: [], problems: [] },
        },
        { db },
      );
      expect(Object.keys(untouched.share as Record<string, unknown>).sort()).toEqual([
        'outcome',
      ]);
      expect(untouched.title).toBe('Renamed bare tip');
      await expect(
        editPost(
          rana.id,
          barePostId,
          { share: { description: 'Adding a new key is not allowed' } },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'description_invalid' },
      });

      const projectId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Project title',
        body: 'Old description',
        kind: 'project',
        share: {
          title: 'Project title',
          outcome: 'solved',
          description: 'Old description',
          notes: 'Old note',
          steps: [{ title: 'Step one', note: 'Old step note' }],
          problems: [
            { problem: 'Hot side drip', cause: 'Old cause', solution: 'Old solution' },
          ],
          tools: [{ name: 'Hex key', spec: '2.5 mm', quantity: '1' }],
        },
      });
      const updated = await editPost(
        rana.id,
        projectId,
        {
          share: {
            description: 'New description',
            notes: null,
            steps: [{ index: 0, note: 'New step note' }],
            problems: [{ index: 0, cause: 'New cause' }],
          },
        },
        { db },
      );
      expect(updated.body).toBe('New description');
      expect(updated.share).toMatchObject({
        title: 'Project title',
        description: 'New description',
        notes: null,
        steps: [{ title: 'Step one', note: 'New step note' }],
        problems: [
          { problem: 'Hot side drip', cause: 'New cause', solution: 'Old solution' },
        ],
        tools: [{ name: 'Hex key', spec: '2.5 mm', quantity: '1' }],
      });
      await expect(
        editPost(
          rana.id,
          projectId,
          { share: { steps: [{ index: 1, note: 'Out of range' }] } },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'index_invalid' },
      });
      await expect(
        editPost(
          rana.id,
          projectId,
          { share: { problems: [{ index: 2, cause: 'Out of range' }] } },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'index_invalid' },
      });
    } finally {
      await cleanup();
    }
  });

  it('enforces video description limits and refuses to empty tip or progress text', async () => {
    const { db, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-video@example.com', name: 'Rana' });
      await seedProfile(db, rana.id, { handle: 'rana-video' });
      const videoPostId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Video clip',
        body: 'Video body placeholder',
        kind: 'video',
        share: { title: 'Video clip', outcome: 'running' },
        videoDescription: 'A valid opening description.',
      });
      await expect(
        editPost(rana.id, videoPostId, { videoDescription: 'Too short' }, { db }),
      ).rejects.toMatchObject({ code: 'bad_request' });
      await expect(
        editPost(rana.id, videoPostId, { videoDescription: null }, { db }),
      ).rejects.toMatchObject({ code: 'bad_request' });
      await expect(
        editPost(
          rana.id,
          videoPostId,
          { videoDescription: 'x'.repeat(1001) },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request' });
      const fixedVideo = await editPost(
        rana.id,
        videoPostId,
        { videoDescription: 'A corrected description of the clip.' },
        { db },
      );
      expect(fixedVideo.videoDescription).toBe(
        'A corrected description of the clip.',
      );

      const tipPostId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Tip',
        body: 'Old tip',
        kind: 'tip',
        share: { title: 'Tip', outcome: 'running', description: 'Old tip' },
      });
      await expect(
        editPost(rana.id, tipPostId, { body: '   ' }, { db }),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'tip_required' },
      });
      const progressPostId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Progress update',
        body: 'Old update',
        kind: 'progress',
        share: { title: 'Progress update', outcome: 'running', description: 'Old update' },
      });
      await expect(
        editPost(rana.id, progressPostId, { body: '' }, { db }),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'update_required' },
      });
    } finally {
      await cleanup();
    }
  });

  it('refuses edits and comments by another user and edits of removed content', async () => {
    const { db, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-owner@example.com', name: 'Rana' });
      const omar = await seedUser(db, { email: 'omar-other@example.com', name: 'Omar' });
      await seedProfile(db, rana.id, { handle: 'rana-owner' });
      await seedProfile(db, omar.id, { handle: 'omar-other' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Owned post',
        body: 'Original text',
      });
      const comment = await createComment(
        rana.id,
        postId,
        { body: 'A comment by the post owner.' },
        { db },
      );
      await expect(
        editPost(omar.id, postId, { body: 'Not my post' }, { db }),
      ).rejects.toMatchObject({ code: 'not_found' });
      await expect(
        editComment(omar.id, comment.id, { body: 'Not my comment' }, { db }),
      ).rejects.toMatchObject({ code: 'not_found' });
      await db
        .update(schema.posts)
        .set({ status: 'removed' })
        .where(eq(schema.posts.id, postId));
      await db
        .update(schema.comments)
        .set({ status: 'removed' })
        .where(eq(schema.comments.id, comment.id));
      await expect(
        editPost(rana.id, postId, { body: 'Try again' }, { db }),
      ).rejects.toMatchObject({
        code: 'conflict',
        details: { detail: 'edit_not_allowed' },
      });
      await expect(
        editComment(rana.id, comment.id, { body: 'Try again' }, { db }),
      ).rejects.toMatchObject({
        code: 'conflict',
        details: { detail: 'edit_not_allowed' },
      });
    } finally {
      await cleanup();
    }
  });
});
