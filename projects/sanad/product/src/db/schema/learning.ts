// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { user } from './accounts';
import { categories, uploads } from './shared';
import type { LocaleCode, LocalizedText, TrustLevel } from './types';

export const courses = pgTable(
  'courses',
  {
    id: text('id').primaryKey(),
    categorySlug: text('category_slug')
      .notNull()
      .references(() => categories.slug, { onDelete: 'restrict' }),
    level: integer('level').notNull(),
    slug: text('slug').notNull().unique(),
    title: jsonb('title').$type<LocalizedText>().notNull(),
    summary: jsonb('summary').$type<LocalizedText>().notNull(),
    sort: integer('sort').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('courses_category_slug_idx').on(t.categorySlug)],
);

export const lessons = pgTable(
  'lessons',
  {
    id: text('id').primaryKey(),
    courseId: text('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    slug: text('slug').notNull().unique(),
    sort: integer('sort').notNull().default(0),
    title: jsonb('title').$type<LocalizedText>().notNull(),
    objectives: jsonb('objectives').$type<unknown[]>().notNull().default([]),
    requires: jsonb('requires').$type<string[]>().notNull().default([]),
    minutes: integer('minutes'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('lessons_course_id_idx').on(t.courseId)],
);

export type LessonContentStatus = 'draft' | 'published' | 'rejected';
export type LessonContentSource = 'file' | 'admin' | 'ai_pictures';

export const lessonContents = pgTable(
  'lesson_contents',
  {
    id: text('id').primaryKey(),
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    locale: text('locale').$type<LocaleCode>().notNull(),
    version: integer('version').notNull().default(1),
    content: jsonb('content').$type<Record<string, unknown>>().notNull(),
    trust: text('trust').$type<TrustLevel>().notNull().default('general_ai'),
    status: text('status')
      .$type<LessonContentStatus>()
      .notNull()
      .default('draft'),
    source: text('source').$type<LessonContentSource>().notNull().default('file'),
    editedBy: text('edited_by').references(() => user.id, {
      onDelete: 'set null',
    }),
    note: text('note'),
    reviewedBy: text('reviewed_by').references(() => user.id, {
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
    index('lesson_contents_lesson_id_idx').on(t.lessonId),
    index('lesson_contents_reviewed_by_idx').on(t.reviewedBy),
    index('lesson_contents_edited_by_idx').on(t.editedBy),
    uniqueIndex('lesson_contents_lesson_locale_version_uidx').on(
      t.lessonId,
      t.locale,
      t.version,
    ),
  ],
);

export const lessonPictureFiles = pgTable(
  'lesson_picture_files',
  {
    fileSha256: text('file_sha256').primaryKey(),
    uploadId: text('upload_id').notNull().references(() => uploads.id, { onDelete: 'cascade' }),
    lessonSlug: text('lesson_slug').notNull(),
    slot: text('slot').notNull(),
    briefHash: text('brief_hash').notNull(),
    importedBy: text('imported_by').references(() => user.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('lesson_picture_files_lesson_brief_idx').on(t.lessonSlug, t.briefHash)],
);

export type CourseTestRow = typeof courseTests.$inferSelect;

export const courseTests = pgTable(
  'course_tests',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    courseId: text('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    locale: text('locale').$type<LocaleCode>().notNull().default('en'),
    questionRefs: jsonb('question_refs')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    score: integer('score'),
    passed: boolean('passed'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    submittedAt: timestamp('submitted_at', { withTimezone: true }),
  },
  (t) => [
    index('course_tests_user_id_idx').on(t.userId),
    index('course_tests_course_id_idx').on(t.courseId),
    index('course_tests_user_course_idx').on(t.userId, t.courseId),
  ],
);

export type LessonProgressStatus = 'not_started' | 'in_progress' | 'completed';

export const lessonProgress = pgTable(
  'lesson_progress',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    status: text('status')
      .$type<LessonProgressStatus>()
      .notNull()
      .default('in_progress'),
    reachedBlocks: jsonb('reached_blocks')
      .$type<number[]>()
      .notNull()
      .default([]),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('lesson_progress_user_id_idx').on(t.userId),
    index('lesson_progress_lesson_id_idx').on(t.lessonId),
    uniqueIndex('lesson_progress_user_lesson_uidx').on(t.userId, t.lessonId),
  ],
);

export const quizAttempts = pgTable(
  'quiz_attempts',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    score: integer('score').notNull(),
    passed: boolean('passed').notNull().default(false),
    answers: jsonb('answers').$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('quiz_attempts_user_id_idx').on(t.userId),
    index('quiz_attempts_lesson_id_idx').on(t.lessonId),
  ],
);

export const practicalTasks = pgTable(
  'practical_tasks',
  {
    id: text('id').primaryKey(),
    courseId: text('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    title: jsonb('title').$type<LocalizedText>().notNull(),
    instructions: jsonb('instructions').$type<LocalizedText>().notNull(),
    rubric: jsonb('rubric').$type<unknown[]>().notNull().default([]),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('practical_tasks_course_id_idx').on(t.courseId)],
);

export type PracticalSubmissionStatus = 'submitted' | 'approved' | 'returned';

export const practicalSubmissions = pgTable(
  'practical_submissions',
  {
    id: text('id').primaryKey(),
    taskId: text('task_id')
      .notNull()
      .references(() => practicalTasks.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    uploadIds: jsonb('upload_ids').$type<string[]>().notNull().default([]),
    notes: text('notes'),
    status: text('status')
      .$type<PracticalSubmissionStatus>()
      .notNull()
      .default('submitted'),
    reviewerId: text('reviewer_id').references(() => user.id, {
      onDelete: 'set null',
    }),
    feedback: text('feedback'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('practical_submissions_task_id_idx').on(t.taskId),
    index('practical_submissions_user_id_idx').on(t.userId),
    index('practical_submissions_reviewer_id_idx').on(t.reviewerId),
  ],
);

export type AchievementKind =
  | 'lesson'
  | 'course'
  | 'practical'
  | 'skill'
  | 'certificate';

export const achievements = pgTable(
  'achievements',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: text('kind').$type<AchievementKind>().notNull(),
    refId: text('ref_id').notNull(),
    publicCode: text('public_code').unique(),
    data: jsonb('data')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('achievements_user_id_idx').on(t.userId)],
);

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
