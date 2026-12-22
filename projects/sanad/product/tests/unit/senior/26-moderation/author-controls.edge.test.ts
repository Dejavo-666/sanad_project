import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { resetStorageForTests } from '@/server/storage';
import {
  createComment,
  createPost,
  editPost,
  getPostDetail,
  uploadCommunityVideo,
} from '@/modules/community/service';
import {
  acceptCommunityRules,
  requestReview,
} from '@/modules/moderation/service';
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

describe('senior moderation author controls', () => {
  it('allows one review request only, for rejected or limited posts and rejected comments', async () => {
    const { db, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-review@example.com', name: 'Rana' });
      const omar = await seedUser(db, { email: 'omar-review@example.com', name: 'Omar' });
      await seedProfile(db, rana.id, { handle: 'rana-review' });
      await seedProfile(db, omar.id, { handle: 'omar-review' });
      const rejectedPostId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Rejected post',
        body: 'Rejected body',
        status: 'rejected',
      });
      await expect(
        requestReview(omar.id, 'post', rejectedPostId, { db }),
      ).rejects.toMatchObject({ code: 'not_found' });
      const first = await requestReview(rana.id, 'post', rejectedPostId, { db });
      expect(first.requested).toBe(true);
      await expect(
        requestReview(rana.id, 'post', rejectedPostId, { db }),
      ).rejects.toMatchObject({
        code: 'conflict',
        details: { detail: 'review_already_requested' },
      });
      const pendingPostId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Pending post',
        body: 'Pending body',
        status: 'pending',
      });
      await expect(
        requestReview(rana.id, 'post', pendingPostId, { db }),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'review_not_allowed' },
      });
      const limitedPostId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Limited post',
        body: 'Limited body',
      });
      await db
        .update(schema.posts)
        .set({ status: 'limited' })
        .where(eq(schema.posts.id, limitedPostId));
      const limitedRequest = await requestReview(rana.id, 'post', limitedPostId, { db });
      expect(limitedRequest.requested).toBe(true);

      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Post with comments',
        body: 'Body',
      });
      const now = new Date();
      const heldCommentId = crypto.randomUUID();
      await db.insert(schema.comments).values({
        id: heldCommentId,
        postId,
        userId: rana.id,
        body: 'Held comment',
        status: 'hidden',
        moderationReason: { code: 'reports' },
        createdAt: now,
        updatedAt: now,
      });
      await expect(
        requestReview(rana.id, 'comment', heldCommentId, { db }),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'review_not_allowed' },
      });
      const rejectedCommentId = crypto.randomUUID();
      await db.insert(schema.comments).values({
        id: rejectedCommentId,
        postId,
        userId: rana.id,
        body: 'Rejected comment',
        status: 'hidden',
        moderationReason: { code: 'link' },
        createdAt: now,
        updatedAt: now,
      });
      const commentRequest = await requestReview(
        rana.id,
        'comment',
        rejectedCommentId,
        { db },
      );
      expect(commentRequest.requested).toBe(true);
    } finally {
      await cleanup();
    }
  });

  it('lets only one of two concurrent review requests succeed and opens one case', async () => {
    const { db, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-race@example.com', name: 'Rana' });
      await seedProfile(db, rana.id, { handle: 'rana-race' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Rejected race post',
        body: 'Rejected body',
        status: 'rejected',
      });
      const results = await Promise.allSettled([
        requestReview(rana.id, 'post', postId, { db }),
        requestReview(rana.id, 'post', postId, { db }),
      ]);
      expect(results.filter((item) => item.status === 'fulfilled')).toHaveLength(1);
      const rejected = results.filter(
        (item): item is PromiseRejectedResult => item.status === 'rejected',
      );
      expect(rejected).toHaveLength(1);
      expect(rejected[0]!.reason).toMatchObject({
        code: 'conflict',
        details: { detail: 'review_already_requested' },
      });
      const cases = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, postId));
      expect(cases.filter((row) => row.trigger === 'review_request')).toHaveLength(1);
    } finally {
      await cleanup();
    }
  });

  it('blocks video uploads while suspended and allows editing after the suspension time passes', async () => {
    const { db, storage, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-suspend@example.com', name: 'Rana' });
      await seedProfile(db, rana.id, { handle: 'rana-suspend' });
      const now = new Date('2026-12-22T10:00:00.000Z');
      const future = new Date(now.getTime() + 60_000);
      await db
        .update(schema.communityProfiles)
        .set({ sharingSuspendedUntil: future })
        .where(eq(schema.communityProfiles.userId, rana.id));
      await expect(
        uploadCommunityVideo(
          rana.id,
          {
            data: Buffer.from('not really a video'),
            posterData: Buffer.from('poster'),
            originalName: 'clip.mp4',
          },
          { db, storage, now },
        ),
      ).rejects.toMatchObject({
        code: 'forbidden',
        details: { detail: 'sharing_suspended', until: future.toISOString() },
      });

      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Post to edit',
        body: 'Old text',
      });
      await expect(
        editPost(rana.id, postId, { body: 'Edit while suspended' }, { db, now }),
      ).rejects.toMatchObject({
        code: 'forbidden',
        details: { detail: 'sharing_suspended' },
      });
      const atExpiry = await editPost(
        rana.id,
        postId,
        { body: 'Edit at expiry' },
        { db, now: future },
      );
      expect(atExpiry.body).toBe('Edit at expiry');
    } finally {
      await cleanup();
    }
  });

  it('checks the profile before rules, requires the current rules version, and accepts once', async () => {
    const { db, storage, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-rules@example.com', name: 'Rana' });
      const omar = await seedUser(db, { email: 'omar-rules@example.com', name: 'Omar' });
      await seedProfile(db, omar.id, { handle: 'omar-rules' });
      const postInput = {
        kind: 'tip' as const,
        title: 'Kitchen tap tip',
        audience: 'everyone' as const,
        tip: 'Close the valve before removing the mixer cartridge.',
      };
      await expect(
        createPost(rana.id, postInput, { db, storage }),
      ).rejects.toMatchObject({
        code: 'conflict',
        details: { detail: 'profile_required' },
      });
      await seedProfile(db, rana.id, { handle: 'rana-rules' });
      await db
        .update(schema.communityProfiles)
        .set({ rulesAcceptedAt: null, rulesVersion: null })
        .where(eq(schema.communityProfiles.userId, rana.id));
      await expect(
        createPost(rana.id, postInput, { db, storage }),
      ).rejects.toMatchObject({
        code: 'conflict',
        details: { detail: 'rules_required' },
      });
      await db
        .update(schema.communityProfiles)
        .set({ rulesAcceptedAt: new Date(), rulesVersion: 0 })
        .where(eq(schema.communityProfiles.userId, rana.id));
      await expect(
        createPost(rana.id, postInput, { db, storage }),
      ).rejects.toMatchObject({
        code: 'conflict',
        details: { detail: 'rules_required' },
      });
      const accepted = await acceptCommunityRules(rana.id, { db });
      expect(accepted).toMatchObject({ accepted: true, version: 1 });
      const created = await createPost(rana.id, postInput, { db, storage });
      expect(created.status).toBe('pending');
      const postId = await seedPublishedPost(db, {
        userId: omar.id,
        title: 'Omar post',
        body: 'Omar body',
      });
      const comment = await createComment(
        rana.id,
        postId,
        { body: 'A helpful comment after accepting the rules.' },
        { db },
      );
      expect(comment.status).toBe('published');
      const detail = await getPostDetail(rana.id, created.id, { db });
      expect(detail.moderation?.status).toBe('checking');
    } finally {
      await cleanup();
    }
  });
});
