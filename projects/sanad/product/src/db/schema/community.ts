// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { user } from './accounts';
import { projects } from './projects';
import { categories } from './shared';
import type { LocaleCode, TrustLevel } from './types';

export type ProfileVisibility = 'private' | 'public';

export const communityProfiles = pgTable('community_profiles', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  handle: text('handle').notNull().unique(),
  displayName: text('display_name').notNull(),
  bio: text('bio'),
  visibility: text('visibility')
    .$type<ProfileVisibility>()
    .notNull()
    .default('private'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type PostKind = 'project' | 'tip' | 'video' | 'question';

export type PostStatus =
  | 'pending'
  | 'published'
  | 'limited'
  | 'rejected'
  | 'removed';

export const posts = pgTable(
  'posts',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    projectId: text('project_id').references(() => projects.id, {
      onDelete: 'set null',
    }),
    kind: text('kind').$type<PostKind>().notNull().default('project'),
    title: text('title').notNull(),
    body: text('body').notNull(),
    categorySlug: text('category_slug').references(() => categories.slug, {
      onDelete: 'set null',
    }),
    locale: text('locale').$type<LocaleCode>().notNull().default('en'),
    media: jsonb('media').$type<unknown[]>().notNull().default([]),
    status: text('status').$type<PostStatus>().notNull().default('pending'),
    trust: text('trust').$type<TrustLevel>().notNull().default('community'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('posts_user_id_idx').on(t.userId),
    index('posts_project_id_idx').on(t.projectId),
    index('posts_category_slug_idx').on(t.categorySlug),
    index('posts_status_published_at_idx').on(t.status, t.publishedAt.desc()),
  ],
);

export type CommentStatus = 'pending' | 'published' | 'hidden' | 'removed';

export const comments = pgTable(
  'comments',
  {
    id: text('id').primaryKey(),
    postId: text('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    status: text('status')
      .$type<CommentStatus>()
      .notNull()
      .default('published'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('comments_post_id_idx').on(t.postId),
    index('comments_user_id_idx').on(t.userId),
  ],
);

export type ReactionKind = 'helpful' | 'thanks' | 'save';

export const reactions = pgTable(
  'reactions',
  {
    id: text('id').primaryKey(),
    postId: text('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: text('kind').$type<ReactionKind>().notNull().default('helpful'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('reactions_post_id_idx').on(t.postId),
    index('reactions_user_id_idx').on(t.userId),
    uniqueIndex('reactions_post_user_uidx').on(t.postId, t.userId),
  ],
);

export type BookmarkTargetType =
  | 'post'
  | 'project'
  | 'document'
  | 'lesson'
  | 'course';

export const bookmarks = pgTable(
  'bookmarks',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    targetType: text('target_type').$type<BookmarkTargetType>().notNull(),
    targetId: text('target_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('bookmarks_user_id_idx').on(t.userId),
    uniqueIndex('bookmarks_user_target_uidx').on(
      t.userId,
      t.targetType,
      t.targetId,
    ),
  ],
);

export const follows = pgTable(
  'follows',
  {
    id: text('id').primaryKey(),
    followerId: text('follower_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    followedId: text('followed_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('follows_follower_id_idx').on(t.followerId),
    index('follows_followed_id_idx').on(t.followedId),
    uniqueIndex('follows_follower_followed_uidx').on(
      t.followerId,
      t.followedId,
    ),
  ],
);

export type ReportTargetType = 'post' | 'comment' | 'profile' | 'fix' | 'lesson';

export type ReportStatus = 'open' | 'reviewing' | 'resolved' | 'dismissed';

export const reports = pgTable(
  'reports',
  {
    id: text('id').primaryKey(),
    reporterId: text('reporter_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    targetType: text('target_type').$type<ReportTargetType>().notNull(),
    targetId: text('target_id').notNull(),
    reason: text('reason').notNull(),
    details: text('details'),
    status: text('status').$type<ReportStatus>().notNull().default('open'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('reports_reporter_id_idx').on(t.reporterId)],
);

export type ModerationSource = 'ai' | 'human';

export type ModerationDecisionKind = 'approve' | 'limit' | 'reject' | 'remove';

export const moderationDecisions = pgTable(
  'moderation_decisions',
  {
    id: text('id').primaryKey(),
    target: text('target').notNull(),
    source: text('source').$type<ModerationSource>().notNull(),
    decision: text('decision').$type<ModerationDecisionKind>().notNull(),
    reasons: jsonb('reasons').$type<string[]>().notNull().default([]),
    reviewerId: text('reviewer_id').references(() => user.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('moderation_decisions_reviewer_id_idx').on(t.reviewerId)],
);
