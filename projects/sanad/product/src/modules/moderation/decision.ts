import 'server-only';
import crypto from 'node:crypto';
import { and, eq, inArray } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  communityProfiles,
  moderationCases,
  moderationDecisions,
  moderationNotices,
  reports,
  userProfiles,
  type ModerationDecisionKind,
  type UserRole,
} from '@/db/schema';
import arModerationMessages from '../../../messages/ar/moderation.json' with { type: 'json' };
import enModerationMessages from '../../../messages/en/moderation.json' with { type: 'json' };
import { AppError } from '@/lib/errors';
import { audit } from '@/server/audit';
import {
  getProjectRiskLevel,
  postTextForModeration,
  resolveModerationDb,
} from './db';
import {
  applyDecisionToTarget,
  isUnpublished,
  loadDecisionTarget,
  postOutcomeForStatus,
  targetAwaitsDecision,
} from './decision-targets';
import { closeOpenCases } from './case-cleanup';
import { humanActionsFor, runQuickRules } from './policy';
import {
  MODERATION_DECISION_ACTIONS,
  MODERATION_REASON_MAX,
  MODERATION_REASON_MIN,
  type ModerationDecisionAction,
  type ModerationOutcome,
  type QuickRuleResult,
} from './types';

export type DecisionActor = string | { id: string; role?: UserRole };
export type DecisionInput = {
  action: ModerationDecisionAction;
  reason: string;
  days?: number;
};
export type DecisionServiceOptions = { db?: Db; now?: Date };
export type DecisionResult = {
  case: typeof moderationCases.$inferSelect;
  outcome: ModerationOutcome;
  action: ModerationDecisionAction;
};

const ACTION_TO_KIND: Record<ModerationDecisionAction, ModerationDecisionKind> = {
  publish: 'approve',
  limit: 'limit',
  reject: 'reject',
  remove: 'remove',
  warn: 'warn',
  suspend: 'suspend',
  dismiss: 'dismiss',
  release: 'release',
};

function isUserRole(value: unknown): value is UserRole {
  return value === 'user' || value === 'reviewer' || value === 'admin';
}

export async function resolveDecisionActor(
  db: Db,
  actor: DecisionActor,
): Promise<{ id: string; role: UserRole }> {
  if (typeof actor === 'string') {
    const [row] = await db
      .select({ role: userProfiles.role })
      .from(userProfiles)
      .where(eq(userProfiles.userId, actor))
      .limit(1);
    return { id: actor, role: row?.role ?? 'user' };
  }
  if (isUserRole(actor.role)) return { id: actor.id, role: actor.role };
  const [row] = await db
    .select({ role: userProfiles.role })
    .from(userProfiles)
    .where(eq(userProfiles.userId, actor.id))
    .limit(1);
  return { id: actor.id, role: row?.role ?? 'user' };
}

export function validateDecisionInput(input: DecisionInput): {
  action: ModerationDecisionAction;
  reason: string;
  days?: number;
} {
  if (!(MODERATION_DECISION_ACTIONS as readonly string[]).includes(input.action)) {
    throw new AppError('bad_request', 400, { detail: 'action_invalid' });
  }
  const reason = typeof input.reason === 'string' ? input.reason.trim() : '';
  if (
    reason.length < MODERATION_REASON_MIN ||
    reason.length > MODERATION_REASON_MAX
  ) {
    throw new AppError('bad_request', 400, {
      detail: 'reason_required',
      min: MODERATION_REASON_MIN,
      max: MODERATION_REASON_MAX,
    });
  }
  let days: number | undefined;
  if (input.action === 'suspend') {
    if (input.days !== 1 && input.days !== 7 && input.days !== 30) {
      throw new AppError('bad_request', 400, { detail: 'invalid_days' });
    }
    days = input.days;
  }
  return { action: input.action, reason, days };
}

