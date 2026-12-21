import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import { resetStorageForTests, setStorageForTests } from '@/server/storage';
import {
  addBookmark,
  exportCommunityUserData,
  getPostDetail,
  listFeed,
  listHomePosts,
  listProfilePosts,
  listSavedPosts,
  reportContent,
} from '@/modules/community/service';
import { findVerifiedCommunitySolutions } from '@/modules/community/similar-provider';
import {
  afterReport,
  decideModerationCase,
  listModerationCases,
  listUserNotices,
  verifyPost,
} from '@/modules/moderation/service';
import { searchCommunityPostRows } from '@/modules/community/search-provider';
import {
  makeTempStorage,
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../community/helpers';

async function setup(): Promise<{
  db: Db;
  cleanup: () => Promise<void>;
}> {
  const db = await createTestDb();
  const temp = await makeTempStorage();
  setStorageForTests(temp.storage);
  return { db, cleanup: temp.cleanup };
}

afterEach(() => {
  resetStorageForTests();
});

async function reportAs(
  db: Db,
  userId: string,
  targetType: 'post' | 'comment' | 'profile',
  targetId: string,
  reason = 'wrong',
): Promise<void> {
  await reportContent(
    userId,
    {
      targetType,
      targetId,
      reason,
      details: 'The photo shows the car number plate',
    },
    { db },
  );
  await afterReport(targetType, targetId, userId, { db });
}

describe('report holds and anonymity', () => {
  it('holds a post after three different reporters, hides it from every list, and stays anonymous', async () => {
    const { db, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-rep@example.com', name: 'Rana Account Secret' });
      await seedProfile(db, rana.id, { handle: 'rana-rep', displayName: 'Rana Fixes' });
      const omar = await seedUser(db, {
        email: 'omar-reporter@example.com',
        name: 'Omar Account Secret Name',
      });
      await seedProfile(db, omar.id, {
        handle: 'omar-reporter',
        displayName: 'Omar Secret Reporter',
      });
      const sami = await seedUser(db, { email: 'sami-rep@example.com', name: 'Sami Rep' });
      await seedProfile(db, sami.id, { handle: 'sami-rep' });
      const layla = await seedUser(db, { email: 'layla-rep@example.com', name: 'Layla Rep' });
      await seedProfile(db, layla.id, { handle: 'layla-rep' });
      const huda = await seedUser(db, {
        email: 'huda-rep@example.com',
        name: 'Huda Reviewer',
        role: 'reviewer',
      });
      await seedProfile(db, huda.id, { handle: 'huda-rep' });

      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Wrap thread tape clockwise on the fitting',
        body: 'Wrap thread tape clockwise, the way the fitting tightens, three or four turns is enough.',
        kind: 'project',
        share: {
          title: 'Wrap thread tape clockwise on the fitting',
          outcome: 'solved',
          description:
            'Wrap thread tape clockwise on the fitting, the way the fitting tightens, three or four turns is enough.',
          problems: [{ problem: 'Leak at fitting', cause: 'No tape', solution: 'Added tape' }],
          tools: [{ name: 'Thread tape', spec: 'PTFE', quantity: '1' }],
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
      await addBookmark(omar.id, 'post', postId, { db });
      expect(await listSavedPosts(omar.id, { db })).toHaveLength(1);

      await reportAs(db, omar.id, 'post', postId, 'wrong');
      await reportAs(db, sami.id, 'post', postId, 'wrong');
      expect((await db.select().from(schema.posts).where(eq(schema.posts.id, postId)))[0]?.heldAt).toBeNull();
      await reportAs(db, layla.id, 'post', postId, 'wrong');

      const [heldPost] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, postId));
      expect(heldPost?.heldAt).not.toBeNull();
      const [myReport] = await db
        .select()
        .from(schema.reports)
        .where(eq(schema.reports.reporterId, omar.id));
      await expect(
        reportContent(
          omar.id,
          { targetType: 'post', targetId: postId, reason: 'wrong' },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'conflict',
        details: { detail: 'already_reported' },
      });
      expect(myReport).toBeDefined();
      const [holdCase] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, postId));
      expect(holdCase?.trigger).toBe('reports');
      expect(holdCase?.status).toBe('waiting');

      await expect(getPostDetail(omar.id, postId, { db })).rejects.toMatchObject({
        code: 'not_found',
      });
      expect((await listFeed(omar.id, {}, { db })).items.map((item) => item.id)).not.toContain(postId);
      expect(await searchCommunityPostRows(omar.id, 'thread tape', 10, { db })).toEqual([]);
      expect(await listSavedPosts(omar.id, { db })).toEqual([]);
      expect((await listHomePosts(omar.id, 5, { db })).map((item) => item.id)).not.toContain(postId);
      expect(await listProfilePosts(omar.id, rana.id, { db })).toEqual([]);
      expect(
        await findVerifiedCommunitySolutions(
          omar.id,
          { text: 'thread tape clockwise fitting leak' },
          { db },
        ),
      ).toEqual([]);

      const ranaDetail = await getPostDetail(rana.id, postId, { db });
      expect(ranaDetail.moderation?.status).toBe('held');
      const exportText = JSON.stringify(await exportCommunityUserData(rana.id, db));
      const detailText = JSON.stringify(ranaDetail);
      const authorFeedText = JSON.stringify(await listFeed(rana.id, {}, { db }));
      const noticesText = JSON.stringify(await listUserNotices(rana.id, { db }));
      for (const secret of [
        omar.id,
        omar.email,
        'omar-reporter',
        'Omar Secret Reporter',
        'Omar Account Secret Name',
      ]) {
        for (const text of [exportText, detailText, authorFeedText, noticesText]) {
          expect(text).not.toContain(secret);
        }
      }

      const queue = await listModerationCases(
        { id: huda.id, role: 'reviewer', locale: 'en' },
        {},
        { db },
      );
      expect(queue.items.some((item) => item.id === holdCase?.id)).toBe(true);
      const queueText = JSON.stringify(queue);
      for (const secret of [omar.id, omar.email, 'omar-reporter', 'Omar Secret Reporter']) {
        expect(queueText).not.toContain(secret);
      }

      const dismissed = await decideModerationCase(
        huda.id,
        holdCase!.id,
        { action: 'dismiss', reason: 'The reports do not show a real problem.' },
        { db },
      );
      expect(dismissed.outcome).toBe('published');
      const [releasedPost] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, postId));
      expect(releasedPost?.heldAt).toBeNull();
      expect((await listFeed(omar.id, {}, { db })).items.map((item) => item.id)).toContain(postId);
      const reportRows = await db
        .select()
        .from(schema.reports)
        .where(eq(schema.reports.targetId, postId));
      expect(reportRows.every((row) => row.status === 'dismissed')).toBe(true);
    } finally {
      await cleanup();
    }
  });
});
