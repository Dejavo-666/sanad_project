// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import { sql } from 'drizzle-orm';
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { user } from './accounts';
import { fixLibrary } from './fixes';
import { categories } from './shared';
import type { RiskLevel, TrustLevel } from './types';

export type StudioPieceKind =
  | 'lesson'
  | 'tool_guide'
  | 'component'
  | 'troubleshooting'
  | 'project_guide';

export type StudioPieceStatus =
  | 'draft'
  | 'checking'
  | 'review'
  | 'published'
  | 'returned'
  | 'hidden';

export type StudioTrust = 'general_ai' | 'expert';

export type StudioContent = {
  en: Record<string, unknown>;
  ar: Record<string, unknown>;
};

export const usageCharges = pgTable(
  'usage_charges',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    metric: text('metric').notNull(),
    period: text('period').notNull(),
    amount: integer('amount').notNull(),
    jobId: text('job_id'),
    status: text('status').$type<'charged' | 'refunded'>().notNull().default('charged'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    refundedAt: timestamp('refunded_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('usage_charges_metric_job_uidx')
      .on(t.metric, t.jobId)
      .where(sql`job_id IS NOT NULL`),
    index('usage_charges_user_metric_period_idx').on(t.userId, t.metric, t.period),
  ],
);

export const organizations = pgTable('organizations', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id')
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const organizationMembers = pgTable(
  'organization_members',
  {
    organizationId: text('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: 'cascade' }),
    agreedAt: timestamp('agreed_at', { withTimezone: true }).notNull(),
    agreementVersion: integer('agreement_version').notNull(),
    joinedAt: timestamp('joined_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.organizationId, t.userId] })],
);

export const organizationInvites = pgTable(
  'organization_invites',
  {
    id: text('id').primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    emailNormalized: text('email_normalized').notNull(),
    codeHash: text('code_hash').notNull().unique(),
    createdBy: text('created_by')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    usedAt: timestamp('used_at', { withTimezone: true }),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('organization_invites_organization_created_idx').on(
      t.organizationId,
      t.createdAt,
    ),
  ],
);

export type StudioPiece = typeof studioPieces.$inferSelect;

export const studioPieces = pgTable(
  'studio_pieces',
  {
    id: text('id').primaryKey(),
    kind: text('kind').$type<StudioPieceKind>().notNull(),
    categorySlug: text('category_slug')
      .notNull()
      .references(() => categories.slug, { onDelete: 'restrict' }),
    level: integer('level').notNull(),
    slug: text('slug').notNull().unique(),
    riskLevel: text('risk_level').$type<RiskLevel>().notNull().default('low'),
    status: text('status').$type<StudioPieceStatus>().notNull().default('draft'),
    hiddenByReports: boolean('hidden_by_reports').notNull().default(false),
    trust: text('trust').$type<StudioTrust>().notNull().default('general_ai'),
    publishedVersion: integer('published_version'),
    latestVersion: integer('latest_version').notNull().default(0),
    outdatedAfter: date('outdated_after'),
    returnReason: text('return_reason'),
    brief: jsonb('brief').$type<Record<string, unknown>>().notNull().default({}),
    batchId: text('batch_id'),
    jobId: text('job_id'),
    createdBy: text('created_by').references(() => user.id, {
      onDelete: 'set null',
    }),
    reviewedBy: text('reviewed_by').references(() => user.id, {
      onDelete: 'set null',
    }),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('studio_pieces_status_updated_at_idx').on(t.status, t.updatedAt),
    index('studio_pieces_kind_category_slug_idx').on(t.kind, t.categorySlug),
    index('studio_pieces_outdated_after_idx').on(t.outdatedAfter),
  ],
);

export const studioVersions = pgTable(
  'studio_versions',
  {
    pieceId: text('piece_id')
      .notNull()
      .references(() => studioPieces.id, { onDelete: 'cascade' }),
    version: integer('version').notNull(),
    content: jsonb('content').$type<Record<string, unknown>>().notNull(),
    checks: jsonb('checks').$type<unknown>().notNull().default({}),
    critic: jsonb('critic').$type<unknown>(),
    criticError: text('critic_error'),
    note: text('note'),
    editedBy: text('edited_by').references(() => user.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.pieceId, t.version] })],
);

export const fixLibraryVersions = pgTable(
  'fix_library_versions',
  {
    fixId: text('fix_id')
      .notNull()
      .references(() => fixLibrary.id, { onDelete: 'cascade' }),
    version: integer('version').notNull(),
    content: jsonb('content').$type<Record<string, unknown>>().notNull(),
    note: text('note'),
    editedBy: text('edited_by').references(() => user.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.fixId, t.version] })],
);

export const appSettings = pgTable('app_settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').$type<unknown>().notNull(),
  updatedBy: text('updated_by').references(() => user.id, {
    onDelete: 'set null',
  }),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type StudioTrustLevel = TrustLevel;
