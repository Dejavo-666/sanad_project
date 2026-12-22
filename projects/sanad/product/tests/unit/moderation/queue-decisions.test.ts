import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import * as schema from '@/db/schema';
import {
  createComment,
  deleteComment,
  deletePost,
  editComment,
  editPost,
} from '@/modules/community/service';
import {
  decideModerationCase,
  isLessonHeld,
  listModerationCases,
  listUserNotices,
  moderatePostDirect,
  requestReview,
} from '@/modules/moderation/service';
import {
  cleanUp,
  REASON,
  setup,
  insertPost,
  insertCase,
  caseRow,
  postRow,
  waitingIds,
} from './decision-helpers';

afterEach(cleanUp);

describe('the queue holds only items someone can still decide on', () => {
  it('closes the case of the old version when the author corrects a waiting post or comment', async () => {
    const { db, rana, huda } = await setup();
    const postId = await insertPost(db, rana.id, { status: 'pending' });
    const oldPostCase = await insertCase(db, {
      targetType: 'post',
      targetId: postId,
      authorId: rana.id,
    });
    const parentId = await insertPost(db, huda.id);
    const comment = await createComment(
      rana.id,
      parentId,
      { body: 'Call me on 0791234567 and I can bring the washer.' },
      { db },
    );
    expect(comment.status).toBe('pending');
    const [oldComment] = await db
      .select()
      .from(schema.moderationCases)
      .where(eq(schema.moderationCases.targetId, comment.id));
    await db
      .update(schema.moderationCases)
      .set({ status: 'waiting' })
      .where(eq(schema.moderationCases.id, oldComment!.id));

    await editPost(
      rana.id,
      postId,
      { body: 'I closed the stop valve first, then fitted a new half inch washer.' },
      { db },
    );
    await editComment(
      rana.id,
      comment.id,
      { body: 'A half inch washer fits this tap.' },
      { db },
    );

    expect((await caseRow(db, oldPostCase)).status).toBe('done');
    expect((await caseRow(db, oldComment!.id)).status).toBe('done');
    expect(await waitingIds(db, huda)).toEqual([]);
    const open = await db
      .select()
      .from(schema.moderationCases)
      .where(eq(schema.moderationCases.status, 'checking'));
    expect(open.map((row) => [row.targetId, row.version]).sort()).toEqual(
      [
        [postId, 2],
        [comment.id, 2],
      ].sort(),
    );
  });

  it('closes the cases of a deleted post, its comments and a deleted comment with replies', async () => {
    const { db, storage, person, rana, huda } = await setup();
    const omar = await person('omar');
    const postId = await insertPost(db, rana.id);
    const otherPost = await insertPost(db, rana.id, { title: 'Descaling a kettle' });
    const comment = async (post: string, parentCommentId?: string) => {
      const row = await createComment(
        omar.id,
        post,
        { body: `Which washer size did you use? ${crypto.randomUUID()}`, parentCommentId },
        { db },
      );
      return insertCase(db, {
        targetType: 'comment',
        targetId: row.id,
        authorId: omar.id,
        trigger: 'reports',
      }).then((id) => ({ id: row.id, caseId: id }));
    };
    await insertCase(db, { targetType: 'post', targetId: postId, authorId: rana.id });
    await comment(postId);
    const parent = await comment(otherPost);
    await comment(otherPost, parent.id);
    expect(await waitingIds(db, huda)).toHaveLength(4);

    await deletePost(rana.id, postId, { db, storage });
    expect(await waitingIds(db, huda)).toHaveLength(2);
    await deleteComment(omar.id, parent.id, { db });
    expect(await waitingIds(db, huda)).toEqual([]);
  });

  it('closes a case whose content is already gone when a reviewer decides on it', async () => {
    const { db, rana, huda } = await setup();
    const caseId = await insertCase(db, {
      targetType: 'post',
      targetId: crypto.randomUUID(),
      authorId: rana.id,
    });
    await expect(
      decideModerationCase(huda.id, caseId, { action: 'reject', reason: REASON }, { db }),
    ).rejects.toMatchObject({ code: 'conflict', details: { detail: 'already_decided' } });
    expect(await waitingIds(db, huda)).toEqual([]);
  });
});

