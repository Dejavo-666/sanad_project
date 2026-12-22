import { and, eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import * as schema from '@/db/schema';
import {
  addBookmark,
  blockUser,
  createComment,
  followUser,
  getOwnProfile,
  getPostDetail,
  getProfileByHandle,
  listFeed,
  listProfilePosts,
  listSavedPosts,
  reportContent,
  setReaction,
  updateProfile,
} from '@/modules/community/service';
import { canView, visiblePostsWhere } from '@/modules/community/feed';
import { resetStorageForTests, setStorageForTests } from '@/server/storage';
import {
  makeTempStorage,
  seedProfile,
  seedPublishedPost,
  seedUser,
} from './helpers';

afterEach(() => {
  resetStorageForTests();
});

describe('community visibility, follows and blocks', () => {
  it('enforces visibility in feed, post, comments, profile, saved and search', async () => {
    const db = await createTestDb();
    const temp = await makeTempStorage();
    setStorageForTests(temp.storage);
    const rana = await seedUser(db, { email: 'r@example.com', name: 'Rana' });
    await seedProfile(db, rana.id, {
      handle: 'rana',
      displayName: 'Rana Fixes',
      visibility: 'everyone',
    });
    const omar = await seedUser(db, { email: 'o@example.com', name: 'Omar' });
    await seedProfile(db, omar.id, { handle: 'omar', displayName: 'Omar' });
    const huda = await seedUser(db, {
      email: 'h@example.com',
      name: 'Huda',
      role: 'admin',
    });
    await seedProfile(db, huda.id, { handle: 'huda', displayName: 'Huda' });

    const publicPost = await seedPublishedPost(db, {
      userId: rana.id,
      title: 'Wrap thread tape clockwise on the fitting',
      body: 'Wrap thread tape clockwise, the way the fitting tightens.',
      audience: 'everyone',
      share: {
        title: 'Wrap thread tape clockwise on the fitting',
        outcome: 'solved',
        description: 'Wrap thread tape clockwise, the way the fitting tightens.',
      },
    });
    const followersPost = await seedPublishedPost(db, {
      userId: rana.id,
      title: 'Followers only cartridge note',
      body: 'The 35 mm cartridge fits this mixer.',
      audience: 'followers',
      share: {
        title: 'Followers only cartridge note',
        outcome: 'solved',
        description: 'The 35 mm cartridge fits this mixer.',
      },
    });
    const pendingPost = await seedPublishedPost(db, {
      userId: rana.id,
      title: 'Pending post must stay hidden',
      body: 'Not published yet',
      status: 'pending',
    });
    const rejectedPost = await seedPublishedPost(db, {
      userId: rana.id,
      title: 'Rejected post must stay hidden',
      body: 'Rejected',
      status: 'rejected',
    });
    const removedPost = await seedPublishedPost(db, {
      userId: rana.id,
      title: 'Removed post must stay hidden',
      body: 'Removed',
      status: 'removed',
    });

    const anonFeed = await listFeed(omar.id, {}, { db });
    expect(anonFeed.items.map((item) => item.id)).toContain(publicPost);
    expect(anonFeed.items.map((item) => item.id)).not.toContain(followersPost);
    for (const hiddenId of [pendingPost, rejectedPost, removedPost]) {
      expect(anonFeed.items.map((item) => item.id)).not.toContain(hiddenId);
      await expect(getPostDetail(omar.id, hiddenId, { db })).rejects.toMatchObject({
        code: 'not_found',
        status: 404,
      });
    }
    await expect(getPostDetail(omar.id, followersPost, { db })).rejects.toMatchObject({
      code: 'not_found',
    });
    expect((await getPostDetail(rana.id, pendingPost, { db })).status).toBe('pending');
    expect((await getPostDetail(huda.id, pendingPost, { db })).status).toBe('pending');

    await followUser(omar.id, { handle: 'rana' }, { db });
    const followingFeed = await listFeed(omar.id, { tab: 'following' }, { db });
    expect(followingFeed.items.map((item) => item.id)).toEqual(
      expect.arrayContaining([publicPost, followersPost]),
    );
    expect((await getPostDetail(omar.id, followersPost, { db })).id).toBe(
      followersPost,
    );

    const all = await db.select().from(schema.posts);
    const visibleRows = await db
      .select()
      .from(schema.posts)
      .where(visiblePostsWhere(omar.id));
    const visibleIds = new Set(visibleRows.map((row) => row.id));
    for (const row of all) {
      expect(await canView(omar.id, row, { db, actorRole: 'user' })).toBe(
        visibleIds.has(row.id),
      );
    }

    await updateProfile(rana.id, { visibility: 'followers' }, { db });
    await db
      .delete(schema.follows)
      .where(
        and(
          eq(schema.follows.followerId, omar.id),
          eq(schema.follows.followedId, rana.id),
        ),
      );
    const noFollowProfile = await getProfileByHandle(omar.id, 'rana', { db });
    expect(noFollowProfile?.relation.visible).toBe(false);
    expect(noFollowProfile?.profile.visibility).toBeUndefined();
    const ownProfile = await getOwnProfile(rana.id, { db });
    expect(ownProfile?.visibility).toBe('followers');
    await followUser(omar.id, { handle: 'rana' }, { db });
    expect((await getProfileByHandle(omar.id, 'rana', { db }))?.relation.visible).toBe(
      true,
    );
    await addBookmark(omar.id, 'post', followersPost, { db });
    await updateProfile(rana.id, { visibility: 'nobody' }, { db });
    expect((await getProfileByHandle(omar.id, 'rana', { db }))?.relation.visible).toBe(
      false,
    );
    expect(await listProfilePosts(omar.id, rana.id, { db })).toEqual([]);
    expect(await listSavedPosts(omar.id, { db })).toEqual([]);

    await updateProfile(rana.id, { visibility: 'everyone' }, { db });
    await setReaction(omar.id, followersPost, true, { db });
    expect(await listSavedPosts(omar.id, { db })).toHaveLength(1);
    const comment = await createComment(
      omar.id,
      followersPost,
      { body: 'Which cartridge size did you need, 35 or 40 mm?' },
      { db },
    );
    expect(comment.body).toContain('35 or 40 mm');

    await blockUser(rana.id, { handle: 'omar' }, { db });
    expect(
      await db
        .select()
        .from(schema.follows)
        .where(
          and(
            eq(schema.follows.followerId, omar.id),
            eq(schema.follows.followedId, rana.id),
          ),
        ),
    ).toEqual([]);
    expect(await listSavedPosts(omar.id, { db })).toEqual([]);
    await expect(getPostDetail(omar.id, publicPost, { db })).rejects.toMatchObject({
      code: 'not_found',
    });
    await expect(
      setReaction(omar.id, publicPost, true, { db }),
    ).rejects.toMatchObject({
      code: 'forbidden',
      status: 403,
      details: { detail: 'blocked' },
    });
    await expect(
      createComment(omar.id, publicPost, { body: 'Still here?' }, { db }),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
    await expect(
      followUser(omar.id, { handle: 'rana' }, { db }),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
    await expect(
      reportContent(
        omar.id,
        {
          targetType: 'post',
          targetId: publicPost,
          reason: 'spam',
        },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'forbidden', status: 403 });
    expect(
      (await getProfileByHandle(omar.id, 'rana', { db }))?.relation.visible,
    ).toBe(false);
    const ranaView = await getPostDetail(rana.id, followersPost, { db });
    expect(ranaView.comments).toHaveLength(0);
    const adminView = await getPostDetail(huda.id, publicPost, { db });
    expect(adminView.id).toBe(publicPost);

    await expect(
      reportContent(
        rana.id,
        {
          targetType: 'post',
          targetId: publicPost,
          reason: 'spam',
        },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      details: { detail: 'own_content' },
    });
    await expect(
      reportContent(
        omar.id,
        {
          targetType: 'post',
          targetId: publicPost,
          reason: 'not-a-reason',
        },
        { db },
      ),
    ).rejects.toMatchObject({
      code: 'bad_request',
      details: { detail: 'reason_invalid' },
    });

    await temp.cleanup();
  });
});
