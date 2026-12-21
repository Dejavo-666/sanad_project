// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { user } from './accounts';

export type ModerationReasonData = {
  code: string;
  quote?: string;
  why?: string;
  howToFix?: string;
};

export type ModerationSource = 'ai' | 'human';

export type ModerationDecisionKind =
  | 'approve'
  | 'limit'
  | 'reject'
  | 'remove'
  | 'hold'
  | 'release'
  | 'warn'
  | 'suspend'
  | 'dismiss'
  | 'verify'
  | 'unverify';

export type ModerationCaseTargetType = 'post' | 'comment' | 'lesson' | 'fix';
export type ModerationCaseStatus = 'checking' | 'waiting' | 'done';
export type ModerationCaseTrigger =
  | 'submitted'
  | 'edited'
  | 'reports'
  | 'review_request';
export type ModerationCaseOutcome =
  | 'published'
  | 'limited'
  | 'rejected'
  | 'removed'
  | 'waiting';
export type ModerationNoticeKind = 'warning' | 'suspension' | 'decision';

export const moderationCases = pgTable(
  'moderation_cases',
  {
    id: text('id').primaryKey(),
    targetType: text('target_type')
      .$type<ModerationCaseTargetType>()
      .notNull(),
    targetId: text('target_id').notNull(),
    version: integer('version').notNull(),
    authorId: text('author_id').references(() => user.id, {
      onDelete: 'cascade',
    }),
    status: text('status')
      .$type<ModerationCaseStatus>()
      .notNull()
      .default('checking'),
    trigger: text('trigger').$type<ModerationCaseTrigger>().notNull(),
    quick: jsonb('quick').$type<Record<string, unknown>>().notNull().default({}),
    ai: jsonb('ai').$type<Record<string, unknown> | null>(),
    aiError: text('ai_error'),
    outcome: text('outcome').$type<ModerationCaseOutcome | null>(),
    reason: jsonb('reason').$type<ModerationReasonData | null>(),
    decidedBy: text('decided_by').references(() => user.id, {
      onDelete: 'set null',
    }),
    decidedAt: timestamp('decided_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('moderation_cases_target_version_trigger_uidx').on(
      t.targetType,
      t.targetId,
      t.version,
      t.trigger,
    ),
    index('moderation_cases_status_created_at_idx').on(t.status, t.createdAt),
    index('moderation_cases_author_id_idx').on(t.authorId),
  ],
);

export const moderationDecisions = pgTable(
  'moderation_decisions',
  {
    id: text('id').primaryKey(),
    target: text('target').notNull(),
    source: text('source').$type<ModerationSource>().notNull(),
    decision: text('decision')
      .$type<ModerationDecisionKind>()
      .notNull(),
    reasons: jsonb('reasons').$type<string[]>().notNull().default([]),
    reviewerId: text('reviewer_id').references(() => user.id, {
      onDelete: 'set null',
    }),
    caseId: text('case_id').references(() => moderationCases.id, {
      onDelete: 'set null',
    }),
    targetType: text('target_type').$type<ModerationCaseTargetType>(),
    targetId: text('target_id'),
    note: text('note'),
    until: timestamp('until', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('moderation_decisions_reviewer_id_idx').on(t.reviewerId)],
);

export const moderationNotices = pgTable(
  'moderation_notices',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: text('kind').$type<ModerationNoticeKind>().notNull(),
    reason: text('reason').notNull(),
    until: timestamp('until', { withTimezone: true }),
    target: text('target'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    seenAt: timestamp('seen_at', { withTimezone: true }),
  },
  (t) => [
    index('moderation_notices_user_seen_idx').on(t.userId, t.seenAt),
  ],
);
