import 'server-only';
import { and, eq, inArray, or, type SQL } from 'drizzle-orm';
import type { Db } from '@/db/client';
import {
  comments,
  communityPostMedia,
  communityProfiles,
  fixLibrary,
  lessons,
  moderationCases,
  posts,
  reports,
  uploads,
  type UserRole,
} from '@/db/schema';
import type { CommunityMediaView } from '@/modules/community/types';
import { getUploadThumbUrl, getUploadUrl } from '@/modules/uploads/types';
import { buildTargetView } from './queue-target';
import { getProjectRiskLevel, postTextForModeration } from './db';
import { isUnpublished } from './decision-targets';
import { humanActionsFor, runQuickRules } from './policy';
import type {
  ModerationAiResult,
  ModerationCaseQueueItem,
  ModerationReason,
  QuickRuleResult,
} from './types';
import { moderationAiResultSchema } from './types';

export type QueueViewer = {
  id: string;
  role: UserRole;
  locale?: 'en' | 'ar';
};

export type QueueRowParts = {
  row: typeof moderationCases.$inferSelect;
  quick: QuickRuleResult | null;
  ai: ModerationAiResult | null;
  reason: ModerationReason | null;
};

export function normalizeQuick(value: unknown): QuickRuleResult | null {
  if (typeof value !== 'object' || value === null) return null;
  const record = value as Record<string, unknown>;
  if (typeof record.safetyLevel !== 'string') return null;
  return {
    safetyLevel: record.safetyLevel as QuickRuleResult['safetyLevel'],
    safetyRuleIds: Array.isArray(record.safetyRuleIds)
      ? record.safetyRuleIds.filter((item): item is string => typeof item === 'string')
      : [],
    claims: Array.isArray(record.claims)
      ? (record.claims as QuickRuleResult['claims'])
      : [],
    contacts: Array.isArray(record.contacts)
      ? record.contacts.filter((item): item is string => typeof item === 'string')
      : [],
    links: Array.isArray(record.links)
      ? record.links.filter((item): item is string => typeof item === 'string')
      : [],
    repeated: record.repeated === true,
    bannedWords: Array.isArray(record.bannedWords)
      ? record.bannedWords.filter((item): item is string => typeof item === 'string')
      : [],
  };
}

