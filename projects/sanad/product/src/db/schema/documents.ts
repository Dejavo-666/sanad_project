// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import { sql } from 'drizzle-orm';
import {
  boolean,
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
import { projects } from './projects';
import { uploads } from './shared';
import {
  tsvector,
  type LocaleCode,
  type RiskLevel,
  type TrustLevel,
} from './types';

export const manufacturerDomains = pgTable('manufacturer_domains', {
  domain: text('domain').primaryKey(),
  manufacturer: text('manufacturer').notNull(),
  note: text('note'),
  addedBy: text('added_by').references(() => user.id, {
    onDelete: 'set null',
  }),
  addedAt: timestamp('added_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type DocumentSourceType =
  | 'manufacturer'
  | 'standard'
  | 'professional'
  | 'user';

export type DocumentStatus = 'pending' | 'processing' | 'ready' | 'failed';

export type DocumentSuggestedMeta = {
  title: string | null;
  publisher: string | null;
  language: string | null;
  models: string[];
};

export const documents = pgTable(
  'documents',
  {
    id: text('id').primaryKey(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    publisher: text('publisher'),
    sourceType: text('source_type')
      .$type<DocumentSourceType>()
      .notNull()
      .default('user'),
    sourceUrl: text('source_url'),
    uploadId: text('upload_id').references(() => uploads.id, {
      onDelete: 'set null',
    }),
    storageKey: text('storage_key'),
    mime: text('mime'),
    contentSha256: text('content_sha256'),
    suggestedMeta: jsonb('suggested_meta').$type<DocumentSuggestedMeta | null>(),
    unreadablePages: jsonb('unreadable_pages')
      .$type<number[]>()
      .notNull()
      .default([]),
    models: jsonb('models').$type<string[]>().notNull().default([]),
    language: text('language'),
    pages: integer('pages').notNull().default(0),
    status: text('status')
      .$type<DocumentStatus>()
      .notNull()
      .default('pending'),
    errorCode: text('error_code'),
    verifiedBy: text('verified_by').references(() => user.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('documents_owner_id_idx').on(t.ownerId),
    index('documents_upload_id_idx').on(t.uploadId),
    index('documents_verified_by_idx').on(t.verifiedBy),
    index('documents_owner_sha256_idx').on(t.ownerId, t.contentSha256),
    index('documents_owner_source_url_idx').on(t.ownerId, t.sourceUrl),
  ],
);

export const documentPages = pgTable(
  'document_pages',
  {
    id: text('id').primaryKey(),
    documentId: text('document_id')
      .notNull()
      .references(() => documents.id, { onDelete: 'cascade' }),
    page: integer('page').notNull(),
    text: text('text').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('document_pages_document_id_idx').on(t.documentId),
    uniqueIndex('document_pages_document_page_uidx').on(t.documentId, t.page),
  ],
);

export const documentChunks = pgTable(
  'document_chunks',
  {
    id: text('id').primaryKey(),
    documentId: text('document_id')
      .notNull()
      .references(() => documents.id, { onDelete: 'cascade' }),
    pageFrom: integer('page_from').notNull(),
    pageTo: integer('page_to').notNull(),
    section: text('section'),
    text: text('text').notNull(),
    search: tsvector('search'),
    embedding: vector('embedding', { dimensions: 768 }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('document_chunks_document_id_idx').on(t.documentId),
    index('document_chunks_search_gin_idx').using('gin', t.search),
    index('document_chunks_embedding_hnsw_idx').using(
      'hnsw',
      t.embedding.op('vector_cosine_ops'),
    ),
  ],
);

export const projectDocuments = pgTable(
  'project_documents',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references((): AnyPgColumn => projects.id, { onDelete: 'cascade' }),
    documentId: text('document_id')
      .notNull()
      .references(() => documents.id, { onDelete: 'cascade' }),
    fits: boolean('fits').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('project_documents_project_id_idx').on(t.projectId),
    index('project_documents_document_id_idx').on(t.documentId),
    uniqueIndex('project_documents_project_document_uidx').on(
      t.projectId,
      t.documentId,
    ),
  ],
);

export const manualSearches = pgTable(
  'manual_searches',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    projectId: text('project_id')
      .notNull()
      .references((): AnyPgColumn => projects.id, { onDelete: 'cascade' }),
    query: text('query').notNull(),
    answer: jsonb('answer').$type<Record<string, unknown>>().notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('manual_searches_user_id_idx').on(t.userId),
    index('manual_searches_project_id_idx').on(t.projectId),
  ],
);

export const facts = pgTable(
  'facts',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references((): AnyPgColumn => projects.id, { onDelete: 'cascade' }),
    documentId: text('document_id').references(() => documents.id, {
      onDelete: 'set null',
    }),
    page: integer('page'),
    name: text('name').notNull(),
    value: text('value').notNull(),
    unit: text('unit').notNull().default(''),
    quote: text('quote').notNull(),
    trust: text('trust').$type<TrustLevel>().notNull(),
    verified: boolean('verified').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('facts_project_id_idx').on(t.projectId),
    index('facts_document_id_idx').on(t.documentId),
  ],
);

export type GuideStatus = 'draft' | 'ready' | 'failed';

export const guides = pgTable(
  'guides',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references((): AnyPgColumn => projects.id, { onDelete: 'cascade' }),
    version: integer('version').notNull().default(1),
    locale: text('locale').$type<LocaleCode>().notNull().default('en'),
    content: jsonb('content').$type<Record<string, unknown>>().notNull(),
    riskLevel: text('risk_level').$type<RiskLevel>().notNull().default('low'),
    status: text('status').$type<GuideStatus>().notNull().default('draft'),
    trust: text('trust').$type<TrustLevel>().notNull().default('general_ai'),
    checks: jsonb('checks')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('guides_project_id_idx').on(t.projectId)],
);

export type GuideProgressStatus = 'todo' | 'doing' | 'done' | 'skipped';

export const guideProgress = pgTable(
  'guide_progress',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references((): AnyPgColumn => projects.id, { onDelete: 'cascade' }),
    guideId: text('guide_id')
      .notNull()
      .references(() => guides.id, { onDelete: 'cascade' }),
    stepKey: text('step_key').notNull(),
    status: text('status')
      .$type<GuideProgressStatus>()
      .notNull()
      .default('todo'),
    note: text('note'),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('guide_progress_project_id_idx').on(t.projectId),
    index('guide_progress_guide_id_idx').on(t.guideId),
    uniqueIndex('guide_progress_guide_step_uidx').on(t.guideId, t.stepKey),
  ],
);

export type ChecklistItemKind = 'tool' | 'material' | 'safety' | 'inspection';

export const checklistItems = pgTable(
  'checklist_items',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references((): AnyPgColumn => projects.id, { onDelete: 'cascade' }),
    guideId: text('guide_id').references(() => guides.id, {
      onDelete: 'cascade',
    }),
    kind: text('kind').$type<ChecklistItemKind>().notNull(),
    itemKey: text('item_key').notNull(),
    checked: boolean('checked').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('checklist_items_project_id_idx').on(t.projectId),
    index('checklist_items_guide_id_idx').on(t.guideId),
    uniqueIndex('checklist_items_guide_kind_key_uidx').on(
      t.guideId,
      t.kind,
      t.itemKey,
    ),
    uniqueIndex('checklist_items_project_kind_key_no_guide_uidx')
      .on(t.projectId, t.kind, t.itemKey)
      .where(sql`guide_id IS NULL`),
  ],
);

export type VisualKind =
  | 'annotated_photo'
  | 'diagram'
  | 'illustration'
  | 'manual_page';

export type VisualStatus = 'pending' | 'ready' | 'failed';

export const visuals = pgTable(
  'visuals',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id').references((): AnyPgColumn => projects.id, {
      onDelete: 'cascade',
    }),
    guideId: text('guide_id').references(() => guides.id, {
      onDelete: 'cascade',
    }),
    stepKey: text('step_key'),
    kind: text('kind').$type<VisualKind>().notNull(),
    uploadId: text('upload_id').references(() => uploads.id, {
      onDelete: 'set null',
    }),
    spec: jsonb('spec').$type<Record<string, unknown>>().notNull().default({}),
    label: text('label'),
    nameKey: text('name_key'),
    status: text('status').$type<VisualStatus>().notNull().default('pending'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('visuals_project_id_idx').on(t.projectId),
    index('visuals_guide_id_idx').on(t.guideId),
    index('visuals_upload_id_idx').on(t.uploadId),
    index('visuals_guide_step_key_idx').on(t.guideId, t.stepKey),
    uniqueIndex('visuals_name_key_uidx').on(t.nameKey),
  ],
);
