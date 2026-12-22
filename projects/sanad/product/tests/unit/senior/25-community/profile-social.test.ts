import { and, eq, or } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import * as schema from '@/db/schema';
import {
  addBookmark,
  blockUser,
  createComment,
  createProfile,
  followUser,
  getActivityCount,
  getOwnProfile,
  getPostDetail,
  getProfileByHandle,
  getProfileRelation,
  listActivity,
  listSavedPosts,
  markActivitySeen,
  removeBookmark,
  reportContent,
  setReaction,
  unblockUser,
  updateProfile,
  validateHandle,
  type ProfileVisibility,
} from '@/modules/community/service';
import {
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../../community/helpers';
import { withCommunityDb } from './helpers';

describe('senior community profiles and handles', () => {
  it('validates handle length, characters, dashes and reserved names case-insensitively', () => {
    expect(validateHandle('Rana-Fixes')).toEqual({ ok: true, handle: 'rana-fixes' });
    expect(validateHandle('  abc  ')).toEqual({ ok: true, handle: 'abc' });
    expect(validateHandle('a-1')).toEqual({ ok: true, handle: 'a-1' });
    expect(validateHandle('a'.repeat(20))).toEqual({ ok: true, handle: 'a'.repeat(20) });

    for (const invalid of [
      '',
      'ab',
      'a'.repeat(21),
      '-abc',
      'abc-',
      'an--na',
      'ranafixes_1',
      'rana.fixes',
      'رنا',
      'ＡＢＣ',
      'a b',
      'a\nb',
    ]) {
      expect(validateHandle(invalid), invalid).toEqual({ ok: false, reason: 'invalid' });
    }

    for (const reserved of [
      'admin',
      'administrator',
      'sanad',
      'support',
      'help',
      'moderator',
      'mod',
      'staff',
      'system',
      'root',
      'api',
      'community',
      'new',
      'settings',
      'saved',
      'profile',
      'u',
      'me',
      'null',
      'undefined',
      'everyone',
      'followers',
      'nobody',
    ]) {
      expect(validateHandle(reserved.toUpperCase()).ok, reserved).toBe(false);
    }
    for (const reserved of ['ADMIN', 'Moderator', 'Nobody', 'community']) {
      expect(validateHandle(reserved)).toEqual({
        ok: false,
        reason: 'reserved',
      });
    }
  });

  it('creates one profile per user with a minimal DTO and refuses taken or invalid profiles', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, {
        email: 'rana-profile@example.com',
        name: 'Rana Account Secret',
      });
      const omar = await seedUser(db, {
        email: 'omar-profile@example.com',
        name: 'Omar Account Secret',
      });

      const created = await createProfile(
        rana.id,
        {
          handle: 'Rana-Fixes',
          displayName: 'Rana Fixes',
          bio: 'I fix kitchen taps and old family cars in my spare time.',
          visibility: 'followers',
        },
        { db },
      );
      expect(created).toEqual({
        handle: 'rana-fixes',
        displayName: 'Rana Fixes',
        bio: 'I fix kitchen taps and old family cars in my spare time.',
        followersCount: 0,
        visibility: 'followers',
      });
      const serialized = JSON.stringify(created);
      expect(serialized).not.toContain(rana.email);
      expect(serialized).not.toContain(rana.name);
      expect(serialized).not.toContain(rana.id);

      await expect(
        createProfile(
          rana.id,
          { handle: 'rana-other', displayName: 'Rana Again', visibility: 'everyone' },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'conflict', status: 409, details: { detail: 'profile_exists' } });
      await expect(
        createProfile(
          omar.id,
          { handle: 'RANA-FIXES', displayName: 'Omar', visibility: 'everyone' },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'conflict', status: 409, details: { detail: 'handle_taken' } });
      await expect(
        createProfile(
          omar.id,
          { handle: 'support', displayName: 'Omar', visibility: 'everyone' },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'handle_reserved' } });
      await expect(
        createProfile(
          omar.id,
          { handle: 'Bad_Handle', displayName: 'Omar', visibility: 'everyone' },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'handle_invalid' } });
      await expect(
        createProfile(
          omar.id,
          { handle: 'omar-fixes', displayName: '   ', visibility: 'everyone' },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'display_name_invalid' } });
      await expect(
        createProfile(
          omar.id,
          {
            handle: 'omar-fixes',
            displayName: 'Omar',
            bio: 'ن'.repeat(501),
            visibility: 'everyone',
          },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'bio_too_long' } });
      await expect(
        createProfile(
          omar.id,
          {
            handle: 'omar-fixes',
            displayName: 'Omar',
            visibility: undefined as unknown as ProfileVisibility,
          },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'visibility_required' } });
    });
  });

  it('updates profile handles safely and enforces visibility and DTO privacy', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-vis@example.com', name: 'Rana Account' });
      const omar = await seedUser(db, { email: 'omar-vis@example.com', name: 'Omar Account' });
      await seedProfile(db, rana.id, {
        handle: 'rana-vis',
        displayName: 'Rana Fixes',
        visibility: 'everyone',
      });
      await expect(
        updateProfile(omar.id, { displayName: 'Omar' }, { db }),
      ).rejects.toMatchObject({ code: 'conflict', details: { detail: 'profile_required' } });
      await createProfile(
        omar.id,
        { handle: 'omar-vis', displayName: 'Omar', visibility: 'everyone' },
        { db },
      );
      await expect(
        updateProfile(omar.id, { handle: 'RANA-VIS' }, { db }),
      ).rejects.toMatchObject({ code: 'conflict', details: { detail: 'handle_taken' } });
      await expect(
        updateProfile(
          rana.id,
          { visibility: 'public' as unknown as ProfileVisibility },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'visibility_required' } });

      const publicView = await getProfileByHandle(omar.id, 'RANA-VIS', { db });
      expect(publicView?.relation).toEqual({
        isSelf: false,
        isFollowing: false,
        isBlocked: false,
        visible: true,
      });
      expect(publicView?.profile.visibility).toBeUndefined();
      expect(publicView?.profile).toMatchObject({
        handle: 'rana-vis',
        displayName: 'Rana Fixes',
        followersCount: 0,
      });
      const publicText = JSON.stringify(publicView);
      expect(publicText).not.toContain(rana.email);
      expect(publicText).not.toContain(rana.name);
      expect((await getOwnProfile(rana.id, { db }))?.visibility).toBe('everyone');

      await updateProfile(rana.id, { visibility: 'followers' }, { db });
      expect((await getProfileRelation(omar.id, rana.id, { db })).visible).toBe(false);
      expect((await getProfileRelation(rana.id, rana.id, { db })).visible).toBe(true);
      await followUser(omar.id, { handle: 'rana-vis' }, { db });
      expect((await getProfileRelation(omar.id, rana.id, { db })).visible).toBe(true);
      expect((await getProfileByHandle(omar.id, 'rana-vis', { db }))?.profile.visibility).toBeUndefined();

      await updateProfile(rana.id, { visibility: 'nobody' }, { db });
      expect((await getProfileRelation(omar.id, rana.id, { db })).visible).toBe(false);
      expect((await getProfileByHandle(omar.id, 'rana-vis', { db }))?.relation.visible).toBe(false);
    });
  });
});

