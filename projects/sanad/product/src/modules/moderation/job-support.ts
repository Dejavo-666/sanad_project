import 'server-only';
import crypto from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import type { Db } from '@/db/client';
import {
  comments,
  moderationCases,
  posts,
  userProfiles,
  type ModerationCaseTrigger,
} from '@/db/schema';
import type { Ai } from '@/server/ai';
import { enqueueJob, registerJob } from '@/server/jobs';
import { logEvent } from '@/server/log';
import type { Storage } from '@/server/storage';
import {
  MODERATION_JOB_TYPE,
  type ModerationDecision,
  type ModerationOutcome,
} from './types';

export const moderationJobPayloadSchema = z.object({
  targetType: z.enum(['post', 'comment']),
  targetId: z.string().trim().min(1).max(200),
  version: z.number().int().positive(),
});

export type ModerationJobPayload = z.infer<typeof moderationJobPayloadSchema>;

export type ModerationJobResult = {
  caseId: string;
  outcome: ModerationOutcome;
  status: string;
  changed: boolean;
  decision: ModerationDecision;
  skipped?: string;
};

export type ModerationJobOptions = {
  db?: Db;
  ai?: Ai | null;
  storage?: Storage;
  now?: Date;
};

export function registerModerationJob(): void {
  registerJob(
    MODERATION_JOB_TYPE,
    moderationJobPayloadSchema,
    async (payload) => {
      const { runModerationJob } = await import('./job');
      return runModerationJob(payload);
    },
  );
}

export async function ensureCheckingCase(
  db: Db,
  args: {
    targetType: ModerationJobPayload['targetType'];
    targetId: string;
    version: number;
    authorId: string;
    trigger: ModerationCaseTrigger;
    now?: Date;
  },
): Promise<typeof moderationCases.$inferSelect> {
  const now = args.now ?? new Date();
  const id = crypto.randomUUID();
  const [inserted] = await db
    .insert(moderationCases)
    .values({
      id,
      targetType: args.targetType,
      targetId: args.targetId,
      version: args.version,
      authorId: args.authorId,
      status: 'checking',
      trigger: args.trigger,
      quick: {},
      ai: null,
      aiError: null,
      outcome: null,
      reason: null,
      decidedBy: null,
      decidedAt: null,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing()
    .returning();
  if (inserted) return inserted;
  const [existing] = await db
    .select()
    .from(moderationCases)
    .where(
      and(
        eq(moderationCases.targetType, args.targetType),
        eq(moderationCases.targetId, args.targetId),
        eq(moderationCases.version, args.version),
        eq(moderationCases.trigger, args.trigger),
      ),
    )
    .limit(1);
  if (existing) return existing;
  const [again] = await db
    .select()
    .from(moderationCases)
    .where(eq(moderationCases.id, id))
    .limit(1);
  if (!again) throw new Error('Moderation case could not be created.');
  return again;
}

export async function queueModeration(
  db: Db,
  args: {
    targetType: 'post' | 'comment';
    targetId: string;
    version: number;
    authorId: string;
    trigger?: ModerationCaseTrigger;
    now?: Date;
  },
): Promise<{ caseId: string; jobId: string }> {
  const trigger: ModerationCaseTrigger =
    args.trigger ?? (args.version > 1 ? 'edited' : 'submitted');
  const caseRow = await ensureCheckingCase(db, {
    targetType: args.targetType,
    targetId: args.targetId,
    version: args.version,
    authorId: args.authorId,
    trigger,
    now: args.now,
  });
  registerModerationJob();
  const jobId = await enqueueJob(
    MODERATION_JOB_TYPE,
    args.authorId,
    {
      targetType: args.targetType,
      targetId: args.targetId,
      version: args.version,
    },
    {
      dedupeKey: `moderate:${args.targetType}:${args.targetId}:${args.version}`,
      db,
    },
  );
  return { caseId: caseRow.id, jobId };
}

export type LoadedModerationTarget =
  | {
      ok: true;
      targetType: 'post';
      post: typeof posts.$inferSelect;
      authorId: string;
      locale: 'en' | 'ar';
      title: string;
      text: string;
      initialStatus: string;
      projectId: string | null;
      publishedAt: Date | null;
    }
  | {
      ok: true;
      targetType: 'comment';
      comment: typeof comments.$inferSelect;
      authorId: string;
      locale: 'en' | 'ar';
      title: string;
      text: string;
      initialStatus: string;
      projectId: null;
      publishedAt: null;
    }
  | { ok: false; skipped: string; status: string };

export function skippedModerationResult(
  skipped: string,
  status: string,
): ModerationJobResult {
  return {
    caseId: '',
    outcome: 'waiting',
    status,
    changed: false,
    skipped,
    decision: {
      outcome: 'waiting',
      reasonCode: 'ai_unavailable',
      reason: { code: 'ai_unavailable' },
      allowedHumanActions: [],
    },
  };
}

export async function loadModerationTarget(
  db: Db,
  payload: ModerationJobPayload,
  postText: (row: {
    title: string;
    body: string;
    videoDescription: string | null;
    share: unknown;
  }) => string,
): Promise<LoadedModerationTarget> {
  if (payload.targetType === 'post') {
    const [row] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, payload.targetId))
      .limit(1);
    if (!row) {
      logEvent('warn', 'moderation.job_target_missing', {
        targetType: payload.targetType,
        targetId: payload.targetId,
      });
      return { ok: false, skipped: 'missing', status: 'missing' };
    }
    if (row.version !== payload.version) {
      return { ok: false, skipped: 'version_changed', status: row.status };
    }
    return {
      ok: true,
      targetType: 'post',
      post: row,
      authorId: row.userId,
      locale: row.locale,
      title: row.title,
      text: postText(row),
      initialStatus: row.status,
      projectId: row.projectId,
      publishedAt: row.publishedAt,
    };
  }
  const [row] = await db
    .select()
    .from(comments)
    .where(eq(comments.id, payload.targetId))
    .limit(1);
  if (!row) {
    logEvent('warn', 'moderation.job_target_missing', {
      targetType: payload.targetType,
      targetId: payload.targetId,
    });
    return { ok: false, skipped: 'missing', status: 'missing' };
  }
  if (row.version !== payload.version) {
    return { ok: false, skipped: 'version_changed', status: row.status };
  }
  if (row.status !== 'pending' && row.status !== 'published') {
    return { ok: false, skipped: 'status_changed', status: row.status };
  }
  const [author] = await db
    .select({ locale: userProfiles.locale })
    .from(userProfiles)
    .where(eq(userProfiles.userId, row.userId))
    .limit(1);
  return {
    ok: true,
    targetType: 'comment',
    comment: row,
    authorId: row.userId,
    locale: author?.locale === 'ar' ? 'ar' : 'en',
    title: '',
    text: row.body,
    initialStatus: row.status,
    projectId: null,
    publishedAt: null,
  };
}


