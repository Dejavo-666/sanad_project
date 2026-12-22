import 'server-only';
import {
  onCommentSubmitted,
  onPostSubmitted,
} from '@/modules/community/hooks';
import { queueModeration, registerModerationJob } from './job-support';

type GlobalWithModerationRegister = typeof globalThis & {
  __sanadModerationHooksRegistered__?: boolean;
};

export function ensureModerationRegistered(): void {
  const store = globalThis as GlobalWithModerationRegister;
  if (store.__sanadModerationHooksRegistered__) {
    return;
  }
  store.__sanadModerationHooksRegistered__ = true;
  registerModerationJob();
  onPostSubmitted.push(async (post, { db }) => {
    await queueModeration(db, {
      targetType: 'post',
      targetId: post.id,
      version: post.version,
      authorId: post.userId,
      trigger: post.version > 1 ? 'edited' : 'submitted',
    });
  });
  onCommentSubmitted.push(async (comment, { db }) => {
    await queueModeration(db, {
      targetType: 'comment',
      targetId: comment.id,
      version: comment.version,
      authorId: comment.userId,
      trigger: comment.version > 1 ? 'edited' : 'submitted',
    });
  });
}

ensureModerationRegistered();
