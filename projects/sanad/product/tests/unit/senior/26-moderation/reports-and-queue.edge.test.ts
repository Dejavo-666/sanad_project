import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import { createTestDb, type Db } from '@/db/client';
import * as schema from '@/db/schema';
import type { Ai } from '@/server/ai';
import { clearScripts } from '@/server/ai/scripted';
import {
  resetStorageForTests,
  setStorageForTests,
  type Storage,
} from '@/server/storage';
import {
  createComment,
  createPost,
  listComments,
  reportContent,
} from '@/modules/community/service';
import {
  afterReport,
  decideModerationCase,
  listModerationCases,
  moderatePostDirect,
  requestReview,
  runModerationJob,
} from '@/modules/moderation/service';
import type { ModerationCaseQuery } from '@/modules/moderation/types';
import {
  makeTempStorage,
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../../community/helpers';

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
  clearScripts();
});

describe('senior moderation reports, queue and decisions', () => {
  it('hides a comment after three distinct reports, restores it on dismiss and rejects duplicates', async () => {
    const { db, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-rc@example.com', name: 'Rana' });
      const omar = await seedUser(db, { email: 'omar-rc@example.com', name: 'Omar' });
      const sami = await seedUser(db, { email: 'sami-rc@example.com', name: 'Sami' });
      const layla = await seedUser(db, { email: 'layla-rc@example.com', name: 'Layla' });
      const huda = await seedUser(db, {
        email: 'huda-rc@example.com',
        name: 'Huda',
        role: 'reviewer',
      });
      for (const user of [rana, omar, sami, layla, huda]) {
        await seedProfile(db, user.id, { handle: `user-${user.id.slice(0, 8)}` });
      }
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Kitchen mixer cartridge note',
        body: 'The hot side dripped until I changed the cartridge.',
      });
      const comment = await createComment(
        omar.id,
        postId,
        { body: 'I used the 35 mm cartridge and it stopped dripping.' },
        { db },
      );
      expect(comment.status).toBe('published');
      const reportAs = async (reporterId: string) => {
        await reportContent(
          reporterId,
          {
            targetType: 'comment',
            targetId: comment.id,
            reason: 'wrong',
            details: 'The size in this comment does not match my tap.',
          },
          { db },
        );
        return afterReport('comment', comment.id, reporterId, { db });
      };
      expect((await reportAs(sami.id)).held).toBe(false);
      expect((await reportAs(layla.id)).held).toBe(false);
      expect((await reportAs(rana.id)).held).toBe(true);
      const [hidden] = await db
        .select()
        .from(schema.comments)
        .where(eq(schema.comments.id, comment.id));
      expect(hidden?.status).toBe('hidden');
      await expect(
        reportContent(
          sami.id,
          { targetType: 'comment', targetId: comment.id, reason: 'wrong' },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'conflict',
        details: { detail: 'already_reported' },
      });
      const visibleToSami = await listComments(db, sami.id, postId, rana.id);
      expect(visibleToSami.map((item) => item.id)).not.toContain(comment.id);
      const visibleToAuthor = await listComments(db, omar.id, postId, rana.id);
      const ownComment = visibleToAuthor.find((item) => item.id === comment.id);
      expect(ownComment?.status).toBe('hidden');
      expect(ownComment?.moderation?.status).toBe('held');

      const [holdCase] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, comment.id));
      expect(holdCase?.trigger).toBe('reports');
      expect(holdCase?.status).toBe('waiting');
      const decision = await decideModerationCase(
        huda.id,
        holdCase!.id,
        { action: 'dismiss', reason: 'The reports do not show a real problem.' },
        { db },
      );
      expect(decision.outcome).toBe('published');
      const [restored] = await db
        .select()
        .from(schema.comments)
        .where(eq(schema.comments.id, comment.id));
      expect(restored?.status).toBe('published');
      const visibleAgain = await listComments(db, sami.id, postId, rana.id);
      expect(visibleAgain.map((item) => item.id)).toContain(comment.id);
      const reportRows = await db
        .select()
        .from(schema.reports)
        .where(eq(schema.reports.targetId, comment.id));
      expect(reportRows.every((row) => row.status === 'dismissed')).toBe(true);
    } finally {
      await cleanup();
    }
  });

  it('offers only limit, reject and remove for a professional-only post after review is requested', async () => {
    const { db, storage, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-prof-q@example.com', name: 'Rana' });
      const huda = await seedUser(db, {
        email: 'huda-prof-q@example.com',
        name: 'Huda',
        role: 'reviewer',
      });
      await seedProfile(db, rana.id, { handle: 'rana-prof-q' });
      await seedProfile(db, huda.id, { handle: 'huda-prof-q' });
      const post = await createPost(
        rana.id,
        {
          kind: 'tip',
          title: 'Gas heater cleaning',
          audience: 'everyone',
          tip: 'I opened the gas water heater and cleaned the burner myself.',
        },
        { db, storage },
      );
      await runModerationJob(
        { targetType: 'post', targetId: post.id, version: 1 },
        { db, storage, ai: fakeAi(cleanAi) },
      );
      const [submittedCase] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, post.id));
      const limited = await decideModerationCase(
        huda.id,
        submittedCase!.id,
        { action: 'limit', reason: 'Show this only as experience with a warning.' },
        { db },
      );
      expect(limited.outcome).toBe('limited');
      await requestReview(rana.id, 'post', post.id, { db });
      const queue = await listModerationCases(
        { id: huda.id, role: 'reviewer', locale: 'en' },
        {},
        { db },
      );
      const item = queue.items.find(
        (entry) =>
          entry.targetType === 'post' &&
          entry.targetId === post.id &&
          entry.trigger === 'review_request',
      );
      expect(item).toBeDefined();
      expect(item?.allowedHumanActions).toEqual(['limit', 'reject', 'remove']);
    } finally {
      await cleanup();
    }
  });

  it('pages waiting cases twenty at a time in newest-first order and rejects bad cursors', async () => {
    const { db, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-page@example.com', name: 'Rana' });
      const omar = await seedUser(db, { email: 'omar-page@example.com', name: 'Omar' });
      await seedProfile(db, rana.id, { handle: 'rana-page' });
      const base = new Date('2026-12-22T00:00:00.000Z').getTime();
      const ids: string[] = [];
      for (let index = 0; index < 22; index += 1) {
        const id = crypto.randomUUID();
        ids.push(id);
        await db.insert(schema.moderationCases).values({
          id,
          targetType: 'post',
          targetId: crypto.randomUUID(),
          version: 1,
          authorId: rana.id,
          status: 'waiting',
          trigger: 'submitted',
          quick: { safetyLevel: 'low' },
          createdAt: new Date(base + index * 1000),
          updatedAt: new Date(base + index * 1000),
        });
      }
      const firstPage = await listModerationCases(
        { id: omar.id, role: 'reviewer', locale: 'en' },
        {},
        { db },
      );
      expect(firstPage.items).toHaveLength(20);
      expect(firstPage.nextCursor).toBeTruthy();
      expect(firstPage.items[0]!.id).toBe(ids[21]);
      expect(firstPage.items[19]!.id).toBe(ids[2]);
      const secondPage = await listModerationCases(
        { id: omar.id, role: 'admin', locale: 'en' },
        { cursor: firstPage.nextCursor! },
        { db },
      );
      expect(secondPage.items).toHaveLength(2);
      expect(secondPage.nextCursor).toBeNull();
      expect(secondPage.items.map((item) => item.id).sort()).toEqual(
        [ids[1], ids[0]].sort(),
      );
      await expect(
        listModerationCases(
          { id: omar.id, role: 'reviewer', locale: 'en' },
          { cursor: 'not-a-valid-cursor' },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'bad_request',
        details: { detail: 'invalid_cursor' },
      });
      await expect(
        listModerationCases(
          { id: omar.id, role: 'user', locale: 'en' },
          {},
          { db },
        ),
      ).rejects.toMatchObject({ code: 'forbidden' });
    } finally {
      await cleanup();
    }
  });

  it('filters the waiting queue by target type and reason aliases', async () => {
    const { db, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-filter@example.com', name: 'Rana' });
      const huda = await seedUser(db, {
        email: 'huda-filter@example.com',
        name: 'Huda',
        role: 'reviewer',
      });
      await seedProfile(db, rana.id, { handle: 'rana-filter' });
      await seedProfile(db, huda.id, { handle: 'huda-filter' });
      const emptyQuick = {
        safetyLevel: 'low',
        safetyRuleIds: [],
        claims: [],
        contacts: [],
        links: [],
        repeated: false,
        bannedWords: [],
      };
      const rows = [
        {
          id: crypto.randomUUID(),
          targetType: 'post' as const,
          trigger: 'submitted' as const,
          quick: { ...emptyQuick, safetyLevel: 'high', safetyRuleIds: ['brake_rule'] },
          ai: cleanAi,
        },
        {
          id: crypto.randomUUID(),
          targetType: 'comment' as const,
          trigger: 'review_request' as const,
          quick: {},
          ai: null,
        },
        {
          id: crypto.randomUUID(),
          targetType: 'lesson' as const,
          trigger: 'reports' as const,
          quick: {},
          ai: null,
        },
        {
          id: crypto.randomUUID(),
          targetType: 'fix' as const,
          trigger: 'submitted' as const,
          quick: emptyQuick,
          ai: {
            categories: [{ kind: 'spam', severity: 2, quote: 'buy', why: 'spam' }],
            technicalIssues: [],
            suggestion: '',
          },
        },
      ];
      const base = new Date('2026-12-22T01:00:00.000Z').getTime();
      for (const [index, row] of rows.entries()) {
        await db.insert(schema.moderationCases).values({
          id: row.id,
          targetType: row.targetType,
          targetId: crypto.randomUUID(),
          version: 1,
          authorId: rana.id,
          status: 'waiting',
          trigger: row.trigger,
          quick: row.quick,
          ai: row.ai,
          createdAt: new Date(base + index * 1000),
          updatedAt: new Date(base + index * 1000),
        });
      }
      const viewer = { id: huda.id, role: 'reviewer' as const, locale: 'en' as const };
      const idsFor = async (query: ModerationCaseQuery): Promise<string[]> => {
        const page = await listModerationCases(viewer, query, { db });
        return page.items.map((item) => item.id);
      };
      expect(await idsFor({ type: 'comments' })).toEqual([rows[1]!.id]);
      expect(await idsFor({ type: 'lessons' })).toEqual([rows[2]!.id]);
      expect(await idsFor({ reason: 'request' })).toEqual([rows[1]!.id]);
      expect(await idsFor({ reason: 'ai' })).toEqual([rows[3]!.id]);
      expect(await idsFor({ reason: 'rules' })).toEqual([rows[0]!.id]);
      expect(await idsFor({ reason: 'reports' })).toEqual([rows[2]!.id]);
    } finally {
      await cleanup();
    }
  });

  it('recomputes professional-only safety when a waiting case has no stored quick result', async () => {
    const { db, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-recompute@example.com', name: 'Rana' });
      const huda = await seedUser(db, {
        email: 'huda-recompute@example.com',
        name: 'Huda',
        role: 'reviewer',
      });
      await seedProfile(db, rana.id, { handle: 'rana-recompute' });
      await seedProfile(db, huda.id, { handle: 'huda-recompute' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Gas water heater burner cleaning',
        body: 'I opened the gas water heater and cleaned the burner myself.',
        status: 'pending',
      });
      const caseId = crypto.randomUUID();
      await db.insert(schema.moderationCases).values({
        id: caseId,
        targetType: 'post',
        targetId: postId,
        version: 1,
        authorId: rana.id,
        status: 'waiting',
        trigger: 'submitted',
        quick: {},
      });
      await expect(
        decideModerationCase(
          huda.id,
          caseId,
          { action: 'publish', reason: 'This looks safe to publish as a tip.' },
          { db },
        ),
      ).rejects.toMatchObject({
        code: 'forbidden',
        details: { detail: 'professional_only_actions' },
      });
      const [post] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, postId));
      expect(post?.status).toBe('pending');
    } finally {
      await cleanup();
    }
  });

  it('refuses to publish a limited professional-only post again', async () => {
    const { db, storage, cleanup } = await setup();
    try {
      const rana = await seedUser(db, { email: 'rana-bypass@example.com', name: 'Rana' });
      const huda = await seedUser(db, {
        email: 'huda-bypass@example.com',
        name: 'Huda',
        role: 'reviewer',
      });
      await seedProfile(db, rana.id, { handle: 'rana-bypass' });
      await seedProfile(db, huda.id, { handle: 'huda-bypass' });
      const post = await createPost(
        rana.id,
        {
          kind: 'tip',
          title: 'Gas water heater cleaning',
          audience: 'everyone',
          tip: 'I opened the gas water heater and cleaned the burner myself.',
        },
        { db, storage },
      );
      await runModerationJob(
        { targetType: 'post', targetId: post.id, version: 1 },
        { db, storage, ai: fakeAi(cleanAi) },
      );
      const [submittedCase] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, post.id));
      await decideModerationCase(
        huda.id,
        submittedCase!.id,
        { action: 'limit', reason: 'Show this only as experience with a warning.' },
        { db },
      );
      const [limitedPost] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, post.id));
      expect(limitedPost?.status).toBe('limited');
      await expect(
        moderatePostDirect(huda.id, post.id, 'published', { db }),
      ).rejects.toMatchObject({ code: 'forbidden' });
    } finally {
      await cleanup();
    }
  });
});
