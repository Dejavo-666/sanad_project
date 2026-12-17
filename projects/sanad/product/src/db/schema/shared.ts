// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { user } from './accounts';
import { projects } from './projects';
import type { LocalizedText } from './types';

export const plans = pgTable('plans', {
  id: text('id').primaryKey(),
  name: jsonb('name').$type<LocalizedText>().notNull(),
  limits: jsonb('limits')
    .$type<Record<string, unknown>>()
    .notNull()
    .default({}),
  sort: integer('sort').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const categories = pgTable(
  'categories',
  {
    slug: text('slug').primaryKey(),
    parentSlug: text('parent_slug').references(
      (): AnyPgColumn => categories.slug,
      { onDelete: 'set null' },
    ),
    icon: text('icon').notNull(),
    name: jsonb('name').$type<LocalizedText>().notNull(),
    description: jsonb('description').$type<LocalizedText>().notNull(),
    sort: integer('sort').notNull().default(0),
    active: boolean('active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('categories_parent_slug_idx').on(t.parentSlug)],
);

export type UploadKind = 'image' | 'document' | 'audio' | 'video';

export const uploads = pgTable(
  'uploads',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: text('kind').$type<UploadKind>().notNull(),
    mime: text('mime').notNull(),
    size: integer('size').notNull(),
    storageKey: text('storage_key').notNull(),
    thumbKey: text('thumb_key'),
    originalName: text('original_name').notNull(),
    width: integer('width'),
    height: integer('height'),
    durationS: integer('duration_s'),
    pages: integer('pages'),
    sha256: text('sha256').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('uploads_user_id_idx').on(t.userId)],
);

export type JobStatus = 'queued' | 'running' | 'done' | 'failed';

export const jobs = pgTable(
  'jobs',
  {
    id: text('id').primaryKey(),
    type: text('type').notNull(),
    userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
    projectId: text('project_id').references((): AnyPgColumn => projects.id, {
      onDelete: 'cascade',
    }),
    payload: jsonb('payload')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    status: text('status').$type<JobStatus>().notNull().default('queued'),
    progress: integer('progress').notNull().default(0),
    stageKey: text('stage_key'),
    result: jsonb('result').$type<unknown>(),
    errorCode: text('error_code'),
    dedupeKey: text('dedupe_key'),
    attempts: integer('attempts').notNull().default(0),
    lockedAt: timestamp('locked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('jobs_user_id_idx').on(t.userId),
    index('jobs_project_id_idx').on(t.projectId),
    index('jobs_status_created_at_idx').on(t.status, t.createdAt),
    uniqueIndex('jobs_dedupe_key_active_uidx')
      .on(t.dedupeKey)
      .where(sql`status IN ('queued', 'running') AND dedupe_key IS NOT NULL`),
  ],
);

export const aiCalls = pgTable(
  'ai_calls',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
    projectId: text('project_id').references((): AnyPgColumn => projects.id, {
      onDelete: 'set null',
    }),
    purpose: text('purpose').notNull(),
    model: text('model').notNull(),
    inputTokens: integer('input_tokens').notNull().default(0),
    outputTokens: integer('output_tokens').notNull().default(0),
    images: integer('images').notNull().default(0),
    searches: integer('searches').notNull().default(0),
    costMicros: integer('cost_micros').notNull().default(0),
    ok: boolean('ok').notNull().default(true),
    error: text('error'),
    ms: integer('ms').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('ai_calls_user_id_idx').on(t.userId),
    index('ai_calls_project_id_idx').on(t.projectId),
    index('ai_calls_created_at_idx').on(t.createdAt),
  ],
);

export const rateLimits = pgTable(
  'rate_limits',
  {
    key: text('key').notNull(),
    windowStart: timestamp('window_start', { withTimezone: true }).notNull(),
    count: integer('count').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
);

export const usageCounters = pgTable(
  'usage_counters',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    metric: text('metric').notNull(),
    period: text('period').notNull(),
    used: integer('used').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('usage_counters_user_id_idx').on(t.userId),
    uniqueIndex('usage_counters_user_metric_period_uidx').on(
      t.userId,
      t.metric,
      t.period,
    ),
  ],
);

export const auditLog = pgTable(
  'audit_log',
  {
    id: text('id').primaryKey(),
    actorId: text('actor_id').references(() => user.id, {
      onDelete: 'set null',
    }),
    action: text('action').notNull(),
    target: text('target').notNull(),
    data: jsonb('data')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('audit_log_actor_id_idx').on(t.actorId),
    index('audit_log_created_at_idx').on(t.createdAt),
  ],
);
