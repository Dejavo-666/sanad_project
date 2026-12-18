// Shared fix-library schema usable by server runtime and CLI scripts; intentionally omits 'server-only'.
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  vector,
} from 'drizzle-orm/pg-core';
import { user } from './accounts';
import { guides } from './documents';
import { projects } from './projects';
import {
  tsvector,
  type LocaleCode,
  type RiskLevel,
  type TrustLevel,
} from './types';

export type FixStatus = 'active' | 'hidden' | 'review';

export type FixUseOutcome =
  | 'solved'
  | 'partly'
  | 'not_solved'
  | 'handed_to_professional';

export const fixLibrary = pgTable(
  'fix_library',
  {
    id: text('id').primaryKey(),
    categorySlug: text('category_slug'),
    productType: text('product_type').notNull(),
    manufacturer: text('manufacturer'),
    modelKey: text('model_key'),
    faultKey: text('fault_key').notNull(),
    symptoms: jsonb('symptoms').$type<string[]>().notNull().default([]),
    topics: jsonb('topics').$type<string[]>().notNull().default([]),
    locale: text('locale').$type<LocaleCode>().notNull().default('en'),
    content: jsonb('content').$type<Record<string, unknown>>().notNull(),
    riskLevel: text('risk_level').$type<RiskLevel>().notNull().default('low'),
    trust: text('trust').$type<TrustLevel>().notNull().default('general_ai'),
    sourceUserId: text('source_user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    sourceGuideId: text('source_guide_id').references(() => guides.id, {
      onDelete: 'set null',
    }),
    uses: integer('uses').notNull().default(0),
    solved: integer('solved').notNull().default(0),
    notSolved: integer('not_solved').notNull().default(0),
    status: text('status').$type<FixStatus>().notNull().default('active'),
    embedding: vector('embedding', { dimensions: 768 }),
    search: tsvector('search'),
    version: integer('version').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('fix_library_category_slug_idx').on(t.categorySlug),
    index('fix_library_status_idx').on(t.status),
    index('fix_library_category_status_idx').on(t.categorySlug, t.status),
    index('fix_library_model_key_idx').on(t.modelKey),
    index('fix_library_source_user_id_idx').on(t.sourceUserId),
    index('fix_library_source_guide_id_idx').on(t.sourceGuideId),
    index('fix_library_search_gin_idx').using('gin', t.search),
    index('fix_library_embedding_hnsw_idx').using(
      'hnsw',
      t.embedding.op('vector_cosine_ops'),
    ),
  ],
);

export const fixLibraryUses = pgTable(
  'fix_library_uses',
  {
    id: text('id').primaryKey(),
    fixId: text('fix_id')
      .notNull()
      .references(() => fixLibrary.id, { onDelete: 'cascade' }),
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    guideId: text('guide_id').references(() => guides.id, {
      onDelete: 'set null',
    }),
    outcome: text('outcome').$type<FixUseOutcome | null>(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('fix_library_uses_fix_id_idx').on(t.fixId),
    index('fix_library_uses_project_id_idx').on(t.projectId),
    index('fix_library_uses_guide_id_idx').on(t.guideId),
    uniqueIndex('fix_library_uses_fix_guide_uidx').on(t.fixId, t.guideId),
  ],
);
