import { z } from '@/lib/zod';
import {
  MAX_BIO_CHARS,
  MAX_COMMENT_CHARS,
  MAX_DISPLAY_NAME_CHARS,
  MAX_POST_BODY_CHARS,
  MAX_POST_TITLE_CHARS,
  MAX_VIDEO_DESCRIPTION_CHARS,
  MODERATION_OUTCOMES,
  REPORT_REASONS,
} from './types';

export const shareChoicesSchema = z
  .object({
    description: z.boolean().optional(),
    beforePhotos: z.boolean().optional(),
    afterPhotos: z.boolean().optional(),
    steps: z.boolean().optional(),
    tools: z.boolean().optional(),
    problems: z.boolean().optional(),
    notes: z.boolean().optional(),
    product: z.boolean().optional(),
    facts: z.boolean().optional(),
  })
  .passthrough();

export const createPostBodySchema = z
  .object({
    kind: z.enum(['project', 'video', 'tip', 'progress']),
    projectId: z.string().trim().min(1).max(200).nullable().optional(),
    parentPostId: z.string().trim().min(1).max(200).nullable().optional(),
    title: z.string().trim().min(1).max(MAX_POST_TITLE_CHARS),
    audience: z.enum(['everyone', 'followers']),
    choices: shareChoicesSchema.optional(),
    photoReminderChecked: z.boolean().optional(),
    photoCheck: z.boolean().optional(),
    photoChecked: z.boolean().optional(),
    body: z.string().trim().max(MAX_POST_BODY_CHARS).nullable().optional(),
    text: z.string().trim().max(MAX_POST_BODY_CHARS).nullable().optional(),
    tip: z.string().trim().max(MAX_POST_BODY_CHARS).nullable().optional(),
    update: z.string().trim().max(MAX_POST_BODY_CHARS).nullable().optional(),
    description: z
      .union([z.boolean(), z.string().trim().max(MAX_POST_BODY_CHARS)])
      .optional(),
    videoDescription: z
      .string()
      .trim()
      .nullable()
      .optional(),
    videoUploadId: z.string().trim().min(1).max(200).nullable().optional(),
    posterUploadId: z.string().trim().min(1).max(200).nullable().optional(),
    categorySlug: z.string().trim().min(1).max(100).nullable().optional(),
  })
  .passthrough();

export type CreatePostBody = z.infer<typeof createPostBodySchema>;

export const previewPostBodySchema = z
  .object({
    projectId: z.string().trim().min(1).max(200),
    choices: shareChoicesSchema.optional(),
  })
  .passthrough();

export const commentBodySchema = z
  .object({
    body: z.string().optional(),
    text: z.string().optional(),
    parentCommentId: z.string().trim().min(1).max(200).nullable().optional(),
  })
  .passthrough();

export const profileCreateBodySchema = z
  .object({
    handle: z.string().trim().min(1).max(80),
    displayName: z.string().trim().min(1).max(MAX_DISPLAY_NAME_CHARS),
    bio: z.string().trim().max(MAX_BIO_CHARS).nullable().optional(),
    visibility: z.enum(['everyone', 'followers', 'nobody']),
  })
  .passthrough();

export const profileUpdateBodySchema = z
  .object({
    handle: z.string().trim().min(1).max(80).optional(),
    displayName: z.string().trim().min(1).max(MAX_DISPLAY_NAME_CHARS).optional(),
    bio: z.string().trim().max(MAX_BIO_CHARS).nullable().optional(),
    visibility: z.enum(['everyone', 'followers', 'nobody']).optional(),
  })
  .passthrough();

export const reportContentBodySchema = z
  .object({
    targetType: z.enum(['post', 'comment', 'profile']),
    targetId: z.string().trim().min(1).max(200),
    reason: z.enum(REPORT_REASONS).optional(),
    details: z.string().trim().max(2000).nullable().optional(),
    note: z.string().trim().max(2000).nullable().optional(),
  })
  .strict();

export const publishPostBodySchema = z
  .object({
    status: z.enum(MODERATION_OUTCOMES),
    reason: z.string().trim().max(500).optional(),
  })
  .strict();

const editShareSchema = z
  .object({
    description: z
      .string()
      .trim()
      .max(MAX_POST_BODY_CHARS)
      .nullable()
      .optional(),
    notes: z.string().trim().max(MAX_POST_BODY_CHARS).nullable().optional(),
    steps: z
      .array(
        z
          .object({
            index: z.number().int().min(0).max(500),
            note: z.string().trim().max(2000).nullable().optional(),
          })
          .strict(),
      )
      .max(100)
      .optional(),
    problems: z
      .array(
        z
          .object({
            index: z.number().int().min(0).max(500),
            cause: z.string().trim().max(2000).nullable().optional(),
            solution: z.string().trim().max(2000).nullable().optional(),
          })
          .strict(),
      )
      .max(100)
      .optional(),
  })
  .strict();

export const editPostBodySchema = z
  .object({
    title: z.string().trim().min(1).max(MAX_POST_TITLE_CHARS).optional(),
    body: z.string().trim().max(MAX_POST_BODY_CHARS).optional(),
    videoDescription: z
      .string()
      .trim()
      .max(MAX_VIDEO_DESCRIPTION_CHARS)
      .nullable()
      .optional(),
    share: editShareSchema.optional(),
  })
  .strict();

export const editCommentBodySchema = z
  .object({
    body: z.string().trim().min(1).max(MAX_COMMENT_CHARS),
  })
  .strict();

export const reactBodySchema = z
  .object({
    kind: z.literal('helpful').optional(),
    active: z.boolean().optional(),
    liked: z.boolean().optional(),
  })
  .passthrough();

export const bookmarkBodySchema = z
  .object({
    targetType: z
      .enum(['post', 'project', 'document', 'lesson', 'course'])
      .optional(),
    targetId: z.string().trim().min(1).max(200).optional(),
    postId: z.string().trim().min(1).max(200).optional(),
    active: z.boolean().optional(),
  })
  .passthrough();

export const followBodySchema = z
  .object({
    handle: z.string().trim().min(1).max(80).optional(),
    userId: z.string().trim().min(1).max(200).optional(),
    targetUserId: z.string().trim().min(1).max(200).optional(),
  })
  .passthrough();

export const blockBodySchema = z
  .object({
    handle: z.string().trim().min(1).max(80).optional(),
    userId: z.string().trim().min(1).max(200).optional(),
    blockedId: z.string().trim().min(1).max(200).optional(),
    targetUserId: z.string().trim().min(1).max(200).optional(),
  })
  .passthrough();

export const feedQuerySchema = z
  .object({
    tab: z.enum(['newest', 'following', 'pending', 'activity']).optional(),
    category: z.string().trim().min(1).max(100).optional(),
    kind: z.enum(['project', 'video', 'tip', 'progress']).optional(),
    q: z.string().trim().max(200).optional(),
    cursor: z.string().trim().max(1024).optional(),
    limit: z.coerce.number().int().min(1).max(50).optional(),
  })
  .passthrough();

export type FeedQuery = z.infer<typeof feedQuerySchema>;
