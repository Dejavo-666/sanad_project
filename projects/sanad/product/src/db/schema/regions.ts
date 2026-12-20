// Regional suppliers, price notes and searches (task 23 tables).
// Shared by server runtime and CLI scripts, so this file omits 'server-only'.
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import { user } from './accounts';

export type SupplierStatus = 'pending' | 'approved' | 'rejected';

export const suppliers = pgTable(
  'suppliers',
  {
    id: text('id').primaryKey(),
    country: text('country').notNull(),
    city: text('city'),
    name: text('name').notNull(),
    categories: jsonb('categories').$type<string[]>().notNull().default([]),
    url: text('url'),
    phone: text('phone'),
    addedBy: text('added_by').references(() => user.id, {
      onDelete: 'set null',
    }),
    status: text('status')
      .$type<SupplierStatus>()
      .notNull()
      .default('pending'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('suppliers_added_by_idx').on(t.addedBy),
    index('suppliers_country_idx').on(t.country),
  ],
);

export type PriceNoteStatus = 'pending' | 'approved' | 'rejected';

export const priceNotes = pgTable(
  'price_notes',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    country: text('country').notNull(),
    item: text('item').notNull(),
    // Money is stored as an integer in the currency's smallest unit.
    amount: integer('amount').notNull(),
    currency: text('currency').notNull(),
    // The shop name is kept in the existing source column.
    source: text('source'),
    status: text('status')
      .$type<PriceNoteStatus>()
      .notNull()
      .default('pending'),
    notedOn: timestamp('noted_on', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('price_notes_user_id_idx').on(t.userId),
    index('price_notes_country_idx').on(t.country),
  ],
);

export const supplierSearches = pgTable(
  'supplier_searches',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    country: text('country').notNull(),
    city: text('city'),
    item: text('item').notNull(),
    query: text('query').notNull(),
    answer: jsonb('answer').$type<Record<string, unknown>>().notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('supplier_searches_user_id_idx').on(t.userId),
    index('supplier_searches_expires_at_idx').on(t.expiresAt),
  ],
);

export const regionReports = pgTable(
  'region_reports',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    country: text('country').notNull(),
    statementKey: text('statement_key').notNull(),
    message: text('message').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('region_reports_user_id_idx').on(t.userId)],
);