describe('a waiting item is never left without a decision', () => {
  it('keeps a waiting post in the queue after a warning, and sends one warning for a double tap', async () => {
    const { db, rana, huda, laila } = await setup();
    const postId = await insertPost(db, rana.id, {
      status: 'pending',
      publishedAt: null,
      moderationReason: { code: 'link' },
    });
    const caseId = await insertCase(db, {
      targetType: 'post',
      targetId: postId,
      authorId: rana.id,
    });
    const warn = () =>
      decideModerationCase(huda.id, caseId, { action: 'warn', reason: REASON }, { db });
    const taps = await Promise.allSettled([warn(), warn()]);
    expect(taps.filter((tap) => tap.status === 'fulfilled')).toHaveLength(1);
    const warnings = (await listUserNotices(rana.id, { db })).filter(
      (notice) => notice.kind === 'warning',
    );
    expect(warnings).toHaveLength(1);
    expect((await caseRow(db, caseId)).status).toBe('waiting');
    expect((await postRow(db, postId)).status).toBe('pending');

    const suspended = await decideModerationCase(
      laila.id,
      caseId,
      { action: 'suspend', reason: REASON, days: 7 },
      { db },
    );
    expect(suspended.case.status).toBe('waiting');
    await decideModerationCase(
      huda.id,
      caseId,
      { action: 'publish', reason: 'Checked, the link was a part number.' },
      { db },
    );
    expect((await postRow(db, postId)).status).toBe('published');
    expect(await waitingIds(db, huda)).toEqual([]);
  });

  it.each(['dismiss', 'release'] as const)(
    'neither offers nor accepts "%s" on a post that was never published',
    async (action) => {
      const { db, rana, huda } = await setup();
      const postId = await insertPost(db, rana.id, { status: 'pending' });
      const caseId = await insertCase(db, {
        targetType: 'post',
        targetId: postId,
        authorId: rana.id,
      });
      const queue = await listModerationCases(
        { id: huda.id, role: 'reviewer' },
        {},
        { db },
      );
      expect(queue.items[0]!.allowedHumanActions).not.toContain(action);
      expect(queue.items[0]!.allowedHumanActions).toContain('publish');
      await expect(
        decideModerationCase(huda.id, caseId, { action, reason: REASON }, { db }),
      ).rejects.toMatchObject({ details: { detail: 'action_not_allowed' } });
      expect((await caseRow(db, caseId)).status).toBe('waiting');
    },
  );

  it('offers no "dismiss" or "release" when a turned-down post or comment is asked about', async () => {
    const { db, rana, huda } = await setup();
    const moderationReason = { code: 'dangerous_advice' };
    const postId = await insertPost(db, rana.id, { status: 'rejected', moderationReason });
    const parentId = await insertPost(db, huda.id);
    const { id } = await createComment(rana.id, parentId, { body: 'Hold it by hand.' }, { db });
    await db
      .update(schema.comments)
      .set({ status: 'hidden', moderationReason })
      .where(eq(schema.comments.id, id));
    await requestReview(rana.id, 'post', postId, { db });
    await requestReview(rana.id, 'comment', id, { db });
    const { items } = await listModerationCases({ id: huda.id, role: 'reviewer' }, {}, { db });
    expect(items).toHaveLength(2);
    for (const item of items) {
      expect(item.allowedHumanActions).toContain('publish');
      for (const action of ['dismiss', 'release'] as const) {
        expect(item.allowedHumanActions).not.toContain(action);
        await expect(
          decideModerationCase(huda.id, item.id, { action, reason: REASON }, { db }),
        ).rejects.toMatchObject({ details: { detail: 'action_not_allowed' } });
      }
    }
    expect(await postRow(db, postId)).toMatchObject({ status: 'rejected', moderationReason });
  });

  it('keeps a held lesson hidden: only showing it again closes its case', async () => {
    const { db, huda } = await setup();
    const courseId = crypto.randomUUID();
    const lessonId = crypto.randomUUID();
    await db.insert(schema.courses).values({
      id: courseId,
      categorySlug: 'plumbing',
      level: 1,
      slug: 'held-lesson-taps',
      title: { en: 'Taps', ar: 'الحنفيات' },
      summary: { en: 'Fix a dripping tap', ar: 'إصلاح حنفية تنقّط' },
    });
    await db.insert(schema.lessons).values({
      id: lessonId,
      courseId,
      slug: 'held-lesson-actions',
      title: { en: 'Changing a tap washer', ar: 'تغيير حلقة الحنفية' },
    });
    const caseId = await insertCase(db, {
      targetType: 'lesson',
      targetId: lessonId,
      trigger: 'reports',
    });
    const queue = await listModerationCases(
      { id: huda.id, role: 'reviewer' },
      {},
      { db },
    );
    expect(queue.items[0]!.allowedHumanActions).toEqual(['dismiss', 'release']);
    for (const action of ['publish', 'limit', 'reject', 'remove', 'warn'] as const) {
      await expect(
        decideModerationCase(huda.id, caseId, { action, reason: REASON }, { db }),
      ).rejects.toMatchObject({ details: { detail: 'action_not_allowed' } });
      expect(await isLessonHeld(lessonId, { db })).toBe(true);
    }
    await decideModerationCase(
      huda.id,
      caseId,
      { action: 'release', reason: 'The steps are right after checking.' },
      { db },
    );
    expect(await isLessonHeld(lessonId, { db })).toBe(false);
  });

  it('undoes the whole decision when one of its writes fails', async () => {
    const { db, rana, huda } = await setup();
    const postId = await insertPost(db, rana.id, { status: 'pending' });
    const caseId = await insertCase(db, {
      targetType: 'post',
      targetId: postId,
      authorId: rana.id,
    });
    await db.execute('ALTER TABLE moderation_notices RENAME TO moderation_notices_away');
    await expect(
      decideModerationCase(huda.id, caseId, { action: 'publish', reason: REASON }, { db }),
    ).rejects.toThrow();
    await expect(
      moderatePostDirect(huda.id, await insertPost(db, rana.id), 'removed', { db }),
    ).rejects.toThrow();
    await db.execute('ALTER TABLE moderation_notices_away RENAME TO moderation_notices');
    expect((await caseRow(db, caseId)).status).toBe('waiting');
    expect((await postRow(db, postId)).status).toBe('pending');
    const removed = await db
      .select()
      .from(schema.posts)
      .where(eq(schema.posts.status, 'removed'));
    expect(removed).toEqual([]);
    expect(await db.select().from(schema.moderationDecisions)).toEqual([]);
  });
});