export function normalizeAi(value: unknown): ModerationAiResult | null {
  if (!value) return null;
  const parsed = moderationAiResultSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function normalizeReasonRecord(value: unknown): ModerationReason | null {
  if (typeof value !== 'object' || value === null) return null;
  const record = value as Record<string, unknown>;
  if (typeof record.code !== 'string') return null;
  return {
    code: record.code,
    ...(typeof record.quote === 'string' ? { quote: record.quote } : {}),
    ...(typeof record.why === 'string' ? { why: record.why } : {}),
    ...(typeof record.howToFix === 'string'
      ? { howToFix: record.howToFix }
      : {}),
  } as ModerationReason;
}

export function hasRulesHit(quick: QuickRuleResult | null): boolean {
  if (!quick) return false;
  return (
    quick.safetyLevel !== 'low' ||
    quick.safetyRuleIds.length > 0 ||
    quick.claims.length > 0 ||
    quick.contacts.length > 0 ||
    quick.links.length > 0 ||
    quick.repeated ||
    quick.bannedWords.length > 0
  );
}

export function hasAiFlag(ai: ModerationAiResult | null): boolean {
  if (!ai) return false;
  if (ai.technicalIssues.length > 0) return true;
  return ai.categories.some(
    (category) => category.kind !== 'none' && category.severity > 0,
  );
}

export async function buildQueueItems(
  db: Db,
  viewer: QueueViewer,
  rows: QueueRowParts[],
): Promise<ModerationCaseQueueItem[]> {
  if (rows.length === 0) return [];
  const idsByType = {
    post: new Set<string>(),
    comment: new Set<string>(),
    lesson: new Set<string>(),
    fix: new Set<string>(),
  };
  for (const entry of rows) idsByType[entry.row.targetType].add(entry.row.targetId);
  const postIds = Array.from(idsByType.post);
  const commentIds = Array.from(idsByType.comment);
  const lessonIds = Array.from(idsByType.lesson);
  const fixIds = Array.from(idsByType.fix);

  const reportConditions: SQL[] = [];
  if (postIds.length > 0) {
    reportConditions.push(
      and(eq(reports.targetType, 'post'), inArray(reports.targetId, postIds))!,
    );
  }
  if (commentIds.length > 0) {
    reportConditions.push(
      and(eq(reports.targetType, 'comment'), inArray(reports.targetId, commentIds))!,
    );
  }
  if (lessonIds.length > 0) {
    reportConditions.push(
      and(eq(reports.targetType, 'lesson'), inArray(reports.targetId, lessonIds))!,
    );
  }
  if (fixIds.length > 0) {
    reportConditions.push(
      and(eq(reports.targetType, 'fix'), inArray(reports.targetId, fixIds))!,
    );
  }

  const [postRows, commentRows, lessonRows, fixRows, mediaRows, reportRows] =
    await Promise.all([
      postIds.length > 0
        ? db.select().from(posts).where(inArray(posts.id, postIds))
        : Promise.resolve([]),
      commentIds.length > 0
        ? db.select().from(comments).where(inArray(comments.id, commentIds))
        : Promise.resolve([]),
      lessonIds.length > 0
        ? db.select().from(lessons).where(inArray(lessons.id, lessonIds))
        : Promise.resolve([]),
      fixIds.length > 0
        ? db.select().from(fixLibrary).where(inArray(fixLibrary.id, fixIds))
        : Promise.resolve([]),
      postIds.length > 0
        ? db
            .select({
              id: communityPostMedia.id,
              postId: communityPostMedia.postId,
              uploadId: communityPostMedia.uploadId,
              role: communityPostMedia.role,
              position: communityPostMedia.position,
              mime: uploads.mime,
              width: uploads.width,
              height: uploads.height,
              thumbKey: uploads.thumbKey,
            })
            .from(communityPostMedia)
            .innerJoin(uploads, eq(communityPostMedia.uploadId, uploads.id))
            .where(inArray(communityPostMedia.postId, postIds))
        : Promise.resolve([]),
      reportConditions.length > 0
        ? db
            .select({
              targetType: reports.targetType,
              targetId: reports.targetId,
              reason: reports.reason,
              details: reports.details,
              createdAt: reports.createdAt,
            })
            .from(reports)
            .where(
              and(
                inArray(reports.status, ['open', 'reviewing']),
                or(...reportConditions),
              ),
            )
        : Promise.resolve([]),
    ]);

  const postById = new Map(postRows.map((row) => [row.id, row]));
  const commentById = new Map(commentRows.map((row) => [row.id, row]));
  const lessonById = new Map(lessonRows.map((row) => [row.id, row]));
  const fixById = new Map(fixRows.map((row) => [row.id, row]));

  const authorIds = new Set<string>();
  for (const entry of rows) if (entry.row.authorId) authorIds.add(entry.row.authorId);
  for (const row of postRows) authorIds.add(row.userId);
  for (const row of commentRows) authorIds.add(row.userId);
  for (const row of fixRows) if (row.sourceUserId) authorIds.add(row.sourceUserId);
  const profileRows =
    authorIds.size > 0
      ? await db
          .select({
            userId: communityProfiles.userId,
            handle: communityProfiles.handle,
            displayName: communityProfiles.displayName,
          })
          .from(communityProfiles)
          .where(inArray(communityProfiles.userId, Array.from(authorIds)))
      : [];
  const profileById = new Map(profileRows.map((row) => [row.userId, row]));
  const commentParentPostIds = Array.from(
    new Set(commentRows.map((row) => row.postId)),
  );
  const commentPostRows =
    commentParentPostIds.length > 0
      ? await db
          .select({ id: posts.id, title: posts.title })
          .from(posts)
          .where(inArray(posts.id, commentParentPostIds))
      : [];
  const commentPostById = new Map(commentPostRows.map((row) => [row.id, row]));

  const mediaByPost = new Map<string, CommunityMediaView[]>();
  for (const media of mediaRows) {
    const list = mediaByPost.get(media.postId) ?? [];
    list.push({
      id: media.id,
      role: media.role,
      position: media.position,
      url: getUploadUrl(media.uploadId),
      thumbUrl: media.thumbKey ? getUploadThumbUrl(media.uploadId) : null,
      mime: media.mime,
      width: media.width,
      height: media.height,
    });
    mediaByPost.set(media.postId, list);
  }

  const fallbackQuick = new Map<string, QuickRuleResult>();
  const projectRiskCache = new Map<string, Awaited<ReturnType<typeof getProjectRiskLevel>>>();
  for (const { row, quick } of rows) {
    if (quick) continue;
    if (row.targetType === 'post') {
      const post = postById.get(row.targetId);
      if (!post) continue;
      let projectRisk: QuickRuleResult['safetyLevel'] | null = null;
      if (post.projectId) {
        if (!projectRiskCache.has(post.projectId)) {
          projectRiskCache.set(
            post.projectId,
            await getProjectRiskLevel(db, post.projectId),
          );
        }
        projectRisk = projectRiskCache.get(post.projectId) ?? null;
      }
      fallbackQuick.set(
        row.id,
        runQuickRules({
          title: post.title,
          text: postTextForModeration(post),
          locale: post.locale,
          projectRisk,
        }),
      );
    } else if (row.targetType === 'comment') {
      const comment = commentById.get(row.targetId);
      if (comment) {
        fallbackQuick.set(
          row.id,
          runQuickRules({
            title: '',
            text: comment.body,
            locale: 'en',
            projectRisk: null,
          }),
        );
      }
    } else if (row.targetType === 'fix') {
      const fix = fixById.get(row.targetId);
      if (fix) {
        fallbackQuick.set(row.id, {
          safetyLevel: fix.riskLevel,
          safetyRuleIds: [],
          claims: [],
          contacts: [],
          links: [],
          repeated: false,
          bannedWords: [],
        });
      }
    }
  }

  return rows.map(({ row, quick: storedQuick, ai, reason }) => {
    const quick = storedQuick ?? fallbackQuick.get(row.id) ?? null;
    const target = buildTargetView({
      viewer,
      row,
      postById,
      commentById,
      commentPostById,
      lessonById,
      fixById,
      mediaByPost,
    });
    const reportItems = reportRows
      .filter(
        (report) =>
          report.targetType === row.targetType &&
          report.targetId === row.targetId,
      )
      .map((report) => ({
        reason: report.reason,
        details: report.details,
        createdAt: report.createdAt.toISOString(),
      }));
    const postForRequest =
      row.targetType === 'post' ? postById.get(row.targetId) : undefined;
    const commentForRequest =
      row.targetType === 'comment' ? commentById.get(row.targetId) : undefined;
    const authorId =
      row.authorId ??
      target.authorId ??
      (row.targetType === 'comment' ? commentForRequest?.userId : null) ??
      null;
    const authorProfile = authorId ? profileById.get(authorId) : undefined;
    const reviewRequested =
      row.trigger === 'review_request' ||
      Boolean(postForRequest?.reviewRequestedAt) ||
      Boolean(commentForRequest?.reviewRequestedAt);
    const isOwn = authorId !== null && authorId === viewer.id;
    const unpublished = isUnpublished(
      postForRequest?.status ?? commentForRequest?.status,
      row.trigger,
    );
    return {
      id: row.id,
      targetType: row.targetType,
      targetId: row.targetId,
      version: row.version,
      status: row.status,
      trigger: row.trigger,
      outcome: row.outcome,
      // A reviewer who is the author sees that the item waits, never the
      // evidence or what the reports say about their own content.
      reason: isOwn ? null : reason,
      quick: isOwn ? null : quick,
      ai: isOwn ? null : ai,
      aiError: isOwn ? null : row.aiError,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      authorHandle: authorProfile?.handle ?? null,
      authorDisplayName: authorProfile?.displayName ?? null,
      isOwn,
      reviewRequested,
      allowedHumanActions: isOwn
        ? []
        : humanActionsFor({
            targetType: row.targetType,
            safetyLevel: quick?.safetyLevel ?? null,
            unpublished,
          }),
      reports: {
        count: reportItems.length,
        items: isOwn ? [] : reportItems,
      },
      target: target.view,
    };
  });
}
