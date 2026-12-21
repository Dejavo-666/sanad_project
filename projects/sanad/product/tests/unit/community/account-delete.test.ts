import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import * as schema from '@/db/schema';
import { deleteAccount } from '@/modules/accounts/service';
import {
  acceptCommunityRules,
  createComment,
  createPost,
  createProfile,
  deletePost,
  exportCommunityUserData,
  followUser,
  setReaction,
} from '@/modules/community/service';
import { resetEnvForTests } from '@/lib/env';
import { createAuthInstance } from '@/server/auth-instance';
import { rateLimit } from '@/server/rate-limit';
import { resetStorageForTests, setStorageForTests } from '@/server/storage';
import {
  makeTempStorage,
  seedProfile,
  seedPublishedPost,
  seedShareProject,
  seedUser,
} from './helpers';

afterEach(() => {
  resetStorageForTests();
});

describe('community account deletion and export', () => {
  it('exports community data and leaves no community rows, comments or files after deletion', async () => {
    process.env.BETTER_AUTH_SECRET =
      'sanad-community-delete-test-secret-0123456789';
    process.env.APP_URL = 'http://localhost:3000';
    resetEnvForTests();
    const db = await createTestDb();
    const temp = await makeTempStorage();
    setStorageForTests(temp.storage);
    try {
      const rana = await seedUser(db, {
        email: 'delete-community@example.com',
        name: 'Delete Community User',
        city: 'Zarqa',
      });
      const auth = createAuthInstance(db);
      const ctx = await auth.$context;
      const password = 'DeleteCommunity123!';
      await db.insert(schema.account).values({
        id: crypto.randomUUID(),
        accountId: rana.id,
        providerId: 'credential',
        userId: rana.id,
        password: await ctx.password.hash(password),
      });
      await createProfile(
        rana.id,
        {
          handle: 'delete-community',
          displayName: 'Delete Me',
          bio: 'Temporary profile',
          visibility: 'everyone',
        },
        { db },
      );
      await acceptCommunityRules(rana.id, { db });
      const omar = await seedUser(db, {
        email: 'other-community@example.com',
        name: 'Omar Other',
      });
      await seedProfile(db, omar.id, { handle: 'omar-other' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Rana post with copied photo',
        body: 'Photo copy test',
      });
      const project = await seedShareProject(db, temp.storage, rana.id);
      const createdPost = await createPost(
        rana.id,
        {
          kind: 'project',
          projectId: project.projectId,
          title: 'Posted project before deletion',
          audience: 'everyone',
          choices: { description: true, afterPhotos: true },
          photoReminderChecked: true,
        },
        { db, storage: temp.storage },
      );
      expect(createdPost.media).toHaveLength(1);
      const copyId = createdPost.media[0]!.url.split('/').pop()!;
      const [copyUpload] = await db
        .select()
        .from(schema.uploads)
        .where(eq(schema.uploads.id, copyId));
      const copyKey = copyUpload!.storageKey;
      expect(await temp.storage.exists(copyKey)).toBe(true);

      const omarComment = await createComment(
        omar.id,
        postId,
        { body: 'Comment by another person under a deleted post' },
        { db },
      );
      expect(omarComment.id).toBeTruthy();
      await setReaction(omar.id, postId, true, { db });
      await followUser(omar.id, { handle: 'delete-community' }, { db });
      await db.insert(schema.bookmarks).values({
        id: crypto.randomUUID(),
        userId: rana.id,
        targetType: 'post',
        targetId: postId,
      });
      await rateLimit(`community-post:${rana.id}`, 10, 86400, { db });
      await rateLimit(`community-comment:${rana.id}`, 60, 86400, { db });
      await rateLimit(`community-edit:${rana.id}`, 20, 86400, { db });

      const exported = await exportCommunityUserData(rana.id, db);
      expect(exported.profile).toMatchObject({ handle: 'delete-community' });
      expect(exported.posts.length).toBeGreaterThanOrEqual(2);
      expect(exported.bookmarks).toHaveLength(1);
      expect(exported.follows.length).toBeGreaterThanOrEqual(1);

      await deleteAccount(rana.id, { password, confirmation: 'DELETE' }, db);

      expect(
        await db
          .select()
          .from(schema.communityProfiles)
          .where(eq(schema.communityProfiles.userId, rana.id)),
      ).toEqual([]);
      expect(
        await db.select().from(schema.posts).where(eq(schema.posts.userId, rana.id)),
      ).toEqual([]);
      expect(
        await db
          .select()
          .from(schema.comments)
          .where(eq(schema.comments.userId, rana.id)),
      ).toEqual([]);
      expect(
        await db
          .select()
          .from(schema.comments)
          .where(eq(schema.comments.postId, postId)),
      ).toEqual([]);
      expect(
        await db
          .select()
          .from(schema.reactions)
          .where(eq(schema.reactions.postId, postId)),
      ).toEqual([]);
      expect(
        await db
          .select()
          .from(schema.bookmarks)
          .where(eq(schema.bookmarks.userId, rana.id)),
      ).toEqual([]);
      expect(
        await db
          .select()
          .from(schema.follows)
          .where(eq(schema.follows.followedId, rana.id)),
      ).toEqual([]);
      expect(
        await db
          .select()
          .from(schema.blocks)
          .where(eq(schema.blocks.blockerId, rana.id)),
      ).toEqual([]);
      expect(
        await db
          .select()
          .from(schema.communityPostMedia)
          .where(eq(schema.communityPostMedia.postId, createdPost.id)),
      ).toEqual([]);
      expect(
        await db.select().from(schema.uploads).where(eq(schema.uploads.id, copyId)),
      ).toEqual([]);
      expect(await temp.storage.exists(copyKey)).toBe(false);
      const limits = await db.select().from(schema.rateLimits);
      expect(limits.map((row) => row.key)).not.toContain(
        `community-post:${rana.id}`,
      );
      expect(limits.map((row) => row.key)).not.toContain(
        `community-comment:${rana.id}`,
      );
      expect(limits.map((row) => row.key)).not.toContain(
        `community-edit:${rana.id}`,
      );

      const omarPost = await seedPublishedPost(db, {
        userId: omar.id,
        title: 'Omar post to delete',
        body: 'Delete me',
      });
      await expect(deletePost(omar.id, omarPost, { db })).resolves.toMatchObject({
        deleted: true,
      });
    } finally {
      await temp.cleanup();
    }
  });
});
