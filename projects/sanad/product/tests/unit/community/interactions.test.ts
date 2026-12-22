import crypto from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb } from '@/db/client';
import * as schema from '@/db/schema';
import {
  blockUser,
  createComment,
  deleteComment,
  deletePost,
  followUser,
  getActivityCount,
  listActivity,
  markActivitySeen,
  reportContent,
  setReaction,
  unfollowUser,
} from '@/modules/community/service';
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

describe('community comments, reactions, follows, reports and activity', () => {
  it('handles comments, one-level replies, limits and deletion rights', async () => {
    const db = await createTestDb();
    const temp = await makeTempStorage();
    setStorageForTests(temp.storage);
    const rana = await seedUser(db, { email: 'r3@example.com', name: 'Rana' });
    await seedProfile(db, rana.id, { handle: 'rana3' });
    const omar = await seedUser(db, { email: 'o3@example.com', name: 'Omar' });
    await seedProfile(db, omar.id, { handle: 'omar3' });
    const postId = await seedPublishedPost(db, {
      userId: rana.id,
      title: 'Fixed dripping mixer',
      body: 'Replace the cartridge.',
    });

    const top = await createComment(
      omar.id,
      postId,
      { body: 'Which cartridge size did you need, 35 or 40 mm?' },
      { db },
    );
    expect(top.canDelete).toBe(true);
    const reply = await createComment(
      rana.id,
      postId,
      { body: 'It was the 35 mm cartridge.', parentCommentId: top.id },
      { db },
    );
    expect(reply.parentCommentId).toBe(top.id);
    await expect(
      createComment(
        omar.id,
        postId,
        { body: 'Reply to a reply', parentCommentId: reply.id },
        { db },
      ),
    ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'reply_to_reply' } });

    const tooLong = 'ط'.repeat(1001);
    await expect(
      createComment(omar.id, postId, { body: tooLong }, { db }),
    ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'comment_too_long' } });
    const maxArabic = 'ط'.repeat(1000) + '  ';
    const maxComment = await createComment(omar.id, postId, { body: maxArabic }, { db });
    expect(Array.from(maxComment.body).length).toBe(1000);

    const htmlComment = await createComment(
      omar.id,
      postId,
      { body: '<script>alert("xss")</script> <img onerror="alert(1)"> https://example.com' },
      { db },
    );
    expect(htmlComment.body).toContain('<script>');
    expect(htmlComment.body).not.toContain('<a ');

    await expect(deleteComment(rana.id, top.id, { db })).resolves.toEqual({
      deleted: true,
      id: top.id,
    });
    const second = await createComment(omar.id, postId, { body: 'Another comment' }, { db });
    await expect(deleteComment(rana.id, second.id, { db })).resolves.toMatchObject({
      deleted: true,
    });
    const third = await createComment(rana.id, postId, { body: 'Third' }, { db });
    await expect(deleteComment(omar.id, third.id, { db })).rejects.toMatchObject({
      code: 'forbidden',
    });

    const now = new Date();
    const windowMs = 86400 * 1000;
    const windowStart = new Date(Math.floor(now.getTime() / windowMs) * windowMs);
    await db
      .insert(schema.rateLimits)
      .values({
        key: `community-comment:${omar.id}`,
        windowStart,
        count: 60,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [schema.rateLimits.key, schema.rateLimits.windowStart],
        set: { count: 60 },
      });
    await expect(
      createComment(omar.id, postId, { body: 'One more comment' }, { db, now }),
    ).rejects.toMatchObject({ code: 'rate_limited', status: 429 });

    await temp.cleanup();
  });

  it('keeps likes, follows and activity safe under duplicate taps and blocks clean up follows', async () => {
    const db = await createTestDb();
    const temp = await makeTempStorage();
    setStorageForTests(temp.storage);
    const rana = await seedUser(db, { email: 'r4@example.com', name: 'Rana' });
    await seedProfile(db, rana.id, { handle: 'rana4' });
    const omar = await seedUser(db, { email: 'o4@example.com', name: 'Omar' });
    await seedProfile(db, omar.id, { handle: 'omar4' });
    const postId = await seedPublishedPost(db, {
      userId: rana.id,
      title: 'Wrap thread tape clockwise',
      body: 'Wrap thread tape clockwise.',
    });

    const likes = await Promise.all([
      setReaction(omar.id, postId, true, { db }),
      setReaction(omar.id, postId, true, { db }),
      setReaction(omar.id, postId, true, { db }),
    ]);
    expect(likes[0]?.likeCount).toBe(1);
    expect(likes[2]?.likeCount).toBe(1);
    const reactionRows = await db
      .select()
      .from(schema.reactions)
      .where(
        and(eq(schema.reactions.postId, postId), eq(schema.reactions.userId, omar.id)),
      );
    expect(reactionRows).toHaveLength(1);
    await setReaction(omar.id, postId, false, { db });
    expect(
      await db.select().from(schema.reactions).where(eq(schema.reactions.postId, postId)),
    ).toEqual([]);

    await expect(followUser(rana.id, { handle: 'rana4' }, { db })).rejects.toMatchObject({
      code: 'bad_request',
      details: { detail: 'self_follow' },
    });
    const [followA, followB] = await Promise.all([
      followUser(omar.id, { handle: 'rana4' }, { db }),
      followUser(omar.id, { handle: 'rana4' }, { db }),
    ]);
    expect(followA.following).toBe(true);
    expect(followB.following).toBe(true);
    const followRows = await db
      .select()
      .from(schema.follows)
      .where(eq(schema.follows.followerId, omar.id));
    expect(followRows).toHaveLength(1);
    await unfollowUser(omar.id, { handle: 'rana4' }, { db });
    expect(
      await db.select().from(schema.follows).where(eq(schema.follows.followerId, omar.id)),
    ).toEqual([]);

    const extraUsers = Array.from({ length: 200 }, (_, index) => ({
      id: crypto.randomUUID(),
      name: `User ${index}`,
      email: `u${index}@example.com`,
    }));
    await db.insert(schema.user).values(extraUsers);
    const now = new Date();
    await db.insert(schema.follows).values(
      extraUsers.map((user) => ({
        id: crypto.randomUUID(),
        followerId: omar.id,
        followedId: user.id,
        createdAt: now,
      })),
    );
    const target = await seedUser(db, { email: 'target@example.com', name: 'Target' });
    await seedProfile(db, target.id, { handle: 'target200' });
    await expect(
      followUser(omar.id, { handle: 'target200' }, { db }),
    ).rejects.toMatchObject({ code: 'limit_reached', status: 429 });

    const otherPost = await seedPublishedPost(db, {
      userId: omar.id,
      title: 'Omar project',
      body: 'Omar project body',
    });
    const myComment = await createComment(
      rana.id,
      otherPost,
      { body: 'Nice work, how long did it take?' },
      { db },
    );
    await createComment(
      omar.id,
      otherPost,
      { body: 'About two hours.', parentCommentId: myComment.id },
      { db },
    );
    await createComment(
      omar.id,
      postId,
      { body: 'Thanks for sharing the size.' },
      { db },
    );
    await db.delete(schema.follows).where(eq(schema.follows.followerId, omar.id));
    await followUser(omar.id, { handle: 'rana4' }, { db });
    const count = await getActivityCount(rana.id, { db });
    expect(count).toBe(3);
    const items = await listActivity(rana.id, { db });
    expect(items.map((item) => item.type)).toEqual(
      expect.arrayContaining(['comment', 'reply', 'follow']),
    );
    await markActivitySeen(rana.id, { db });
    expect(await getActivityCount(rana.id, { db })).toBe(0);

    await followUser(rana.id, { handle: 'omar4' }, { db });
    await blockUser(omar.id, { handle: 'rana4' }, { db });
    expect(
      await db
        .select()
        .from(schema.follows)
        .where(
          sql`(${schema.follows.followerId} = ${rana.id} and ${schema.follows.followedId} = ${omar.id}) or (${schema.follows.followerId} = ${omar.id} and ${schema.follows.followedId} = ${rana.id})`,
        ),
    ).toEqual([]);

    await db.insert(schema.comments).values({
      id: crypto.randomUUID(),
      postId,
      userId: omar.id,
      body: 'Will disappear',
      status: 'published',
      createdAt: now,
      updatedAt: now,
    });
    await deletePost(rana.id, postId, { db, storage: temp.storage });
    expect(
      await db.select().from(schema.comments).where(eq(schema.comments.postId, postId)),
    ).toEqual([]);

    const report = await reportContent(
      omar.id,
      {
        targetType: 'profile',
        targetId: 'target200',
        reason: 'other',
        details: 'A real report with details.',
      },
      { db },
    );
    expect(report.reason).toBe('other');
    expect(report.status).toBe('open');

    await temp.cleanup();
  });
});
