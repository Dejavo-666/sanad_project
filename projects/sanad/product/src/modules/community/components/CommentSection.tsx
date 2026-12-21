'use client';

import { useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Button,
  Field,
  Notice,
  RichText,
  Textarea,
} from '@/components/ui';
import { Link } from '@/i18n/navigation';
import { readJsonSafe } from '../http-client';
import type { CommunityCommentView } from '../types';
import { MAX_COMMENT_CHARS } from '../types';
import { ProfileForm } from './ProfileForm';

type PendingComment = {
  body: string;
  parentCommentId: string | null;
};

type ErrorPayload = {
  error?: { code?: string; message?: string; details?: { detail?: string } };
};

export function CommentSection({
  postId,
  initialComments,
}: {
  postId: string;
  initialComments: CommunityCommentView[];
}) {
  const locale = useLocale();
  const t = useTranslations('community');
  const tUi = useTranslations('ui');
  const [comments, setComments] = useState(initialComments);
  const [body, setBody] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pending, setPending] = useState<PendingComment | null>(null);
  const [profileRequired, setProfileRequired] = useState(false);

  const errorText = (payload: ErrorPayload | null): string => {
    const code = payload?.error?.code;
    const detail = payload?.error?.details?.detail;
    if (detail === 'comment_daily_limit') return t('limits.commentsPerDay');
    if (detail === 'blocked') return t('errors.blocked');
    if (code === 'rate_limited') return t('limits.rateLimited');
    if (code === 'forbidden') return t('errors.notAllowed');
    return payload?.error?.message ?? t('errors.generic');
  };

  const parseError = async (response: Response): Promise<string> => {
    const payload = await readJsonSafe<ErrorPayload>(response);
    return errorText(payload);
  };

  const insertComment = (
    list: CommunityCommentView[],
    created: CommunityCommentView,
  ): CommunityCommentView[] => {
    if (created.parentCommentId) {
      return list.map((comment) =>
        comment.id === created.parentCommentId
          ? { ...comment, replies: [...comment.replies, created] }
          : comment,
      );
    }
    return [...list, created];
  };

  const submit = async (input: PendingComment) => {
    setError(null);
    setNotice(null);
    const charCount = Array.from(input.body.trim()).length;
    if (charCount === 0) return;
    if (charCount > MAX_COMMENT_CHARS) {
      setError(t('comments.tooLong', { max: MAX_COMMENT_CHARS }));
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/community/posts/${encodeURIComponent(postId)}/comments`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-locale': locale },
          body: JSON.stringify({
            body: input.body.trim(),
            parentCommentId: input.parentCommentId,
          }),
        },
      );
      if (response.status === 409) {
        const payload = await readJsonSafe<ErrorPayload>(response);
        if (payload?.error?.details?.detail === 'profile_required') {
          setPending(input);
          setProfileRequired(true);
          return;
        }
      }
      if (!response.ok) {
        const payload = await readJsonSafe<ErrorPayload>(response);
        const detail = payload?.error?.details?.detail;
        if (detail === 'comment_too_long') {
          setError(t('comments.tooLong', { max: MAX_COMMENT_CHARS }));
        } else {
          setError(errorText(payload));
        }
        return;
      }
      const payload = (await response.json()) as { comment?: CommunityCommentView };
      if (payload.comment) {
        setComments((current) => insertComment(current, payload.comment!));
      }
      if (input.parentCommentId) {
        setReplyBody('');
        setReplyTo(null);
      } else {
        setBody('');
      }
    } catch {
      setError(t('errors.generic'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit({ body, parentCommentId: null });
  };

  const handleReplySubmit = (
    event: FormEvent<HTMLFormElement>,
    parentCommentId: string,
  ) => {
    event.preventDefault();
    void submit({ body: replyBody, parentCommentId });
  };

  const deleteComment = async (id: string, parentId: string | null) => {
    setError(null);
    try {
      const response = await fetch(
        `/api/community/comments/${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: { 'x-locale': locale },
        },
      );
      if (!response.ok) {
        setError(await parseError(response));
        return;
      }
      setComments((current) =>
        parentId
          ? current.map((comment) =>
              comment.id === parentId
                ? {
                    ...comment,
                    replies: comment.replies.filter((reply) => reply.id !== id),
                  }
                : comment,
            )
          : current.filter((comment) => comment.id !== id),
      );
      setNotice(t('comments.deleted'));
    } catch {
      setError(t('errors.generic'));
    }
  };

  const renderComment = (comment: CommunityCommentView) => (
    <li
      key={comment.id}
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
      <div className="mt-2 text-base text-ink" dir="auto" data-testid="comment-body">
        <RichText text={comment.body} />
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="quiet"
          size="md"
          onClick={() => {
            setReplyTo(replyTo === comment.id ? null : comment.id);
            setReplyBody('');
          }}
          data-testid={`comment-reply-button-${comment.id}`}
        >
          {t('comments.reply')}
        </Button>
        {comment.canDelete ? (
          <Button
            type="button"
            variant="quiet"
            size="md"
            onClick={() => void deleteComment(comment.id, comment.parentCommentId)}
            data-testid={`comment-delete-button-${comment.id}`}
          >
            {t('comments.delete')}
          </Button>
        ) : null}
      </div>

      {replyTo === comment.id ? (
        <form
          onSubmit={(event) => handleReplySubmit(event, comment.id)}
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
              onChange={(event) => setReplyBody(event.target.value)}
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
            <Button
              type="button"
              variant="secondary"
              onClick={() => setReplyTo(null)}
            >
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
              <div className="mt-1 text-base text-ink" dir="auto" data-testid="comment-body">
                <RichText text={reply.body} />
              </div>
              {reply.canDelete ? (
                <div className="mt-2">
                  <Button
                    type="button"
                    variant="quiet"
                    size="md"
                    onClick={() => void deleteComment(reply.id, comment.id)}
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

  const mainCount = Array.from(body.trim()).length;
  const tooLong = mainCount > MAX_COMMENT_CHARS;

  return (
    <section className="flex flex-col gap-4" data-testid="comments-section">
      <h2 className="text-xl font-semibold text-ink">{t('comments.title')}</h2>

      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}
      {notice ? (
        <Notice tone="success" live>
          {notice}
        </Notice>
      ) : null}

      {profileRequired ? (
        <ProfileForm
          onSaved={() => {
            setProfileRequired(false);
            const action = pending;
            setPending(null);
            if (action) void submit(action);
          }}
          onCancel={() => {
            setProfileRequired(false);
            setPending(null);
          }}
        />
      ) : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-2" data-testid="comment-form">
        <Field label={t('comments.label')}>
          <Textarea
            name="comment"
            dir="auto"
            placeholder={t('comments.placeholder')}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            data-testid="comment-input"
          />
        </Field>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={tooLong ? 'text-xs text-danger' : 'text-xs text-muted'}>
            {t('comments.counter', { count: mainCount, max: MAX_COMMENT_CHARS })}
          </p>
          <Button
            type="submit"
            variant="action"
            loading={submitting}
            disabled={tooLong || mainCount === 0}
            data-testid="comment-submit-button"
          >
            {t('comments.submit')}
          </Button>
        </div>
        <p className="text-xs text-muted">{t('comments.linksNote')}</p>
      </form>

      {comments.length === 0 ? (
        <p className="text-sm text-muted">{t('comments.empty')}</p>
      ) : (
        <ul className="flex flex-col gap-3" data-testid="comments-list">
          {comments.map(renderComment)}
        </ul>
      )}
    </section>
  );
}