export async function decideModerationCase(
  rawActor: DecisionActor,
  caseId: string,
  rawInput: DecisionInput,
  opts: DecisionServiceOptions = {},
): Promise<DecisionResult> {
  const db = await resolveModerationDb(opts.db);
  const now = opts.now ?? new Date();
  const actor = await resolveDecisionActor(db, rawActor);
  if (actor.role !== 'reviewer' && actor.role !== 'admin') {
    throw new AppError('forbidden', 403, { detail: 'reviewer_required' });
  }
  const input = validateDecisionInput(rawInput);
  if (input.action === 'suspend' && actor.role !== 'admin') {
    throw new AppError('forbidden', 403, { detail: 'admin_only' });
  }
  const [caseRow] = await db
    .select()
    .from(moderationCases)
    .where(eq(moderationCases.id, caseId))
    .limit(1);
  if (!caseRow) throw new AppError('not_found', 404);

  const target = await loadDecisionTarget(db, caseRow);
  if (!target) {
    // The content was deleted: nothing is left to decide, so the case closes.
    await closeOpenCases(db, {
      targetType: caseRow.targetType,
      targetIds: [caseRow.targetId],
      now,
    });
    throw new AppError('conflict', 409, { detail: 'already_decided' });
  }
  if (target.authorId && target.authorId === actor.id) {
    throw new AppError('forbidden', 403, { detail: 'own_content' });
  }
  if (
    (caseRow.targetType === 'post' || caseRow.targetType === 'comment') &&
    target.version !== caseRow.version
  ) {
    await closeOpenCases(db, {
      targetType: caseRow.targetType,
      targetIds: [caseRow.targetId],
      beforeVersion: target.version,
      now,
    });
    throw new AppError('conflict', 409, { detail: 'already_decided' });
  }
  const quick = caseRow.quick as unknown as Partial<QuickRuleResult>;
  let safetyLevel: QuickRuleResult['safetyLevel'] | undefined =
    typeof quick?.safetyLevel === 'string' ? quick.safetyLevel : undefined;
  if (!safetyLevel) {
    if (target.postRow) {
      const projectRisk = await getProjectRiskLevel(
        db,
        target.postRow.projectId,
      );
      safetyLevel = runQuickRules({
        title: target.postRow.title,
        text: postTextForModeration(target.postRow),
        locale: target.postRow.locale,
        projectRisk,
      }).safetyLevel;
    } else if (target.commentRow) {
      safetyLevel = runQuickRules({
        text: target.commentRow.body,
        locale: 'en',
        projectRisk: null,
      }).safetyLevel;
    } else if (target.fixRow) {
      safetyLevel = target.fixRow.riskLevel;
    }
  }
  if (
    safetyLevel === 'professional_only' &&
    input.action !== 'limit' &&
    input.action !== 'reject' &&
    input.action !== 'remove'
  ) {
    throw new AppError('forbidden', 403, {
      detail: 'professional_only_actions',
    });
  }
  const awaitsDecision = targetAwaitsDecision(target);
  if (
    safetyLevel !== 'professional_only' &&
    !humanActionsFor({
      targetType: caseRow.targetType,
      safetyLevel: safetyLevel ?? null,
      unpublished: isUnpublished(
        target.postRow?.status ?? target.commentRow?.status,
        caseRow.trigger,
      ),
    }).includes(input.action)
  ) {
    throw new AppError('bad_request', 400, { detail: 'action_not_allowed' });
  }
  // A warning or a pause says nothing about the content: while it still waits,
  // the case stays open so that someone decides on it.
  const staysOpen =
    awaitsDecision && (input.action === 'warn' || input.action === 'suspend');
  const suspendUntil =
    input.action === 'suspend' && input.days
      ? new Date(now.getTime() + input.days * 24 * 60 * 60 * 1000)
      : null;
  const reasonRecord = { code: 'reviewer', why: input.reason };
  const decisionKind = ACTION_TO_KIND[input.action];
  const initialOutcome: ModerationOutcome =
    input.action === 'publish'
      ? 'published'
      : input.action === 'limit'
        ? 'limited'
        : input.action === 'reject'
          ? 'rejected'
          : input.action === 'remove'
            ? 'removed'
            : input.action === 'dismiss' || input.action === 'release'
              ? 'published'
              : postOutcomeForStatus(target.postRow?.status ?? 'pending');

  // One transaction: a case is never closed without its effect on the content,
  // its record and the author's notice.
  return db.transaction(async (tx) => {
    const txDb = tx as unknown as Db;
    // Claim the case with one conditional UPDATE before any side effect. This is
    // the single writer guard: a second reviewer or a job sees status = done.
    const [claimed] = await txDb
      .update(moderationCases)
      .set(
        staysOpen
          ? { updatedAt: new Date(Math.max(now.getTime(), caseRow.updatedAt.getTime() + 1)) }
          : {
              status: 'done',
              outcome: initialOutcome,
              reason: reasonRecord,
              decidedBy: actor.id,
              decidedAt: now,
              updatedAt: now,
            },
      )
      .where(
        and(
          eq(moderationCases.id, caseId),
          eq(moderationCases.status, 'waiting'),
          // A case that stays open is claimed by its last change, so a double
          // tap does not send the same warning twice.
          staysOpen ? eq(moderationCases.updatedAt, caseRow.updatedAt) : undefined,
        ),
      )
      .returning();
    if (!claimed) {
      throw new AppError('conflict', 409, { detail: 'already_decided' });
    }
    const outcome = await applyDecisionToTarget(
      txDb,
      caseRow,
      target,
      input.action,
      reasonRecord,
      now,
    );
    const [finalCase] = staysOpen
      ? [claimed]
      : await txDb
          .update(moderationCases)
          .set({ outcome, updatedAt: now })
          .where(eq(moderationCases.id, caseId))
          .returning();

    await txDb.insert(moderationDecisions).values({
      id: crypto.randomUUID(),
      target: `${caseRow.targetType}:${caseRow.targetId}`,
      source: 'human',
      decision: decisionKind,
      reasons: [input.action],
      reviewerId: actor.id,
      caseId,
      targetType: caseRow.targetType,
      targetId: caseRow.targetId,
      note: input.reason,
      until: suspendUntil,
      createdAt: now,
    });
    await audit(
      {
        actorId: actor.id,
        action: 'moderation.decision',
        target: `${caseRow.targetType}:${caseRow.targetId}`,
        data: {
          action: input.action,
          caseId,
          decision: decisionKind,
          ...(input.days ? { days: input.days } : {}),
        },
      },
      txDb,
    );
    if (!staysOpen) {
      await txDb
        .update(reports)
        .set({
          status: input.action === 'dismiss' ? 'dismissed' : 'resolved',
          updatedAt: now,
        })
        .where(
          and(
            eq(reports.targetType, caseRow.targetType),
            eq(reports.targetId, caseRow.targetId),
            inArray(reports.status, ['open', 'reviewing']),
          ),
        );
    }
    if (input.action === 'suspend' && target.authorId && suspendUntil) {
      await txDb
        .update(communityProfiles)
        .set({ sharingSuspendedUntil: suspendUntil, updatedAt: now })
        .where(eq(communityProfiles.userId, target.authorId));
    }
    if (target.authorId) {
      const noticeKind =
        input.action === 'warn'
          ? 'warning'
          : input.action === 'suspend'
            ? 'suspension'
            : 'decision';
      await txDb.insert(moderationNotices).values({
        id: crypto.randomUUID(),
        userId: target.authorId,
        kind: noticeKind,
        reason: input.reason,
        until: suspendUntil,
        target: noticeKind === 'suspension' ? null : target.title,
        createdAt: now,
        seenAt: null,
      });
    }
    return { case: finalCase ?? claimed, outcome, action: input.action };
  });
}

export async function getReviewerDefaultLocaleReason(
  db: Db,
  userId: string | null,
): Promise<string> {
  let locale: 'en' | 'ar' = 'en';
  if (userId) {
    const [row] = await db
      .select({ locale: userProfiles.locale })
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId))
      .limit(1);
    if (row?.locale === 'ar') locale = 'ar';
  }
  const messages = locale === 'ar' ? arModerationMessages : enModerationMessages;
  return messages.reasons.reviewer;
}
