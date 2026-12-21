'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge, Button, Notice } from '@/components/ui';
import type { PostKind } from '@/db/schema';
import { useRouter } from '@/i18n/navigation';
import { readJsonSafe } from '@/modules/community/http-client';
import type {
  AuthorModerationInfo,
  ShareSnapshot,
} from '@/modules/community/types';
import { formatModerationDate } from '../format';
import { PostEditForm } from './PostEditForm';

type ApiError = {
  error?: { message?: string; details?: { detail?: string; until?: string } };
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

export function AuthorModerationPanel({
  postId,
  kind,
  moderation: initialModeration,
  initialTitle,
  initialBody,
  initialVideoDescription,
  initialShare,
}: {
  postId: string;
  kind: PostKind;
  moderation: AuthorModerationInfo;
  initialTitle: string;
  initialBody: string;
  initialVideoDescription: string | null;
  initialShare: ShareSnapshot;
}) {
  const locale = useLocale();
  const t = useTranslations('moderation');
  const router = useRouter();
  const [moderation, setModeration] = useState(initialModeration);
  const [editing, setEditing] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (moderation.status !== 'checking') return;
    let cancelled = false;
    const timer = window.setInterval(() => {
      void fetch(`/api/community/posts/${encodeURIComponent(postId)}`, {
        headers: { 'x-locale': locale },
        cache: 'no-store',
      })
        .then(async (response) => {
          if (!response.ok || cancelled) return;
          const payload = (await response.json()) as {
            post?: { moderation?: AuthorModerationInfo | null };
          };
          if (!cancelled && payload.post?.moderation) {
            setModeration(payload.post.moderation);
          }
        })
        .catch((pollError) => {
          console.error('moderation.author_poll_failed', pollError);
        });
    }, 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [moderation.status, postId, locale]);

  const mapError = (payload: ApiError | null): string => {
    const detail = payload?.error?.details?.detail;
    const until = payload?.error?.details?.until;
    if (detail === 'sharing_suspended') {
      return t('errors.sharingSuspended', {
        until: formatModerationDate(locale, until),
      });
    }
    if (detail === 'review_already_requested') {
      return t('author.reviewAlreadyRequested');
    }
    if (detail === 'own_content') return t('errors.ownContent');
    return payload?.error?.message ?? t('errors.generic');
  };

  const requestReview = async () => {
    setRequesting(true);
    setError(null);
    try {
      const response = await fetch('/api/moderation/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-locale': locale },
        body: JSON.stringify({ targetType: 'post', targetId: postId }),
      });
      const payload = await readJsonSafe<ApiError>(response);
      if (!response.ok) {
        setError(mapError(payload));
        return;
      }
      setModeration((current) => ({
        ...current,
        reviewRequested: true,
        canRequestReview: false,
      }));
      router.refresh();
    } catch {
      setError(t('errors.generic'));
    } finally {
      setRequesting(false);
    }
  };

  const reasonText = moderation.reason
    ? t(
        `reasons.${
          KNOWN_REASONS.has(moderation.reason.code)
            ? moderation.reason.code
            : 'reviewer'
        }` as never,
      )
    : null;
  const reason = moderation.reason;

  return (
    <section
      className="flex flex-col gap-4 rounded-card border border-line bg-card p-4 text-start"
      data-testid="author-moderation-panel"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          tone={
            moderation.status === 'published'
              ? 'success'
              : moderation.status === 'rejected' ||
                  moderation.status === 'removed'
                ? 'danger'
                : 'warning'
          }
        >
          <span data-testid="moderation-author-status">
            {t(`status.${moderation.status}` as never)}
          </span>
        </Badge>
        {moderation.status === 'checking' ? (
          <span className="text-sm text-muted">{t('status.checkingNote')}</span>
        ) : null}
        {moderation.status === 'waiting' ? (
          <span className="text-sm text-muted">{t('status.waitingNote')}</span>
        ) : null}
        {moderation.status === 'held' ? (
          <span className="text-sm text-muted">{t('heldNotice.post')}</span>
        ) : null}
      </div>

      {error ? (
        <Notice tone="danger" live>
          <span data-testid="moderation-author-error">{error}</span>
        </Notice>
      ) : null}
      {saved ? (
        <Notice tone="success" live>
          <span data-testid="moderation-edit-saved">{t('author.editSaved')}</span>
        </Notice>
      ) : null}

      {reasonText &&
      (moderation.status === 'rejected' ||
        moderation.status === 'limited' ||
        moderation.status === 'waiting') ? (
        <div
          className="flex flex-col gap-2 rounded-control border border-line bg-page p-3"
          data-testid="moderation-author-reason"
        >
          <h2 className="text-base font-semibold text-ink">
            {t('author.reasonTitle')}
          </h2>
          <p className="text-sm text-ink" data-testid="moderation-reason-text">
            {reasonText}
          </p>
          {reason?.quote || reason?.why ? (
            <div className="flex flex-col gap-1">
              {reason?.code !== 'reviewer' ? (
                <p className="text-xs font-semibold text-muted">
                  {t('author.aiSaid')}
                </p>
              ) : null}
              {reason?.quote ? (
                <blockquote
                  className="border-s-2 border-line ps-2 text-sm text-ink"
                  dir="auto"
                >
                  {reason.quote}
                </blockquote>
              ) : null}
              {reason?.why ? (
                <p className="text-sm text-muted" dir="auto">
                  {reason.why}
                </p>
              ) : null}
            </div>
          ) : null}
          {reason?.howToFix ? (
            <div className="flex flex-col gap-1">
              <p className="text-xs font-semibold text-muted">
                {t('author.suggestion')}
              </p>
              <p className="text-sm text-ink" dir="auto">
                {reason.howToFix}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {moderation.canEdit ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setEditing((value) => !value)}
            data-testid="post-edit-open-button"
          >
            {t('author.edit')}
          </Button>
        ) : null}
        {moderation.canRequestReview ? (
          <Button
            type="button"
            variant="secondary"
            loading={requesting}
            onClick={() => void requestReview()}
            data-testid="request-review-button"
          >
            {t('author.requestReview')}
          </Button>
        ) : moderation.reviewRequested ? (
          <span className="text-sm text-muted" data-testid="review-requested">
            {t('author.reviewRequested')}
          </span>
        ) : null}
        {moderation.canRequestReview ? (
          <span className="text-xs text-muted">{t('author.requestReviewHelp')}</span>
        ) : null}
      </div>

      {editing ? (
        <PostEditForm
          postId={postId}
          kind={kind}
          initialTitle={initialTitle}
          initialBody={initialBody}
          initialVideoDescription={initialVideoDescription}
          initialShare={initialShare}
          onSaved={(nextModeration) => {
            setSaved(true);
            setEditing(false);
            setModeration(
              nextModeration ?? {
                ...moderation,
                status: 'checking',
                reason: null,
              },
            );
            router.refresh();
          }}
          onCancel={() => setEditing(false)}
        />
      ) : null}
    </section>
  );
}
