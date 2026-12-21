import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import type { Ai } from '@/server/ai';
import { resetStorageForTests, setStorageForTests, type Storage } from '@/server/storage';
import { reportLesson } from '@/modules/academy/service';
import {
  acceptCommunityRules,
  addBookmark,
  createComment,
  createPost,
  editPost,
  getPostDetail,
  listFeed,
  listHomePosts,
  listProfilePosts,
  listSavedPosts,
  reportContent,
} from '@/modules/community/service';
import {
  afterReport,
  decideModerationCase,
  getLessonHoldCase,
  listUserNotices,
  markNoticeSeen,
  moderatePostDirect,
  requestReview,
  runModerationJob,
  verifyPost,
} from '@/modules/moderation/service';
import { searchCommunityPostRows } from '@/modules/community/search-provider';
import { searchFixes } from '@/modules/fixes/service';
import {
  makeTempStorage,
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../community/helpers';

const cleanAi = {
  categories: [{ kind: 'none', severity: 0, quote: '', why: 'Nothing wrong.' }],
  technicalIssues: [],
  suggestion: '',
};

function fakeAi(result: unknown): Ai {
  return { generate: async () => result } as unknown as Ai;
}

async function setup(): Promise<{
  db: Db;
  storage: Storage;
  cleanup: () => Promise<void>;
}> {
  const db = await createTestDb();
  const temp = await makeTempStorage();
  setStorageForTests(temp.storage);
  return { db, storage: temp.storage, cleanup: temp.cleanup };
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

describe('reports, holds, privacy and reviewer decisions', () => {
  it('lets one reviewer unsafe report hold, guards self and double decisions, and handles limited visibility', async () => {
    const { db, storage, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-lim@example.com', name: 'Rana Lim' });
      await seedProfile(db, rana.id, { handle: 'rana-lim' });
      const omar = await seedUser(db, { email: 'omar-lim@example.com', name: 'Omar Lim' });
      await seedProfile(db, omar.id, { handle: 'omar-lim' });
      const huda = await seedUser(db, {
        email: 'huda-lim@example.com',
        name: 'Huda Lim',
        role: 'reviewer',
      });
      await seedProfile(db, huda.id, { handle: 'huda-lim' });
      const layla = await seedUser(db, {
        email: 'layla-lim@example.com',
        name: 'Layla Lim',
        role: 'admin',
      });
      await seedProfile(db, layla.id, { handle: 'layla-lim' });

      const unsafePost = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Unsafe post for reviewer report',
        body: 'Some text about a repair.',
      });
      await reportAs(db, huda.id, 'post', unsafePost, 'unsafe');
      const [unsafeRow] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, unsafePost));
      expect(unsafeRow?.heldAt).not.toBeNull();

      const ownPost = await seedPublishedPost(db, {
        userId: huda.id,
        title: 'Reviewer own post',
        body: 'My own post.',
      });
      await expect(
        moderatePostDirect(huda.id, ownPost, 'published', { db }),
      ).rejects.toMatchObject({ code: 'forbidden', details: { detail: 'own_content' } });

      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Post to race decisions',
        body: 'Race test body.',
      });
      await reportAs(db, omar.id, 'post', postId, 'wrong');
      await reportAs(db, layla.id, 'post', postId, 'wrong');
      await reportAs(db, huda.id, 'post', postId, 'unsafe');
      const [caseRow] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, postId));
      const results = await Promise.allSettled([
        decideModerationCase(
          huda.id,
          caseRow!.id,
          { action: 'dismiss', reason: 'No problem found by the reviewer.' },
          { db },
        ),
        decideModerationCase(
          layla.id,
          caseRow!.id,
          { action: 'reject', reason: 'This should not remain visible.' },
          { db },
        ),
      ]);
      const fulfilled = results.filter((result) => result.status === 'fulfilled');
      const rejected = results.filter((result) => result.status === 'rejected');
      expect(fulfilled).toHaveLength(1);
      expect(rejected).toHaveLength(1);
      expect(rejected[0]).toMatchObject({
        reason: { code: 'conflict', details: { detail: 'already_decided' } },
      });

      const limitedPostId = await createPost(
        rana.id,
        {
          kind: 'tip',
          title: 'Brake pad change tip',
          audience: 'everyone',
          tip: 'I changed the brake pads on my car, the old pads were worn.',
        },
        { db, storage },
      );
      await runModerationJob(
        { targetType: 'post', targetId: limitedPostId.id, version: 1 },
        { db, storage, ai: fakeAi(cleanAi) },
      );
      const [limitedCase] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, limitedPostId.id));
      expect(limitedCase?.status).toBe('waiting');
      const limitedDecision = await decideModerationCase(
        huda.id,
        limitedCase!.id,
        { action: 'limit', reason: 'Useful but needs a clear safety warning.' },
        { db },
      );
      expect(limitedDecision.outcome).toBe('limited');
      const detail = await getPostDetail(omar.id, limitedPostId.id, { db });
      expect(detail.status).toBe('limited');
      await addBookmark(omar.id, 'post', limitedPostId.id, { db });
      expect(
        (await listProfilePosts(omar.id, rana.id, { db })).map((item) => item.id),
      ).toContain(limitedPostId.id);
      expect(
        (await listSavedPosts(omar.id, { db })).map((item) => item.id),
      ).toContain(limitedPostId.id);
      expect(
        (await listFeed(omar.id, {}, { db })).items.map((item) => item.id),
      ).not.toContain(limitedPostId.id);
      expect(
        (await listHomePosts(omar.id, 10, { db })).map((item) => item.id),
      ).not.toContain(limitedPostId.id);
      expect(
        await searchCommunityPostRows(omar.id, 'brake pads', 10, { db }),
      ).toEqual([]);
      await expect(
        verifyPost(
          huda.id,
          limitedPostId.id,
          {
            causeFitsSymptoms: true,
            stepsSafeComplete: true,
            partsFit: true,
            valuesSourced: true,
          },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'verify_not_allowed' } });
    } finally {
      await cleanup();
    }
  });

  it('enforces rules acceptance, suspension, one review request, notices, reasons and edit limits', async () => {
    const { db, storage, cleanup } = await setup();
    try {
      const nora = await seedUser(db, { email: 'nora-auth@example.com', name: 'Nora Auth' });
      await seedProfile(db, nora.id, { handle: 'nora-auth' });
      await db
        .update(schema.communityProfiles)
        .set({ rulesAcceptedAt: null, rulesVersion: null })
        .where(eq(schema.communityProfiles.userId, nora.id));
      const rana = await seedUser(db, { email: 'rana-author@example.com', name: 'Rana Author' });
      await seedProfile(db, rana.id, { handle: 'rana-author' });
      const omar = await seedUser(db, { email: 'omar-author@example.com', name: 'Omar Author' });
      await seedProfile(db, omar.id, { handle: 'omar-author' });
      const sami = await seedUser(db, { email: 'sami-author@example.com', name: 'Sami Author' });
      await seedProfile(db, sami.id, { handle: 'sami-author' });
      const huda = await seedUser(db, {
        email: 'huda-author@example.com',
        name: 'Huda Author',
        role: 'reviewer',
      });
      await seedProfile(db, huda.id, { handle: 'huda-author' });
      const layla = await seedUser(db, {
        email: 'layla-author@example.com',
        name: 'Layla Author',
        role: 'admin',
      });
      await seedProfile(db, layla.id, { handle: 'layla-author' });

      await expect(
        createPost(
          nora.id,
          {
            kind: 'tip',
            title: 'Before rules',
            audience: 'everyone',
            tip: 'Wrap thread tape clockwise on the fitting.',
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'conflict',
        details: { detail: 'rules_required' },
      });
      const accepted = await acceptCommunityRules(nora.id, { db });
      expect(accepted.accepted).toBe(true);
      const noraPost = await createPost(
        nora.id,
        {
          kind: 'tip',
          title: 'After rules',
          audience: 'everyone',
          tip: 'Wrap thread tape clockwise on the fitting.',
        },
        { db, storage },
      );
      expect(noraPost.status).toBe('pending');

      const until = new Date(Date.now() + 7 * 86400_000);
      await db
        .update(schema.communityProfiles)
        .set({ sharingSuspendedUntil: until })
        .where(eq(schema.communityProfiles.userId, nora.id));
      await expect(
        createPost(
          nora.id,
          {
            kind: 'tip',
            title: 'Blocked while suspended',
            audience: 'everyone',
            tip: 'Wrap thread tape clockwise on the fitting.',
          },
          { db, storage },
        ),
      ).rejects.toMatchObject({
        code: 'forbidden',
        details: { detail: 'sharing_suspended', until: until.toISOString() },
      });
      await expect(
        createComment(nora.id, noraPost.id, { body: 'A comment while suspended' }, { db }),
      ).rejects.toMatchObject({ code: 'forbidden', details: { detail: 'sharing_suspended' } });
      await expect(
        editPost(nora.id, noraPost.id, { body: 'An edit while suspended' }, { db }),
      ).rejects.toMatchObject({ code: 'forbidden', details: { detail: 'sharing_suspended' } });
      await db
        .update(schema.communityProfiles)
        .set({ sharingSuspendedUntil: null })
        .where(eq(schema.communityProfiles.userId, nora.id));

      const rateWindow = new Date();
      const windowMs = 86400 * 1000;
      const windowStart = new Date(
        Math.floor(rateWindow.getTime() / windowMs) * windowMs,
      );
      await db.insert(schema.rateLimits).values({
        key: `community-edit:${rana.id}`,
        windowStart,
        count: 20,
        createdAt: rateWindow,
        updatedAt: rateWindow,
      });
      const ranaPost = await createPost(
        rana.id,
        {
          kind: 'tip',
          title: 'Post for edits and review',
          audience: 'everyone',
          tip: 'I repaired the door hinge with a new pin.',
        },
        { db, storage },
      );
      await expect(
        editPost(rana.id, ranaPost.id, { body: 'Edited text' }, { db, now: rateWindow }),
      ).rejects.toMatchObject({ code: 'rate_limited', details: { detail: 'edit_daily_limit' } });
      await db
        .delete(schema.rateLimits)
        .where(eq(schema.rateLimits.key, `community-edit:${rana.id}`));

      const dangerousPost = await createPost(
        rana.id,
        {
          kind: 'tip',
          title: 'Dangerous tip',
          audience: 'everyone',
          tip: 'My RCD keeps tripping, so I swapped it for a plain isolator switch.',
        },
        { db, storage },
      );
      await runModerationJob(
        { targetType: 'post', targetId: dangerousPost.id, version: 1 },
        {
          db,
          storage,
          ai: fakeAi({
            categories: [
              {
                kind: 'dangerous_advice',
                severity: 3,
                quote: 'I swapped it for a plain isolator switch',
                why: 'Removing the RCD removes shock protection.',
              },
            ],
            technicalIssues: [],
            suggestion: 'Refit the RCD.',
          }),
        },
      );
      const requested = await requestReview(
        rana.id,
        'post',
        dangerousPost.id,
        { db },
      );
      expect(requested.requested).toBe(true);
      await expect(
        requestReview(rana.id, 'post', dangerousPost.id, { db }),
      ).rejects.toMatchObject({ code: 'conflict', details: { detail: 'review_already_requested' } });
      const [requestCase] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.id, requested.caseId));
      expect(requestCase?.trigger).toBe('review_request');
      expect(requestCase?.status).toBe('waiting');

      await expect(
        decideModerationCase(
          huda.id,
          requestCase!.id,
          { action: 'warn', reason: 'nope' },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'reason_required' } });
      await decideModerationCase(
        huda.id,
        requestCase!.id,
        {
          action: 'warn',
          reason: 'Please keep safety steps in future tips.',
        },
        { db },
      );
      const notices = await listUserNotices(rana.id, { db });
      expect(notices.some((notice) => notice.kind === 'warning')).toBe(true);
      await markNoticeSeen(rana.id, notices[0]!.id, { db });
      expect((await listUserNotices(rana.id, { db })).length).toBe(notices.length - 1);

      const reportPost = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Post to suspend over',
        body: 'Body text for suspension.',
      });
      await reportAs(db, omar.id, 'post', reportPost, 'wrong');
      await reportAs(db, sami.id, 'post', reportPost, 'wrong');
      await reportAs(db, nora.id, 'post', reportPost, 'wrong');
      const [suspendCase] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, reportPost));
      await expect(
        decideModerationCase(
          huda.id,
          suspendCase!.id,
          { action: 'suspend', reason: 'Pausing sharing for repeated problems.', days: 7 },
          { db },
        ),
      ).rejects.toMatchObject({ code: 'forbidden', details: { detail: 'admin_only' } });
      const suspended = await decideModerationCase(
        layla.id,
        suspendCase!.id,
        { action: 'suspend', reason: 'Pausing sharing for repeated problems.', days: 7 },
        { db },
      );
      expect(suspended.outcome).toBe('published');
      const [suspendedProfile] = await db
        .select()
        .from(schema.communityProfiles)
        .where(eq(schema.communityProfiles.userId, rana.id));
      expect(suspendedProfile?.sharingSuspendedUntil).not.toBeNull();
      const suspensionNotices = await listUserNotices(rana.id, { db });
      expect(suspensionNotices.some((notice) => notice.kind === 'suspension')).toBe(true);
    } finally {
      await cleanup();
    }
  });
});

