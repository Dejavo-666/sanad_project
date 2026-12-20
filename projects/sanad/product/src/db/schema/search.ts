// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import {
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  vector,
} from 'drizzle-orm/pg-core';
import { user } from './accounts';
import { lessons } from './learning';
import { uploads } from './shared';
import { tsvector } from './types';

export const lessonSearch = pgTable(
  'lesson_search',
  {
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    locale: text('locale').notNull(),
    contentVersion: integer('content_version').notNull(),
    text: text('text').notNull(),
    search: tsvector('search'),
    embedding: vector('embedding', { dimensions: 768 }),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.lessonId, t.locale] }),
    index('lesson_search_search_gin_idx').using('gin', t.search),
    index('lesson_search_embedding_hnsw_idx').using(
      'hnsw',
      t.embedding.op('vector_cosine_ops'),
    ),
  ],
);

export const searchPhotos = pgTable(
  'search_photos',
  {
    uploadId: text('upload_id')
      .primaryKey()
      .references(() => uploads.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    understood: jsonb('understood').$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('search_photos_user_id_idx').on(t.userId),
    index('search_photos_created_at_idx').on(t.createdAt),
  ],
);
