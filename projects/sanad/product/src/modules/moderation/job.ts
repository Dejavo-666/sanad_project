import 'server-only';
import crypto from 'node:crypto';
import { and, eq, inArray } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  comments,
  moderationCases,
  moderationDecisions,
  posts,
  type CommentStatus,
  type ModerationCaseTrigger,
  type PostStatus,
} from '@/db/schema';
import { audit } from '@/server/audit';
import { logEvent } from '@/server/log';
import { getStorage } from '@/server/storage';
import {
  getProjectRiskLevel,
  postTextForModeration,
  recentTextsForUser,
  resolveModerationDb,
} from './db';
import { decide, runQuickRules } from './policy';
import { runAiModerationCheck } from './job-ai';
import {
  ensureCheckingCase,
  loadModerationTarget,
  moderationJobPayloadSchema,
  skippedModerationResult,
  type ModerationJobOptions,
  type ModerationJobPayload,
  type ModerationJobResult,
} from './job-support';
import { type ModerationOutcome } from './types';

export {
  ensureCheckingCase,
  moderationJobPayloadSchema,
  queueModeration,
  registerModerationJob,
} from './job-support';
export type {
  ModerationJobOptions,
  ModerationJobPayload,
  ModerationJobResult,
} from './job-support';

export async function runModerationJob(
  rawPayload: ModerationJobPayload,
  opts: ModerationJobOptions = {},
): Promise<ModerationJobResult> {
  const payload = moderationJobPayloadSchema.parse(rawPayload);
  const db = await resolveModerationDb(opts.db);
  const storage = opts.storage ?? getStorage();
  const now = opts.now ?? new Date();

  const loaded = await loadModerationTarget(
    db,
    payload,
    postTextForModeration,
  );
  if (!loaded.ok) {
    return skippedModerationResult(loaded.skipped, loaded.status);
  }

  const projectRisk = await getProjectRiskLevel(db, loaded.projectId);
  const recentTexts = await recentTextsForUser(db, loaded.authorId, now, {
    targetType: payload.targetType,
    targetId: payload.targetId,
  });
  const quick = runQuickRules({
    title: loaded.title,
    text: loaded.text,
    locale: loaded.locale,
    projectRisk,
    recentTexts,
  });

  const trigger: ModerationCaseTrigger =
    payload.version > 1 ? 'edited' : 'submitted';
  const caseRow = await ensureCheckingCase(db, {
    targetType: payload.targetType,
    targetId: payload.targetId,
    version: payload.version,
    authorId: loaded.authorId,
    trigger,
    now,
  });
  const [startedCase] = await db
    .update(moderationCases)
    .set({
      quick: quick as unknown as Record<string, unknown>,
      status: 'checking',
      updatedAt: now,
    })
    .where(
      and(
        eq(moderationCases.id, caseRow.id),
        inArray(moderationCases.status, ['checking', 'waiting']),
      ),
    )
    .returning({ id: moderationCases.id });
  if (!startedCase) {
    return skippedModerationResult('already_decided', loaded.initialStatus);
  }

  const { aiResult, aiError } = await runAiModerationCheck({
    db,
    storage,
    opts,
    targetType: payload.targetType,
    targetId: payload.targetId,
    authorId: loaded.authorId,
    title: loaded.title,
    text: loaded.text,
    locale: loaded.locale,
  });

  const decision = decide(quick, aiResult, payload.targetType);
  const reasonForTarget =
    decision.outcome === 'rejected' || decision.outcome === 'waiting'
      ? decision.reason ?? { code: decision.reasonCode ?? 'reviewer' }
      : null;

  let nextStatus: string;
  if (payload.targetType === 'post') {
    const map: Record<ModerationOutcome, PostStatus> = {
      published: 'published',
      limited: 'limited',
      rejected: 'rejected',
      removed: 'removed',
      waiting: 'pending',
    };
    nextStatus = map[decision.outcome];
  } else {
    const map: Record<ModerationOutcome, CommentStatus> = {
      published: 'published',
      limited: 'published',
      rejected: 'hidden',
      removed: 'hidden',
      waiting: 'pending',
    };
    nextStatus = map[decision.outcome];
  }

  const changed = await db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    const [claimedCase] = await txDb
      .update(moderationCases)
      .set({
        quick: quick as unknown as Record<string, unknown>,
        ai: aiResult as unknown as Record<string, unknown> | null,
        aiError,
        outcome: decision.outcome,
        reason: decision.reason,
        status: decision.outcome === 'waiting' ? 'waiting' : 'done',
        decidedAt: decision.outcome === 'waiting' ? null : now,
        updatedAt: now,
      })
      .where(
        and(
          eq(moderationCases.id, caseRow.id),
          inArray(moderationCases.status, ['checking', 'waiting']),
        ),
      )
      .returning({ id: moderationCases.id });
    if (!claimedCase) {
      return false;
    }
    let didChange = false;
    if (payload.targetType === 'post') {
      const nextPublishedAt =
        nextStatus === 'published' || nextStatus === 'limited'
          ? loaded.publishedAt ?? now
          : loaded.publishedAt;
      const [updated] = await txDb
        .update(posts)
        .set({
          status: nextStatus as PostStatus,
          moderationReason: reasonForTarget,
          publishedAt: nextPublishedAt,
          updatedAt: now,
        })
        .where(
          and(
            eq(posts.id, payload.targetId),
            eq(posts.version, payload.version),
            eq(posts.status, 'pending'),
          ),
        )
        .returning({ id: posts.id });
      didChange = Boolean(updated);
    } else {
      const [updated] = await txDb
        .update(comments)
        .set({
          status: nextStatus as CommentStatus,
          moderationReason: reasonForTarget,
          updatedAt: now,
        })
        .where(
          and(
            eq(comments.id, payload.targetId),
            eq(comments.version, payload.version),
            eq(comments.status, loaded.initialStatus as CommentStatus),
          ),
        )
        .returning({ id: comments.id });
      didChange = Boolean(updated);
    }

    if (didChange) {
      const decisionKind =
        decision.outcome === 'published'
          ? 'approve'
          : decision.outcome === 'rejected'
            ? 'reject'
            : decision.outcome === 'removed'
              ? 'remove'
              : decision.outcome === 'limited'
                ? 'limit'
                : 'hold';
      await txDb.insert(moderationDecisions).values({
        id: crypto.randomUUID(),
        target: `${payload.targetType}:${payload.targetId}`,
        source: 'ai',
        decision: decisionKind,
        reasons: decision.reason?.code ? [decision.reason.code] : [],
        reviewerId: null,
        caseId: caseRow.id,
        targetType: payload.targetType,
        targetId: payload.targetId,
        note: null,
        until: null,
        createdAt: now,
      });
      await audit(
        {
          actorId: null,
          action: 'moderation.ai_decided',
          target: `${payload.targetType}:${payload.targetId}`,
          data: {
            outcome: decision.outcome,
            reasonCode: decision.reasonCode,
            version: payload.version,
            caseId: caseRow.id,
          },
        },
        txDb,
      );
    }
    return didChange;
  });

  logEvent('info', 'moderation.job_done', {
    targetType: payload.targetType,
    targetId: payload.targetId,
    version: payload.version,
    outcome: decision.outcome,
    changed,
    hasAiError: aiError !== null,
  });

  return {
    caseId: caseRow.id,
    outcome: decision.outcome,
    status: nextStatus,
    changed,
    decision,
  };
}

export const runModerationCheck = runModerationJob;
