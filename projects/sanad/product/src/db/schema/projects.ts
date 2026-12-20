// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  vector,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { user } from './accounts';
import { guides } from './documents';
import { categories, uploads } from './shared';
import { tsvector } from './types';

export type ProjectKind =
  | 'repair'
  | 'build'
  | 'install'
  | 'maintain'
  | 'grow'
  | 'create';

export type ProjectStatus =
  | 'draft'
  | 'identifying'
  | 'ready'
  | 'active'
  | 'paused'
  | 'completed'
  | 'abandoned';

export const projects = pgTable(
  'projects',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    categorySlug: text('category_slug').references(() => categories.slug, {
      onDelete: 'set null',
    }),
    title: text('title').notNull(),
    goal: text('goal'),
    kind: text('kind').$type<ProjectKind>().notNull().default('repair'),
    status: text('status').$type<ProjectStatus>().notNull().default('draft'),
    outcome: text('outcome'),
    outcomeNotes: text('outcome_notes'),
    rating: integer('rating'),
    currentStep: text('current_step'),
    confirmedIdentificationId: text('confirmed_identification_id').references(
      (): AnyPgColumn => identifications.id,
      { onDelete: 'set null' },
    ),
    activeGuideId: text('active_guide_id').references(
      (): AnyPgColumn => guides.id,
      { onDelete: 'set null' },
    ),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    search: tsvector('search'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('projects_user_id_updated_at_idx').on(t.userId, t.updatedAt.desc()),
    index('projects_category_slug_idx').on(t.categorySlug),
    index('projects_confirmed_identification_id_idx').on(
      t.confirmedIdentificationId,
    ),
    index('projects_active_guide_id_idx').on(t.activeGuideId),
    index('projects_search_gin_idx').using('gin', t.search),
  ],
);

export const projectUploads = pgTable(
  'project_uploads',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    uploadId: text('upload_id')
      .notNull()
      .references(() => uploads.id, { onDelete: 'cascade' }),
    role: text('role'),
    stepKey: text('step_key'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('project_uploads_project_id_idx').on(t.projectId),
    index('project_uploads_upload_id_idx').on(t.uploadId),
    index('project_uploads_project_id_step_key_idx').on(
      t.projectId,
      t.stepKey,
    ),
    uniqueIndex('project_uploads_project_upload_uidx').on(
      t.projectId,
      t.uploadId,
    ),
  ],
);

export const projectEvents = pgTable(
  'project_events',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    data: jsonb('data')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('project_events_project_id_idx').on(t.projectId)],
);

export const conversations = pgTable(
  'conversations',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    projectId: text('project_id').references(() => projects.id, {
      onDelete: 'cascade',
    }),
    title: text('title'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('conversations_user_id_idx').on(t.userId),
    index('conversations_project_id_idx').on(t.projectId),
  ],
);

export type MessageRole = 'user' | 'assistant' | 'system';

export const messages = pgTable(
  'messages',
  {
    id: text('id').primaryKey(),
    conversationId: text('conversation_id')
      .notNull()
      .references(() => conversations.id, { onDelete: 'cascade' }),
    role: text('role').$type<MessageRole>().notNull(),
    content: jsonb('content').$type<Record<string, unknown>>().notNull(),
    uploadIds: jsonb('upload_ids').$type<string[]>().notNull().default([]),
    stepKey: text('step_key'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('messages_conversation_id_created_at_idx').on(
      t.conversationId,
      t.createdAt,
    ),
  ],
);

export type IdentificationStatus = 'proposed' | 'confirmed' | 'rejected';

export const identifications = pgTable(
  'identifications',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references((): AnyPgColumn => projects.id, { onDelete: 'cascade' }),
    version: integer('version').notNull().default(1),
    result: jsonb('result').$type<Record<string, unknown>>().notNull(),
    status: text('status')
      .$type<IdentificationStatus>()
      .notNull()
      .default('proposed'),
    confirmedByUserAt: timestamp('confirmed_by_user_at', {
      withTimezone: true,
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('identifications_project_id_idx').on(t.projectId)],
);

export type MeasurementSource = 'user' | 'photo';

export const measurements = pgTable(
  'measurements',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    value: doublePrecision('value').notNull(),
    unit: text('unit').notNull(),
    source: text('source')
      .$type<MeasurementSource>()
      .notNull()
      .default('user'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('measurements_project_id_idx').on(t.projectId)],
);

export const projectRecords = pgTable(
  'project_records',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .unique()
      .references(() => projects.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    summary: jsonb('summary').$type<Record<string, unknown>>().notNull(),
    hidden: boolean('hidden').notNull().default(false),
    embedding: vector('embedding', { dimensions: 768 }),
    search: tsvector('search'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('project_records_user_id_idx').on(t.userId),
    index('project_records_user_id_hidden_idx').on(t.userId, t.hidden),
    index('project_records_search_gin_idx').using('gin', t.search),
    index('project_records_embedding_hnsw_idx').using(
      'hnsw',
      t.embedding.op('vector_cosine_ops'),
    ),
  ],
);

export const maintenanceReminders = pgTable(
  'maintenance_reminders',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    itemKey: text('item_key').notNull(),
    text: text('text').notNull(),
    dueDate: text('due_date').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('maintenance_reminders_project_id_idx').on(t.projectId),
    index('maintenance_reminders_user_id_due_date_idx').on(
      t.userId,
      t.dueDate,
    ),
    uniqueIndex('maintenance_reminders_project_item_uidx').on(
      t.projectId,
      t.itemKey,
    ),
  ],
);

export const farmDesigns = pgTable(
  'farm_designs',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    inputs: jsonb('inputs').$type<Record<string, unknown>>().notNull(),
    result: jsonb('result').$type<Record<string, unknown>>().notNull(),
    version: integer('version').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('farm_designs_project_id_idx').on(t.projectId)],
);