describe('lesson and fix report holds', () => {
  it('holds lessons and fixes, filters held fixes, and releases them with a decision', async () => {
    const { db, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-hold@example.com', name: 'Rana Hold' });
      await seedProfile(db, rana.id, { handle: 'rana-hold' });
      const omar = await seedUser(db, { email: 'omar-hold@example.com', name: 'Omar Hold' });
      await seedProfile(db, omar.id, { handle: 'omar-hold' });
      const sami = await seedUser(db, { email: 'sami-hold@example.com', name: 'Sami Hold' });
      await seedProfile(db, sami.id, { handle: 'sami-hold' });
      const layla = await seedUser(db, { email: 'layla-hold@example.com', name: 'Layla Hold' });
      await seedProfile(db, layla.id, { handle: 'layla-hold' });
      const huda = await seedUser(db, {
        email: 'huda-hold@example.com',
        name: 'Huda Hold',
        role: 'reviewer',
      });
      await seedProfile(db, huda.id, { handle: 'huda-hold' });

      const courseId = crypto.randomUUID();
      const lessonId = crypto.randomUUID();
      await db.insert(schema.courses).values({
        id: courseId,
        categorySlug: 'plumbing',
        level: 1,
        slug: 'moderation-test-course',
        title: { en: 'Moderation test', ar: 'اختبار المراجعة' },
        summary: { en: 'Test course', ar: 'دورة اختبار' },
        sort: 99,
      });
      await db.insert(schema.lessons).values({
        id: lessonId,
        courseId,
        slug: 'moderation-test-lesson',
        sort: 0,
        title: { en: 'Moderation test lesson', ar: 'درس اختبار المراجعة' },
        objectives: [],
        requires: [],
      });
      for (const reporter of [omar, sami, layla]) {
        const report = await reportLesson(
          reporter.id,
          lessonId,
          { reason: 'wrong', details: 'The steps show the wrong valve.' },
          db,
        );
        await afterReport('lesson', report.targetId, reporter.id, { db });
      }
      expect(await getLessonHoldCase(db, lessonId)).not.toBeNull();
      const [lessonCase] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, lessonId));
      await expect(
        decisionWithoutReason(db, huda.id, lessonCase!.id),
      ).rejects.toMatchObject({ code: 'bad_request', details: { detail: 'reason_required' } });
      const releaseCase = await decideModerationCase(
        huda.id,
        lessonCase!.id,
        { action: 'release', reason: 'The lesson steps are correct after checking.' },
        { db },
      );
      expect(releaseCase.outcome).toBe('published');
      expect(await getLessonHoldCase(db, lessonId)).toBeNull();

      const fixId = crypto.randomUUID();
      await db.insert(schema.fixLibrary).values({
        id: fixId,
        categorySlug: 'plumbing',
        productType: 'Kitchen mixer tap',
        faultKey: 'Hot side drips when closed',
        symptoms: ['Hot side drips'],
        topics: ['cartridge'],
        locale: 'en',
        content: {},
        riskLevel: 'low',
        trust: 'general_ai',
        sourceUserId: rana.id,
        status: 'active',
      });
      for (const reporter of [omar, sami, layla]) {
        const now = new Date();
        await db.insert(schema.reports).values({
          id: crypto.randomUUID(),
          reporterId: reporter.id,
          targetType: 'fix',
          targetId: fixId,
          reason: 'wrong',
          details: 'The fix says to force the cartridge.',
          status: 'open',
          createdAt: now,
          updatedAt: now,
        });
        await afterReport('fix', fixId, reporter.id, { db });
      }
      const [fixRow] = await db
        .select()
        .from(schema.fixLibrary)
        .where(eq(schema.fixLibrary.id, fixId));
      expect(fixRow?.status).toBe('review');
      expect(
        (await searchFixes('kitchen mixer cartridge', 5, { db })).map((fix) => fix.id),
      ).not.toContain(fixId);
      const [fixCase] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, fixId));
      await decideModerationCase(
        huda.id,
        fixCase!.id,
        { action: 'release', reason: 'The shared fix is accurate and safe to show.' },
        { db },
      );
      const [releasedFix] = await db
        .select()
        .from(schema.fixLibrary)
        .where(eq(schema.fixLibrary.id, fixId));
      expect(releasedFix?.status).toBe('active');
    } finally {
      await cleanup();
    }
  });
});

async function decisionWithoutReason(
  db: Db,
  reviewerId: string,
  caseId: string,
) {
  return decideModerationCase(
    reviewerId,
    caseId,
    { action: 'release', reason: 'no' },
    { db },
  );
}
