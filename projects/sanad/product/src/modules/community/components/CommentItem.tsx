'use client';

import type { FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Field, RichText, Textarea } from '@/components/ui';
import { Link } from '@/i18n/navigation';
import { CommentModerationControls } from '@/modules/moderation/components/CommentModerationControls';
import type {
  AuthorModerationInfo,
  CommunityCommentView,
} from '../types';

export type CommentUpdate = {
  id: string;
  body?: string;
  status?: string;
  moderation?: AuthorModerationInfo | null;
};

function LimitedCommentWarning({ commentId }: { commentId: string }) {
  const t = useTranslations('moderation');
  return (
    <div
      className="mt-2 rounded-control border border-warning/40 bg-warning-soft p-2 text-sm text-ink"
      data-testid={`comment-limited-warning-${commentId}`}
    >
      <p className="font-semibold">{t('limitedWarning.title')}</p>
      <p>{t('limitedWarning.commentBody')}</p>
    </div>
  );
}

export function CommentItem({
  comment,
  replyTo,
  replyBody,
  submitting,
  onReplyToggle,
  onReplyBodyChange,
  onReplySubmit,
  onCancelReply,
  onDelete,
  onUpdated,
}: {
  comment: CommunityCommentView;
  replyTo: string | null;
  replyBody: string;
  submitting: boolean;
  onReplyToggle: (id: string) => void;
  onReplyBodyChange: (value: string) => void;
  onReplySubmit: (event: FormEvent<HTMLFormElement>, id: string) => void;
  onCancelReply: () => void;
  onDelete: (id: string, parentId: string | null) => void;
  onUpdated: (update: CommentUpdate) => void;
}) {
  const t = useTranslations('community');
  const tUi = useTranslations('ui');
  return (
    <li
      className="rounded-card border border-line bg-card p-4 text-start"
      data-testid={`comment-${comment.id}`}
    >
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <Link
          href={`/u/${comment.author.handle}`}
          className="font-medium text-ink hover:text-primary"
          dir="auto"
        >
          {comment.author.displayName || comment.author.handle}
        </Link>
        <span dir="ltr">@{comment.author.handle}</span>
      </div>
      {comment.limited ? <LimitedCommentWarning commentId={comment.id} /> : null}
      <div className="mt-2 text-base text-ink" dir="auto" data-testid="comment-body">
        <RichText text={comment.body} />
      </div>
      {comment.moderation ? (
        <CommentModerationControls comment={comment} onUpdated={onUpdated} />
      ) : null}
      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="quiet"
          size="md"
          onClick={() => onReplyToggle(comment.id)}
          data-testid={`comment-reply-button-${comment.id}`}
        >
          {t('comments.reply')}
        </Button>
        {comment.canDelete ? (
          <Button
            type="button"
            variant="quiet"
            size="md"
            onClick={() => onDelete(comment.id, comment.parentCommentId)}
            data-testid={`comment-delete-button-${comment.id}`}
          >
            {t('comments.delete')}
          </Button>
        ) : null}
      </div>

      {replyTo === comment.id ? (
        <form
          onSubmit={(event) => onReplySubmit(event, comment.id)}
          className="mt-3 flex flex-col gap-2"
          data-testid={`reply-form-${comment.id}`}
        >
          <Field
            label={t('comments.replyLabel', {
              name: comment.author.displayName || comment.author.handle,
            })}
          >
            <Textarea
              name="reply"
              dir="auto"
              value={replyBody}
              onChange={(event) => onReplyBodyChange(event.target.value)}
              data-testid={`reply-input-${comment.id}`}
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              variant="action"
              loading={submitting}
              data-testid={`reply-submit-${comment.id}`}
            >
              {t('comments.reply')}
            </Button>
            <Button type="button" variant="secondary" onClick={onCancelReply}>
              {tUi('actions.cancel')}
            </Button>
          </div>
        </form>
      ) : null}

      {comment.replies.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-2 ps-4">
          {comment.replies.map((reply) => (
            <li
              key={reply.id}
              className="rounded-control border border-line bg-page p-3 text-start"
              data-testid={`comment-${reply.id}`}
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <Link
                  href={`/u/${reply.author.handle}`}
                  className="font-medium text-ink hover:text-primary"
                  dir="auto"
                >
                  {reply.author.displayName || reply.author.handle}
                </Link>
                <span dir="ltr">@{reply.author.handle}</span>
              </div>
              {reply.limited ? <LimitedCommentWarning commentId={reply.id} /> : null}
              <div className="mt-1 text-base text-ink" dir="auto" data-testid="comment-body">
                <RichText text={reply.body} />
              </div>
              {reply.moderation ? (
                <CommentModerationControls
                  comment={reply}
                  onUpdated={onUpdated}
                />
              ) : null}
              {reply.canDelete ? (
                <div className="mt-2">
                  <Button
                    type="button"
                    variant="quiet"
                    size="md"
                    onClick={() => onDelete(reply.id, comment.id)}
                    data-testid={`comment-delete-button-${reply.id}`}
                  >
                    {t('comments.delete')}
                  </Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
