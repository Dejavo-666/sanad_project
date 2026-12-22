// Shared by server runtime and CLI scripts under scripts/, so this file intentionally omits 'server-only'.
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { user } from './accounts';
import { projects } from './projects';
import { categories, uploads } from './shared';
import type { ModerationReasonData } from './moderation';
import type { LocaleCode, TrustLevel } from './types';

export type ProfileVisibility = 'everyone' | 'followers' | 'nobody';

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
    .default('everyone'),
  seenAt: timestamp('seen_at', { withTimezone: true }),
  sharingSuspendedUntil: timestamp('sharing_suspended_until', {
    withTimezone: true,
  }),
  rulesAcceptedAt: timestamp('rules_accepted_at', { withTimezone: true }),
  rulesVersion: integer('rules_version'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type PostKind = 'project' | 'video' | 'tip' | 'progress';

export type PostAudience = 'everyone' | 'followers';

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
    parentPostId: text('parent_post_id').references((): AnyPgColumn => posts.id, {
      onDelete: 'cascade',
    }),
    kind: text('kind').$type<PostKind>().notNull().default('project'),
    title: text('title').notNull(),
    body: text('body').notNull(),
    categorySlug: text('category_slug').references(() => categories.slug, {
      onDelete: 'set null',
    }),
    locale: text('locale').$type<LocaleCode>().notNull().default('en'),
    audience: text('audience').$type<PostAudience>().notNull().default('everyone'),
    media: jsonb('media').$type<unknown[]>().notNull().default([]),
    share: jsonb('share')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    videoDescription: text('video_description'),
    status: text('status').$type<PostStatus>().notNull().default('pending'),
    trust: text('trust').$type<TrustLevel>().notNull().default('community'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    version: integer('version').notNull().default(1),
    heldAt: timestamp('held_at', { withTimezone: true }),
    moderationReason: jsonb('moderation_reason').$type<ModerationReasonData | null>(),
    reviewRequestedAt: timestamp('review_requested_at', { withTimezone: true }),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    verifiedBy: text('verified_by').references(() => user.id, {
      onDelete: 'set null',
    }),
    verifiedHash: text('verified_hash'),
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
    index('posts_parent_post_id_idx').on(t.parentPostId),
    index('posts_category_slug_idx').on(t.categorySlug),
    index('posts_status_published_at_idx').on(t.status, t.publishedAt.desc()),
    index('posts_held_at_idx').on(t.heldAt),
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
    parentCommentId: text('parent_comment_id').references(
      (): AnyPgColumn => comments.id,
      { onDelete: 'cascade' },
    ),
    body: text('body').notNull(),
    status: text('status')
      .$type<CommentStatus>()
      .notNull()
      .default('published'),
    version: integer('version').notNull().default(1),
    moderationReason: jsonb('moderation_reason').$type<ModerationReasonData | null>(),
    reviewRequestedAt: timestamp('review_requested_at', { withTimezone: true }),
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
    index('comments_parent_comment_id_idx').on(t.parentCommentId),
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

export type ReportTargetType =
  | 'post'
  | 'comment'
  | 'profile'
  | 'fix'
  | 'lesson'
  | 'piece';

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
  (t) => [
    index('reports_reporter_id_idx').on(t.reporterId),
    uniqueIndex('reports_reporter_target_uidx').on(
      t.reporterId,
      t.targetType,
      t.targetId,
    ),
    index('reports_target_idx').on(t.targetType, t.targetId),
  ],
);

export type CommunityMediaRole = 'before' | 'after' | 'video' | 'poster';

export const communityPostMedia = pgTable(
  'community_post_media',
  {
    id: text('id').primaryKey(),
    postId: text('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    uploadId: text('upload_id')
      .notNull()
      .references(() => uploads.id, { onDelete: 'cascade' }),
    role: text('role').$type<CommunityMediaRole>().notNull(),
    position: integer('position').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('community_post_media_post_upload_uidx').on(
      t.postId,
      t.uploadId,
    ),
    index('community_post_media_upload_id_idx').on(t.uploadId),
    index('community_post_media_post_id_idx').on(t.postId),
  ],
);

export const blocks = pgTable(
  'blocks',
  {
    id: text('id').primaryKey(),
    blockerId: text('blocker_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    blockedId: text('blocked_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('blocks_blocker_blocked_uidx').on(t.blockerId, t.blockedId),
    index('blocks_blocked_id_idx').on(t.blockedId),
    index('blocks_blocker_id_idx').on(t.blockerId),
  ],
);