describe('senior community blocks, bookmarks, reports and activity edges', () => {
  it('hides blocked comments in both directions and restores them after unblocking', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-block@example.com', name: 'Rana Block' });
      const omar = await seedUser(db, { email: 'omar-block@example.com', name: 'Omar Block' });
      await seedProfile(db, rana.id, { handle: 'rana-block', displayName: 'Rana Fixes' });
      await seedProfile(db, omar.id, { handle: 'omar-block', displayName: 'Omar Fixes' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Replaced the leaking kitchen mixer cartridge',
        body: 'The hot side drips even when closed.',
      });
      await createComment(
        rana.id,
        postId,
        { body: 'Isolate both supply valves under the sink before opening the mixer.' },
        { db },
      );
      await createComment(
        omar.id,
        postId,
        { body: 'Which cartridge size did you need, 35 or 40 mm?' },
        { db },
      );
      await followUser(omar.id, { handle: 'rana-block' }, { db });
      await followUser(rana.id, { handle: 'omar-block' }, { db });
      await setReaction(omar.id, postId, true, { db });
      await addBookmark(omar.id, 'post', postId, { db });

      const before = await getPostDetail(rana.id, postId, { db });
      expect(before.comments).toHaveLength(2);
      expect(before.commentCount).toBe(2);

      await blockUser(rana.id, { handle: 'omar-block' }, { db });
      const followsLeft = await db
        .select()
        .from(schema.follows)
        .where(
          or(
            and(eq(schema.follows.followerId, rana.id), eq(schema.follows.followedId, omar.id)),
            and(eq(schema.follows.followerId, omar.id), eq(schema.follows.followedId, rana.id)),
          ),
        );
      expect(followsLeft).toEqual([]);
      await expect(getPostDetail(omar.id, postId, { db })).rejects.toMatchObject({
        code: 'not_found',
        status: 404,
      });
      const ranaAfterBlock = await getPostDetail(rana.id, postId, { db });
      expect(ranaAfterBlock.comments).toHaveLength(1);
      expect(ranaAfterBlock.comments[0]?.author.handle).toBe('rana-block');
      expect(ranaAfterBlock.commentCount).toBe(1);
      expect((await getProfileByHandle(omar.id, 'rana-block', { db }))?.relation.visible).toBe(false);
      expect(await listSavedPosts(omar.id, { db })).toEqual([]);

      await expect(setReaction(omar.id, postId, true, { db })).rejects.toMatchObject({
        code: 'forbidden',
        details: { detail: 'blocked' },
      });
      await expect(
        createComment(omar.id, postId, { body: 'Can I still comment?' }, { db }),
      ).rejects.toMatchObject({ code: 'forbidden', details: { detail: 'blocked' } });
      await expect(
        followUser(omar.id, { handle: 'rana-block' }, { db }),
      ).rejects.toMatchObject({ code: 'forbidden', details: { detail: 'blocked' } });
      await expect(
        addBookmark(omar.id, 'post', postId, { db }),
      ).rejects.toMatchObject({ code: 'forbidden', details: { detail: 'blocked' } });
      await expect(
        reportContent(omar.id, { targetType: 'post', targetId: postId, reason: 'spam' }, { db }),
      ).rejects.toMatchObject({ code: 'forbidden', details: { detail: 'blocked' } });

      await unblockUser(rana.id, { handle: 'omar-block' }, { db });
      expect((await getProfileByHandle(omar.id, 'rana-block', { db }))?.relation.visible).toBe(true);
      const restored = await getPostDetail(omar.id, postId, { db });
      expect(restored.comments).toHaveLength(2);
      const followRows = await db
        .select()
        .from(schema.follows)
        .where(eq(schema.follows.followerId, omar.id));
      expect(followRows).toEqual([]);
    });
  });

  it('keeps bookmarking idempotent and lets only the owner remove a bookmark', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-bm@example.com', name: 'Rana Bookmark' });
      const omar = await seedUser(db, { email: 'omar-bm@example.com', name: 'Omar Bookmark' });
      await seedProfile(db, rana.id, { handle: 'rana-bm', displayName: 'Rana Fixes' });
      await seedProfile(db, omar.id, { handle: 'omar-bm', displayName: 'Omar Fixes' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Wrap thread tape clockwise on the fitting',
        body: 'Wrap thread tape clockwise, the way the fitting tightens.',
      });
      const pendingId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'A pending post must not be bookmarkable',
        status: 'pending',
      });

      await addBookmark(omar.id, 'post', postId, { db });
      await addBookmark(omar.id, 'post', postId, { db });
      const rows = await db
        .select()
        .from(schema.bookmarks)
        .where(and(eq(schema.bookmarks.userId, omar.id), eq(schema.bookmarks.targetId, postId)));
      expect(rows).toHaveLength(1);
      await removeBookmark(rana.id, 'post', postId, { db });
      expect((await listSavedPosts(omar.id, { db })).map((item) => item.id)).toEqual([postId]);
      await expect(addBookmark(omar.id, 'post', pendingId, { db })).rejects.toMatchObject({
        code: 'not_found',
      });
      await removeBookmark(omar.id, 'post', postId, { db });
      expect(await listSavedPosts(omar.id, { db })).toEqual([]);
    });
  });

  it('validates reports for posts, comments and profiles against visibility, ownership and blocks', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-rep@example.com', name: 'Rana Report' });
      const omar = await seedUser(db, { email: 'omar-rep@example.com', name: 'Omar Report' });
      const layla = await seedUser(db, { email: 'layla-rep@example.com', name: 'Layla Report' });
      await seedProfile(db, rana.id, {
        handle: 'rana-rep',
        displayName: 'Rana Fixes',
        visibility: 'everyone',
      });
      await seedProfile(db, omar.id, { handle: 'omar-rep', displayName: 'Omar Fixes' });
      await seedProfile(db, layla.id, { handle: 'layla-rep', displayName: 'Layla Fixes' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Replaced the leaking kitchen mixer cartridge',
        body: 'The hot side drips even when closed.',
      });
      const comment = await createComment(
        omar.id,
        postId,
        { body: 'Which cartridge size did you need, 35 or 40 mm?' },
        { db },
      );
      const pendingId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Pending post cannot be reported',
        status: 'pending',
      });

      const report = await reportContent(
        layla.id,
        {
          targetType: 'post',
          targetId: postId,
          reason: 'spam',
          details: 'This looks like advertising for a shop.',
        },
        { db },
      );
      expect(report).toMatchObject({
        targetType: 'post',
        targetId: postId,
        reason: 'spam',
        status: 'open',
      });
      expect(JSON.stringify(report)).not.toContain(rana.email);
      expect(JSON.stringify(report)).not.toContain(rana.name);
      await expect(
        reportContent(rana.id, { targetType: 'post', targetId: postId, reason: 'spam' }, { db }),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'own_content' } });
      await expect(
        reportContent(layla.id, { targetType: 'post', targetId: pendingId, reason: 'spam' }, { db }),
      ).rejects.toMatchObject({ code: 'not_found' });
      await expect(
        reportContent(layla.id, { targetType: 'post', targetId: postId, reason: 'rude' }, { db }),
      ).rejects.toMatchObject({
        code: 'conflict',
        details: { detail: 'already_reported' },
      });
      await expect(
        reportContent(rana.id, { targetType: 'comment', targetId: comment.id, reason: 'wrong' }, { db }),
      ).resolves.toMatchObject({ targetType: 'comment' });
      await expect(
        reportContent(
          layla.id,
          { targetType: 'post', targetId: postId, reason: 'not-a-reason' },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'reason_invalid' } });
      await expect(
        reportContent(
          layla.id,
          { targetType: 'post', targetId: postId, reason: 'spam', details: 'x'.repeat(2001) },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'details_too_long' } });

      await updateProfile(rana.id, { visibility: 'followers' }, { db });
      await expect(
        reportContent(layla.id, { targetType: 'profile', targetId: 'rana-rep', reason: 'rude' }, { db }),
      ).rejects.toMatchObject({ code: 'not_found' });
      await followUser(layla.id, { handle: 'rana-rep' }, { db });
      await expect(
        reportContent(layla.id, { targetType: 'profile', targetId: 'rana-rep', reason: 'rude' }, { db }),
      ).resolves.toMatchObject({ targetType: 'profile', reason: 'rude' });
      await blockUser(rana.id, { handle: 'layla-rep' }, { db });
      await expect(
        reportContent(layla.id, { targetType: 'profile', targetId: 'rana-rep', reason: 'rude' }, { db }),
      ).rejects.toMatchObject({ code: 'forbidden', details: { detail: 'blocked' } });

      const hiddenPostId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Followers only cartridge note',
        audience: 'followers',
      });
      const hiddenComment = await createComment(
        rana.id,
        hiddenPostId,
        { body: 'The 35 mm cartridge fits this mixer.' },
        { db },
      );
      await expect(
        reportContent(
          layla.id,
          { targetType: 'comment', targetId: hiddenComment.id, reason: 'wrong' },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'forbidden', details: { detail: 'blocked' } });
      const otherUser = await seedUser(db, { email: 'other-rep@example.com', name: 'Other Reporter' });
      await seedProfile(db, otherUser.id, { handle: 'other-rep' });
      await expect(
        reportContent(
          otherUser.id,
          { targetType: 'comment', targetId: hiddenComment.id, reason: 'wrong' },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'not_found' });
    });
  });

  it('counts unseen activity and removes blocked actors from counts and lists', async () => {
    await withCommunityDb(async ({ db }) => {
      const rana = await seedUser(db, { email: 'rana-act@example.com', name: 'Rana Activity' });
      const omar = await seedUser(db, { email: 'omar-act@example.com', name: 'Omar Activity' });
      const layla = await seedUser(db, { email: 'layla-act@example.com', name: 'Layla Activity' });
      await seedProfile(db, rana.id, { handle: 'rana-act', displayName: 'Rana Fixes' });
      await seedProfile(db, omar.id, { handle: 'omar-act', displayName: 'Omar Fixes' });
      await seedProfile(db, layla.id, { handle: 'layla-act', displayName: 'Layla Fixes' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Replaced the leaking kitchen mixer cartridge',
        body: 'The hot side drips even when closed.',
      });
      const t1 = new Date('2026-12-21T10:00:00.000Z');
      const myComment = await createComment(
        rana.id,
        postId,
        { body: 'Isolate both supply valves under the sink before opening.' },
        { db, now: t1 },
      );
      await createComment(
        omar.id,
        postId,
        { body: 'Which cartridge size did you need, 35 or 40 mm?' },
        { db, now: t1 },
      );
      await createComment(
        layla.id,
        postId,
        { body: 'I used the 35 mm ceramic cartridge and it sealed well.', parentCommentId: myComment.id },
        { db, now: t1 },
      );
      await followUser(omar.id, { handle: 'rana-act' }, { db, now: t1 });

      expect(await getActivityCount(rana.id, { db })).toBe(3);
      const types = (await listActivity(rana.id, { db })).map((item) => item.type);
      expect(types).toEqual(expect.arrayContaining(['comment', 'reply', 'follow']));

      await markActivitySeen(rana.id, { db, now: new Date('2026-12-21T10:00:05.000Z') });
      expect(await getActivityCount(rana.id, { db })).toBe(0);
      await createComment(
        omar.id,
        postId,
        { body: 'Thanks, that worked for my mixer too.' },
        { db, now: new Date('2026-12-21T10:01:00.000Z') },
      );
      expect(await getActivityCount(rana.id, { db })).toBe(1);

      await blockUser(rana.id, { handle: 'omar-act' }, { db });
      expect(await getActivityCount(rana.id, { db })).toBe(0);
      const afterBlock = await listActivity(rana.id, { db });
      expect(afterBlock.every((item) => item.actor.handle !== 'omar-act')).toBe(true);
      expect(afterBlock.map((item) => item.type)).toEqual(['reply']);
    });
  });
});
