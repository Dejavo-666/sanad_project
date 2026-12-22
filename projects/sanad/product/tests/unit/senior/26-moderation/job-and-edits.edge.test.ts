import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, describe, expect, it } from 'vitest';
import * as schema from '@/db/schema';
import { resetEnvForTests } from '@/lib/env';
import { clearScripts } from '@/server/ai/scripted';
import { resetStorageForTests } from '@/server/storage';
import { createComment } from '@/modules/community/service';
import { runModerationJob } from '@/modules/moderation/service';
import {
  MODERATION_TEXT_END,
  MODERATION_TEXT_START,
} from '@/modules/moderation/prompts';
import {
  createTestImageUpload,
  seedProfile,
  seedPublishedPost,
  seedUser,
} from '../../community/helpers';
import {
  cleanAi,
  fakeAi,
  recordingAi,
  setupModerationTest,
} from './helpers';

afterEach(() => {
  resetStorageForTests();
  clearScripts();
  resetEnvForTests();
});

describe('senior moderation job edges', () => {
  it('sends author budget, main tier, timeout, marked user text and at most six images', async () => {
    const { db, storage, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-job-ai@example.com', name: 'Rana' });
      await seedProfile(db, rana.id, { handle: 'rana-job-ai' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Kitchen mixer cartridge replacement',
        body: 'I replaced the worn cartridge and checked for leaks.',
        kind: 'project',
        status: 'pending',
        share: {
          title: 'Kitchen mixer cartridge replacement',
          outcome: 'solved',
          description: 'I replaced the worn cartridge and checked for leaks.',
        },
      });
      for (let index = 0; index < 8; index += 1) {
        const uploadId = await createTestImageUpload(
          db,
          storage,
          rana.id,
          `photo-${index}.jpg`,
        );
        await db.insert(schema.communityPostMedia).values({
          id: crypto.randomUUID(),
          postId,
          uploadId,
          role: index < 5 ? 'before' : 'after',
          position: index,
        });
      }
      const { ai, calls } = recordingAi(cleanAi);
      const result = await runModerationJob(
        { targetType: 'post', targetId: postId, version: 1 },
        { db, storage, ai },
      );
      expect(result.outcome).toBe('published');
      expect(calls).toHaveLength(1);
      expect(calls[0]!.ctx).toMatchObject({
        userId: rana.id,
        purpose: 'moderation.check',
      });
      expect(calls[0]!.opts.tier).toBe('main');
      expect(calls[0]!.opts.timeoutMs).toBe(30_000);
      const parts = calls[0]!.opts.parts;
      expect(parts).toHaveLength(7);
      expect(parts[0]!.kind).toBe('text');
      const text = parts[0]!.text ?? '';
      const start = text.indexOf(MODERATION_TEXT_START);
      const end = text.indexOf(MODERATION_TEXT_END);
      expect(start).toBeGreaterThanOrEqual(0);
      expect(end).toBeGreaterThan(start);
      expect(text.slice(start, end)).toContain('Kitchen mixer cartridge replacement');
      expect(text.slice(start, end)).toContain('I replaced the worn cartridge');
      const images = parts.slice(1);
      expect(images).toHaveLength(6);
      for (const image of images) {
        expect(image.kind).toBe('image');
        expect(image.mime).toBe('image/jpeg');
        expect((image.data?.length ?? 0)).toBeGreaterThan(0);
      }
    } finally {
      await cleanup();
    }
  });

  it('stops quietly when the target is missing or a newer version exists', async () => {
    const { db, storage, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-skip@example.com', name: 'Rana' });
      await seedProfile(db, rana.id, { handle: 'rana-skip' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Pending post',
        body: 'Waiting for a check.',
        status: 'pending',
      });
      const { ai, calls } = recordingAi(cleanAi);
      const versionChanged = await runModerationJob(
        { targetType: 'post', targetId: postId, version: 2 },
        { db, storage, ai },
      );
      expect(versionChanged.skipped).toBe('version_changed');
      expect(versionChanged.changed).toBe(false);
      expect(calls).toHaveLength(0);
      const missing = await runModerationJob(
        { targetType: 'post', targetId: crypto.randomUUID(), version: 1 },
        { db, storage, ai },
      );
      expect(missing.skipped).toBe('missing');
      expect(calls).toHaveLength(0);
    } finally {
      await cleanup();
    }
  });

  it('stores invalid_result and waits for a person when the AI result fails the schema', async () => {
    const { db, storage, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-invalid@example.com', name: 'Rana' });
      await seedProfile(db, rana.id, { handle: 'rana-invalid' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Invalid AI answer post',
        body: 'I replaced the tap washer.',
        status: 'pending',
      });
      const result = await runModerationJob(
        { targetType: 'post', targetId: postId, version: 1 },
        {
          db,
          storage,
          ai: fakeAi({ categories: 'none', technicalIssues: [], suggestion: '' }),
        },
      );
      expect(result.outcome).toBe('waiting');
      const [post] = await db
        .select()
        .from(schema.posts)
        .where(eq(schema.posts.id, postId));
      expect(post?.status).toBe('pending');
      expect(post?.moderationReason).toMatchObject({ code: 'ai_unavailable' });
      const [caseRow] = await db
        .select()
        .from(schema.moderationCases)
        .where(eq(schema.moderationCases.targetId, postId));
      expect(caseRow?.status).toBe('waiting');
      expect(caseRow?.outcome).toBe('waiting');
      expect(caseRow?.aiError).toBe('invalid_result');
      expect(caseRow?.ai).toBeNull();
    } finally {
      await cleanup();
    }
  });

  it('publishes a clean comment at once, hides it after a later AI rejection, and queues a quick hit', async () => {
    const { db, storage, cleanup } = await setupModerationTest();
    try {
      const rana = await seedUser(db, { email: 'rana-comment@example.com', name: 'Rana' });
      const omar = await seedUser(db, { email: 'omar-comment@example.com', name: 'Omar' });
      await seedProfile(db, rana.id, { handle: 'rana-comment' });
      await seedProfile(db, omar.id, { handle: 'omar-comment' });
      const postId = await seedPublishedPost(db, {
        userId: rana.id,
        title: 'Replaced the kitchen mixer cartridge',
        body: 'The hot side stopped dripping after the cartridge change.',
      });
      const cleanComment = await createComment(
        omar.id,
        postId,
        { body: 'I used a 35 mm cartridge and it stopped dripping.' },
        { db },
      );
      expect(cleanComment.status).toBe('published');
      const rejected = await runModerationJob(
        { targetType: 'comment', targetId: cleanComment.id, version: 1 },
        {
          db,
          storage,
          ai: fakeAi({
            categories: [
              {
                kind: 'dangerous_advice',
                severity: 2,
                quote: 'used a 35 mm cartridge',
                why: 'Unsafe instruction.',
              },
            ],
            technicalIssues: [],
            suggestion: 'Ask a professional to choose the part.',
          }),
        },
      );
      expect(rejected.outcome).toBe('rejected');
      const [hiddenRow] = await db
        .select()
        .from(schema.comments)
        .where(eq(schema.comments.id, cleanComment.id));
      expect(hiddenRow?.status).toBe('hidden');
      expect(hiddenRow?.moderationReason).toMatchObject({
        code: 'dangerous_advice',
      });

      const waitingComment = await createComment(
        omar.id,
        postId,
        { body: 'Call me on 0791234567 and I will sell you the cartridge.' },
        { db },
      );
      expect(waitingComment.status).toBe('pending');
      expect(waitingComment.moderation?.status).toBe('checking');
    } finally {
      await cleanup();
    }
  });
});
