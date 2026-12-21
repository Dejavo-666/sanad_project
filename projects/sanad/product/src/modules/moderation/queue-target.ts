import 'server-only';
import type {
  comments,
  fixLibrary,
  lessons,
  moderationCases,
  posts,
} from '@/db/schema';
import { buildSections, parseShareSnapshot } from '@/modules/community/view-helpers';
import type { CommunityMediaView } from '@/modules/community/types';
import type { ModerationCaseQueueItem } from './types';
import type { QueueViewer } from './queue-view';

function localizedLessonTitle(
  title: unknown,
  slug: string,
  locale: 'en' | 'ar',
): string {
  if (typeof title === 'object' && title !== null) {
    const record = title as Record<string, unknown>;
    const preferred = record[locale];
    if (typeof preferred === 'string' && preferred.trim()) return preferred;
    const en = record.en;
    if (typeof en === 'string' && en.trim()) return en;
  }
  return slug;
}

export function buildTargetView(args: {
  viewer: QueueViewer;
  row: typeof moderationCases.$inferSelect;
  postById: Map<string, typeof posts.$inferSelect>;
  commentById: Map<string, typeof comments.$inferSelect>;
  commentPostById: Map<string, { id: string; title: string }>;
  lessonById: Map<string, typeof lessons.$inferSelect>;
  fixById: Map<string, typeof fixLibrary.$inferSelect>;
  mediaByPost: Map<string, CommunityMediaView[]>;
}): { view: ModerationCaseQueueItem['target']; authorId: string | null } {
  const { row, viewer } = args;
  if (row.targetType === 'post') {
    const post = args.postById.get(row.targetId);
    if (!post) return { view: { title: row.targetId, link: null }, authorId: null };
    const share = parseShareSnapshot(post.share) ?? {
      title: post.title,
      outcome: 'running' as const,
    };
    return {
      view: {
        title: post.title,
        link: `/community/${post.id}`,
        post: {
          id: post.id,
          kind: post.kind,
          title: post.title,
          body: post.body,
          share: post.share,
          sections: buildSections(post, share),
          media: args.mediaByPost.get(post.id) ?? [],
          videoDescription: post.videoDescription,
        },
      },
      authorId: post.userId,
    };
  }
  if (row.targetType === 'comment') {
    const comment = args.commentById.get(row.targetId);
    if (!comment) return { view: { title: row.targetId, link: null }, authorId: null };
    const post = args.commentPostById.get(comment.postId);
    return {
      view: {
        title: post?.title ?? row.targetId,
        link: `/community/${comment.postId}`,
        comment: {
          id: comment.id,
          body: comment.body,
          postId: comment.postId,
          postTitle: post?.title ?? '',
        },
      },
      authorId: comment.userId,
    };
  }
  if (row.targetType === 'lesson') {
    const lesson = args.lessonById.get(row.targetId);
    if (!lesson) return { view: { title: row.targetId, link: null }, authorId: null };
    const title = localizedLessonTitle(
      lesson.title,
      lesson.slug,
      viewer.locale ?? 'en',
    );
    return {
      view: {
        title,
        link: `/academy/lesson/${lesson.slug}`,
        lesson: { id: lesson.id, slug: lesson.slug, title },
      },
      authorId: null,
    };
  }
  const fix = args.fixById.get(row.targetId);
  if (!fix) return { view: { title: row.targetId, link: null }, authorId: null };
  return {
    view: {
      title: `${fix.productType}: ${fix.faultKey}`,
      link: `/fixes/${fix.id}`,
      fix: {
        id: fix.id,
        productType: fix.productType,
        faultKey: fix.faultKey,
      },
    },
    authorId: fix.sourceUserId,
  };
}
