'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge, Button, Field, Notice, Textarea } from '@/components/ui';
import { readJsonSafe } from '@/modules/community/http-client';
import type {
  AuthorModerationInfo,
  CommunityCommentView,
  ModerationReason,
} from '@/modules/community/types';
import { formatModerationDate } from '../format';

type ApiError = {
  error?: {
    message?: string;
    details?: { detail?: string; until?: string };
  };
};

const KNOWN_REASONS = new Set([
  'dangerous_advice',
  'wrong_technical',
  'abuse',
  'sexual',
  'violence',
  'spam',
  'private_data',
  'off_topic',
  'illegal',
  'professional_only',
  'high_risk',
  'contact_details',
  'link',
  'repeated',
  'banned_words',
  'ai_unavailable',
  'reports',
  'reviewer',
]);

function findComment(
  comments: CommunityCommentView[],
  id: string,
): CommunityCommentView | null {
  for (const comment of comments) {
    if (comment.id === id) return comment;
    const nested = findComment(comment.replies, id);
    if (nested) return nested;
  }
  return null;
}

export function CommentModerationControls({
  comment,
  onUpdated,
}: {
  comment: CommunityCommentView;
  onUpdated: (update: {
    id: string;
    body?: string;
    status?: string;
    moderation?: AuthorModerationInfo | null;
  }) => void;
}) {
  const locale = useLocale();
  const t = useTranslations('moderation');
  const tUi = useTranslations('ui');
  const moderation = comment.moderation;
  const [state, setState] = useState<AuthorModerationInfo | null>(
    moderation ?? null,
  );
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(comment.body);
  const [saving, setSaving] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!state || state.status !== 'checking') return;
    let cancelled = false;
    const timer = window.setInterval(() => {
      void fetch(
        `/api/community/posts/${encodeURIComponent(comment.postId)}`,
        { headers: { 'x-locale': locale }, cache: 'no-store' },
      )
        .then(async (response) => {
          if (!response.ok || cancelled) return;
          const payload = (await response.json()) as {
            post?: { comments?: CommunityCommentView[] };
          };
          const found = findComment(payload.post?.comments ?? [], comment.id);
          if (!cancelled && found?.moderation) {
            setState(found.moderation);
            onUpdated({
              id: comment.id,
              status: found.status,
              moderation: found.moderation,
            });
          }
        })
        .catch((pollError) => {
          console.error('moderation.comment_poll_failed', pollError);
        });
    }, 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [state, comment.postId, comment.id, locale, onUpdated]);

  if (!state) return null;

  const mapError = (payload: ApiError | null): string => {
    const detail = payload?.error?.details?.detail;
    if (detail === 'edit_not_allowed') return t('errors.editNotAllowed');
    if (detail === 'review_already_requested') {
      return t('author.reviewAlreadyRequested');
    }
    if (detail === 'sharing_suspended') {
      return t('errors.sharingSuspended', {
        until: formatModerationDate(
          locale === 'ar' ? 'ar' : 'en',
          payload?.error?.details?.until,
        ),
      });
    }
    return payload?.error?.message ?? t('errors.generic');
  };

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const response = await fetch(
        `/api/community/comments/${encodeURIComponent(comment.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'x-locale': locale },
          body: JSON.stringify({ body: body.trim() }),
        },
      );
      const payload = await readJsonSafe<
        ApiError & { comment?: { body?: string; status?: string } }
      >(response);
      if (!response.ok) {
        setError(mapError(payload));
        return;
      }
      const nextModeration: AuthorModerationInfo = {
        ...state,
        status: 'checking',
        reason: null,
        canRequestReview: false,
      };
      setState(nextModeration);
      setSaved(true);
      setEditing(false);
      onUpdated({
        id: comment.id,
        body: payload?.comment?.body ?? body.trim(),
        status: payload?.comment?.status ?? 'pending',
        moderation: nextModeration,
      });
    } catch {
      setError(t('errors.generic'));
    } finally {
      setSaving(false);
    }
  };

  const requestReview = async () => {
    setRequesting(true);
    setError(null);
    try {
      const response = await fetch('/api/moderation/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify({ targetType: 'comment', targetId: comment.id }),
      });
      const payload = await readJsonSafe<ApiError>(response);
      if (!response.ok) {
        setError(mapError(payload));
        return;
      }
      const next: AuthorModerationInfo = {
        ...state,
        reviewRequested: true,
        canRequestReview: false,
      };
      setState(next);
      onUpdated({ id: comment.id, moderation: next });
    } catch {
      setError(t('errors.generic'));
    } finally {
      setRequesting(false);
    }
  };

  const reason = state.reason as ModerationReason | null;

  return (
    <div
      className="mt-2 flex flex-col gap-2 rounded-control border border-line bg-page p-2 text-start"
      data-testid={`comment-moderation-${comment.id}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          tone={
            state.status === 'published'
              ? 'success'
              : state.status === 'rejected' || state.status === 'removed'
                ? 'danger'
                : 'warning'
          }
        >
          <span data-testid={`comment-moderation-status-${comment.id}`}>
            {t(`status.${state.status}` as never)}
          </span>
        </Badge>
        {state.reviewRequested ? (
          <span className="text-xs text-muted">{t('author.reviewRequested')}</span>
        ) : null}
      </div>
      {reason ? (
        <p className="text-xs text-muted" dir="auto">
          {t(
            `reasons.${
              KNOWN_REASONS.has(reason.code) ? reason.code : 'reviewer'
            }` as never,
          )}
          {reason.why ? ` — ${reason.why}` : ''}
        </p>
      ) : null}
      {error ? (
        <Notice tone="danger" live>
          {error}
        </Notice>
      ) : null}
      {saved ? (
        <Notice tone="success" live>
          {t('author.editSaved')}
        </Notice>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {state.canEdit ? (
          <Button
            type="button"
            variant="quiet"
            size="md"
            onClick={() => setEditing((value) => !value)}
            data-testid={`comment-edit-open-${comment.id}`}
          >
            {t('author.editComment')}
          </Button>
        ) : null}
        {state.canRequestReview ? (
          <Button
            type="button"
            variant="quiet"
            size="md"
            loading={requesting}
            onClick={() => void requestReview()}
            data-testid={`comment-request-review-${comment.id}`}
          >
            {t('author.requestReview')}
          </Button>
        ) : null}
      </div>
      {editing ? (
        <form
          onSubmit={save}
          className="flex flex-col gap-2"
          data-testid={`comment-edit-form-${comment.id}`}
        >
          <Field label={t('author.editComment')}>
            <Textarea
              name="body"
              dir="auto"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              data-testid={`comment-edit-input-${comment.id}`}
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              variant="action"
              loading={saving}
              data-testid={`comment-edit-submit-${comment.id}`}
            >
              {t('author.saveEdit')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditing(false)}
            >
              {tUi('actions.cancel')}
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
